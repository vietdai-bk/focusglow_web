import express from 'express';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const port = process.env.PORT || 3001;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
  console.error(
    'CRITICAL ERROR: Supabase environment variables are missing! ' +
    'Please check your .env file for VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.'
  );
}

// Endpoint to provision a new user (admin only)
app.post('/api/admin/create-user', async (req, res) => {
  try {
    // Check if we are running in Local Mock Mode
    if (supabaseUrl.includes('YOUR_SUPABASE_PROJECT_URL')) {
      const { email, password, full_name, role } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }
      return res.status(201).json({
        message: 'User created successfully (Local Mock Mode).',
        user: {
          id: `mock-user-${Date.now()}`,
          email,
          full_name: full_name || 'Người dùng mới',
          role: role === 'admin' ? 'admin' : 'user',
        },
      });
    }
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }

    const token = authHeader.split(' ')[1];

    // 1. Initialize a Supabase client with the caller's JWT to verify identity
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token.' });
    }

    // 2. Initialize Admin client with the Service Role key to query profiles safely on the backend (bypassing RLS)
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // 3. Fetch the caller's profile to verify if they are an admin
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    }

    // 4. Extract user info to create
    const { email, password, full_name, adhd_type, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // 5. Create user via Supabase Auth Admin API (automatically confirmed)
    const { data: newUserData, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: full_name || 'Người dùng mới',
        adhd_type: adhd_type || 'Thể Inattentive',
        role: role === 'admin' ? 'admin' : 'user',
      },
    });

    if (createError) {
      return res.status(400).json({ error: createError.message });
    }

    return res.status(201).json({
      message: 'User created successfully.',
      user: {
        id: newUserData.user.id,
        email: newUserData.user.email,
        full_name: newUserData.user.user_metadata.full_name,
        role: newUserData.user.user_metadata.role,
      },
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// Endpoint to list all users with their auth emails (admin only)
app.get('/api/admin/users', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }

    const token = authHeader.split(' ')[1];

    // 1. Verify caller
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token.' });
    }

    // 2. Verify admin role
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    }

    // 3. Fetch all auth users
    const { data: authUsers, error: listError } = await adminClient.auth.admin.listUsers();
    if (listError) {
      return res.status(400).json({ error: listError.message });
    }

    // 4. Fetch all profiles
    const { data: profiles, error: pError } = await adminClient
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (pError) {
      return res.status(400).json({ error: pError.message });
    }

    // 5. Merge
    const merged = profiles.map((p: any) => {
      const authUser = authUsers.users.find((u: any) => u.id === p.id);
      return {
        ...p,
        email: authUser?.email || 'N/A'
      };
    });

    return res.status(200).json(merged);
  } catch (error: any) {
    console.error('Error listing users:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// Endpoint to delete a user (admin only)
app.post('/api/admin/delete-user', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required.' });
    }

    // Check if we are running in Local Mock Mode
    if (supabaseUrl.includes('YOUR_SUPABASE_PROJECT_URL')) {
      return res.status(200).json({
        message: 'User deleted successfully (Local Mock Mode).',
      });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }

    const token = authHeader.split(' ')[1];

    // 1. Initialize a Supabase client with the caller's JWT to verify identity
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token.' });
    }

    // Prevent admin from deleting themselves
    if (user.id === userId) {
      return res.status(400).json({ error: 'You cannot delete your own admin account.' });
    }

    // 2. Initialize Admin client with the Service Role key
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // 3. Fetch the caller's profile to verify if they are an admin
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    }

    // 4. Delete user via Supabase Auth Admin API (cascade drops profiles, tasks, pets in db)
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId);

    if (deleteError) {
      return res.status(400).json({ error: deleteError.message });
    }

    return res.status(200).json({
      message: 'User deleted successfully.',
    });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// Endpoint to reset a user's password (admin only)
app.post('/api/admin/reset-password', async (req, res) => {
  try {
    const { userId, newPassword } = req.body;
    if (!userId || !newPassword) {
      return res.status(400).json({ error: 'User ID and new password are required.' });
    }

    // Check if we are running in Local Mock Mode
    if (supabaseUrl.includes('YOUR_SUPABASE_PROJECT_URL')) {
      return res.status(200).json({
        message: 'Password updated successfully (Local Mock Mode).',
      });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
    }

    const token = authHeader.split(' ')[1];

    // 1. Verify caller's token
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid token.' });
    }

    // 2. Initialize Admin client
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // 3. Verify admin role
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || profile.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    }

    // 4. Update password via Supabase Auth Admin API
    const { error: updateError } = await adminClient.auth.admin.updateUserById(userId, {
      password: newPassword
    });

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    return res.status(200).json({
      message: 'Password reset successfully.',
    });
  } catch (error: any) {
    console.error('Error resetting password:', error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// Serve static files in production (only when NOT on Vercel, as Vercel serves static files natively)
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

export default app;

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`[Express Backend] Server is running on port ${port}`);
  });
}

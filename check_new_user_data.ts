import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

async function main() {
  console.log('Listing all users in Auth...');
  const { data: usersData, error: listError } = await adminClient.auth.admin.listUsers();
  if (listError) {
    console.error('Error listing users:', listError);
    return;
  }

  console.log(`Found ${usersData.users.length} users:`);
  for (const u of usersData.users) {
    console.log(`- Email: ${u.email}, ID: ${u.id}, Created At: ${u.created_at}`);
    
    // Check profile
    const { data: profile } = await adminClient.from('profiles').select('*').eq('id', u.id).single();
    console.log(`  Profile:`, profile);
    
    // Check tasks count
    const { data: tasks } = await adminClient.from('tasks').select('id, done').eq('user_id', u.id);
    console.log(`  Tasks count: ${tasks?.length || 0}`);
    
    // Check pets count
    const { data: pets } = await adminClient.from('user_pets').select('pet_id, level, xp, unlocked').eq('user_id', u.id);
    console.log(`  Pets count: ${pets?.length || 0}`, pets);
  }
}

main().catch(console.error);

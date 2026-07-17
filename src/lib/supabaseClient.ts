import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

export const isMockSupabase =
  !supabaseUrl ||
  !supabaseAnonKey ||
  supabaseUrl.includes('YOUR_SUPABASE_PROJECT_URL') ||
  supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

// Mock database local storage helpers
const getLocalDb = (table: string) => {
  try {
    const data = localStorage.getItem(`mock_db_${table}`);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

const setLocalDb = (table: string, data: any) => {
  try {
    localStorage.setItem(`mock_db_${table}`, JSON.stringify(data));
  } catch (err) {
    console.error('Local storage error:', err);
  }
};

// Initialize mock DB data
if (isMockSupabase) {
  console.log('[FocusGlow Mock] Running in client-side localStorage fallback mode.');

  if (!localStorage.getItem('mock_db_profiles')) {
    setLocalDb('profiles', [
      {
        id: 'mock-admin-id',
        role: 'admin',
        full_name: 'Lê Công Trường (lct)',
        adhd_type: 'Thể Inattentive',
        points: 120,
        created_at: new Date().toISOString(),
      },
      {
        id: 'mock-user-id',
        role: 'user',
        full_name: 'Nguyễn Văn A',
        adhd_type: 'Thể Hyperactive',
        points: 80,
        created_at: new Date().toISOString(),
      },
    ]);
  }

  if (!localStorage.getItem('mock_db_tasks')) {
    setLocalDb('tasks', [
      {
        id: 1,
        user_id: 'mock-admin-id',
        name: 'Hít thở sâu thả lỏng 2 phút',
        pts: 15,
        done: false,
        icon: '🌬️',
        category: 'Focus',
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        user_id: 'mock-admin-id',
        name: 'Lập 1 kế hoạch tiêu điểm hôm nay',
        pts: 20,
        done: false,
        icon: '✍️',
        category: 'Focus',
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        user_id: 'mock-admin-id',
        name: 'Giữ tập trung sâu liên tục 5 phút',
        pts: 30,
        done: false,
        icon: '🎯',
        category: 'Focus',
        created_at: new Date().toISOString(),
      },
      {
        id: 4,
        user_id: 'mock-admin-id',
        name: 'Tránh vào mạng xã hội làm phiền',
        pts: 25,
        done: true,
        icon: '📵',
        category: 'Routine',
        created_at: new Date().toISOString(),
      },
      {
        id: 5,
        user_id: 'mock-admin-id',
        name: 'Cấp đủ nước cho cơ quan cơ thể',
        pts: 10,
        done: true,
        icon: '💧',
        category: 'Wellness',
        created_at: new Date().toISOString(),
      },
      {
        id: 6,
        user_id: 'mock-admin-id',
        name: 'Ngồi đúng tư thế tiêu chuẩn vươn vai',
        pts: 15,
        done: false,
        icon: '🪑',
        category: 'Routine',
        created_at: new Date().toISOString(),
      },
    ]);
  }

  if (!localStorage.getItem('mock_db_user_pets')) {
    setLocalDb('user_pets', [
      { user_id: 'mock-admin-id', pet_id: 1, level: 1, xp: 72, unlocked: true, status: 'idle' },
      { user_id: 'mock-admin-id', pet_id: 2, level: 0, xp: 38, unlocked: true, status: 'idle' },
      { user_id: 'mock-admin-id', pet_id: 3, level: 0, xp: 15, unlocked: true, status: 'idle' },
      { user_id: 'mock-admin-id', pet_id: 4, level: 0, xp: 0, unlocked: false, status: 'sleeping' },
      { user_id: 'mock-admin-id', pet_id: 5, level: 0, xp: 0, unlocked: false, status: 'sleeping' },
      { user_id: 'mock-admin-id', pet_id: 6, level: 0, xp: 0, unlocked: false, status: 'sleeping' },
    ]);
  }
}

// Mock auth handlers
const authCallbacks: any[] = [];
const triggerAuthChange = (event: string, session: any) => {
  authCallbacks.forEach((cb) => cb(event, session));
};

const mockAuth = {
  signInWithPassword: async ({ email, password }: any) => {
    // Admin Mock User: admin@focusglow.com / admin123
    // Regular Mock User: user@focusglow.com / user123
    let user = null;
    if (email === 'admin@focusglow.com' && password === 'admin123') {
      user = { id: 'mock-admin-id', email: 'admin@focusglow.com' };
    } else if (email === 'user@focusglow.com' && password === 'user123') {
      user = { id: 'mock-user-id', email: 'user@focusglow.com' };
    }

    if (user) {
      const session = { access_token: 'mock-jwt-token', user };
      localStorage.setItem('mock_session', JSON.stringify(session));
      triggerAuthChange('SIGNED_IN', session);
      return { data: { session, user }, error: null };
    }

    return {
      data: { session: null, user: null },
      error: { message: 'Email hoặc mật khẩu không chính xác.' },
    };
  },

  getSession: async () => {
    const s = localStorage.getItem('mock_session');
    return { data: { session: s ? JSON.parse(s) : null }, error: null };
  },

  getUser: async (token?: string) => {
    const s = localStorage.getItem('mock_session');
    const session = s ? JSON.parse(s) : null;
    return {
      data: { user: session?.user || null },
      error: session ? null : { message: 'No active session.' },
    };
  },

  onAuthStateChange: (callback: any) => {
    authCallbacks.push(callback);
    const s = localStorage.getItem('mock_session');
    const session = s ? JSON.parse(s) : null;
    setTimeout(() => callback('INITIAL_SESSION', session), 0);

    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const idx = authCallbacks.indexOf(callback);
            if (idx > -1) authCallbacks.splice(idx, 1);
          },
        },
      },
    };
  },

  signOut: async () => {
    localStorage.removeItem('mock_session');
    triggerAuthChange('SIGNED_OUT', null);
    return { error: null };
  },
};

// Mock query builder for simulating table reads/writes
class MockQueryBuilder {
  table: string;
  filters: any[] = [];
  orderVal: any = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns?: string) {
    return this;
  }

  eq(col: string, val: any) {
    this.filters.push({ type: 'eq', col, val });
    return this;
  }

  not(col: string, op: string, val: any) {
    this.filters.push({ type: 'not', col, op, val });
    return this;
  }

  order(col: string, opts?: any) {
    this.orderVal = { col, opts };
    return this;
  }

  async single() {
    const res = await this.execute();
    if (res.error) return { data: null, error: res.error };
    return {
      data: res.data[0] || null,
      error: res.data[0] ? null : { message: 'Row not found' },
    };
  }

  async execute() {
    let data = getLocalDb(this.table) || [];
    const sessionStr = localStorage.getItem('mock_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const userId = session?.user?.id;

    // Filter data by current mock user id for tasks & pets
    if (userId && (this.table === 'tasks' || this.table === 'user_pets')) {
      data = data.filter((item: any) => item.user_id === userId);
    }

    for (const f of this.filters) {
      if (f.type === 'eq') {
        data = data.filter((item: any) => item[f.col] === f.val);
      } else if (f.type === 'not' && f.op === 'in') {
        const vals = f.val
          .replace(/[()]/g, '')
          .split(',')
          .map((x: string) => x.trim());
        data = data.filter((item: any) => !vals.includes(String(item[f.col])));
      }
    }

    if (this.orderVal) {
      const { col, opts } = this.orderVal;
      data = [...data].sort((a: any, b: any) => {
        if (a[col] < b[col]) return opts?.ascending ? -1 : 1;
        if (a[col] > b[col]) return opts?.ascending ? 1 : -1;
        return 0;
      });
    }

    return { data, error: null };
  }

  async update(values: any) {
    let allData = getLocalDb(this.table) || [];
    const sessionStr = localStorage.getItem('mock_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const userId = session?.user?.id;

    let updatedCount = 0;
    allData = allData.map((item: any) => {
      let match = true;
      if (userId && (this.table === 'tasks' || this.table === 'user_pets') && item.user_id !== userId) {
        match = false;
      }
      for (const f of this.filters) {
        if (f.type === 'eq' && item[f.col] !== f.val) {
          match = false;
        }
      }
      if (match) {
        updatedCount++;
        return { ...item, ...values };
      }
      return item;
    });

    setLocalDb(this.table, allData);
    return { data: allData, error: null, count: updatedCount };
  }

  async delete() {
    let allData = getLocalDb(this.table) || [];
    const sessionStr = localStorage.getItem('mock_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    const userId = session?.user?.id;

    const initialLength = allData.length;
    allData = allData.filter((item: any) => {
      let match = true;
      if (userId && (this.table === 'tasks' || this.table === 'user_pets') && item.user_id !== userId) {
        match = false;
      }
      for (const f of this.filters) {
        if (f.type === 'eq' && item[f.col] !== f.val) {
          match = false;
        } else if (f.type === 'not' && f.op === 'in') {
          const vals = f.val
            .replace(/[()]/g, '')
            .split(',')
            .map((x: string) => x.trim());
          if (vals.includes(String(item[f.col]))) {
            match = false;
          }
        }
      }
      return !match; // exclude matched items
    });

    setLocalDb(this.table, allData);
    return { data: null, error: null, count: initialLength - allData.length };
  }

  async upsert(values: any) {
    let allData = getLocalDb(this.table) || [];
    const itemsToUpsert = Array.isArray(values) ? values : [values];

    for (const item of itemsToUpsert) {
      let index = -1;
      if (this.table === 'user_pets') {
        index = allData.findIndex(
          (x: any) => x.user_id === item.user_id && x.pet_id === item.pet_id
        );
      } else {
        index = allData.findIndex((x: any) => x.id === item.id);
      }

      if (index > -1) {
        allData[index] = { ...allData[index], ...item };
      } else {
        allData.push({ ...item, created_at: new Date().toISOString() });
      }
    }

    setLocalDb(this.table, allData);
    return { data: allData, error: null };
  }

  // Thenable for promise await resolution
  then(onfulfilled?: any, onrejected?: any) {
    return this.execute().then(onfulfilled, onrejected);
  }
}

const mockSupabase = {
  auth: mockAuth,
  from: (table: string) => new MockQueryBuilder(table),
};

export const supabase = isMockSupabase
  ? (mockSupabase as any)
  : createClient(supabaseUrl, supabaseAnonKey);

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  UserPlus, 
  Users, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  ShieldAlert, 
  Trash2, 
  KeyRound, 
  Eye, 
  X, 
  Lock, 
  CheckSquare, 
  Award,
  Calendar,
  Layers,
  Activity,
  Heart,
  Star,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: number;
  name: string;
  pts: number;
  done: boolean;
  icon: string;
  category: string;
}

interface UserPet {
  pet_id: number;
  level: number;
  xp: number;
  unlocked: boolean;
  status: string;
}

export default function AdminTab() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [adhdType, setAdhdType] = useState('Thể Inattentive');
  const [role, setRole] = useState<'user' | 'admin'>('user');

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [profiles, setProfiles] = useState<any[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Password reset state
  const [resetUser, setResetUser] = useState<any | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  // User detail state
  const [detailUser, setDetailUser] = useState<any | null>(null);
  const [detailTasks, setDetailTasks] = useState<Task[]>([]);
  const [detailPets, setDetailPets] = useState<UserPet[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Audit logs helper
  const addAuditLog = (action: string) => {
    const newLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('vi-VN'),
      operator: 'Admin',
      action
    };
    const currentLogs = JSON.parse(localStorage.getItem('focusglow_audit_logs') || '[]');
    const updated = [newLog, ...currentLogs].slice(0, 50);
    localStorage.setItem('focusglow_audit_logs', JSON.stringify(updated));
  };

  const fetchProfiles = async () => {
    setLoadingProfiles(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      if (!token) {
        setLoadingProfiles(false);
        return;
      }

      // Fetch combined profiles with emails from Express API
      const res = await fetch('/api/admin/users', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        setProfiles(data);
      } else {
        // Fallback to direct profiles if Express endpoint not running/local mock
        const { data: dbData } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (dbData) {
          setProfiles(dbData.map(p => ({ ...p, email: 'N/A' })));
        }
      }
    } catch (err) {
      console.error('Error fetching profiles:', err);
    } finally {
      setLoadingProfiles(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleDeleteUser = async (userId: string, fullNameStr: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id === userId) {
      alert("Bạn không thể tự xóa tài khoản Admin của chính mình!");
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn xóa tài khoản của "${fullNameStr}"? Hành động này sẽ xóa vĩnh viễn tài khoản và tất cả dữ liệu liên quan.`)) {
      return;
    }

    setDeletingId(userId);
    setMessage(null);

    try {
      const token = session?.access_token;
      if (!token) {
        setMessage({
          type: 'error',
          text: 'Phiên làm việc hết hạn. Vui lòng đăng nhập lại.',
        });
        setDeletingId(null);
        return;
      }

      const res = await fetch('/api/admin/delete-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      const result = await res.json();

      if (res.ok) {
        setMessage({
          type: 'success',
          text: `Đã xóa tài khoản của ${fullNameStr} thành công!`,
        });
        addAuditLog(`Xóa tài khoản người dùng: ${fullNameStr} (${userId})`);
        fetchProfiles();
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Có lỗi xảy ra khi xóa tài khoản.',
        });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Không thể kết nối đến máy chủ API.' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !fullName) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!token) {
        setMessage({
          type: 'error',
          text: 'Phiên đăng nhập admin không hợp lệ. Vui lòng thử lại.',
        });
        setIsLoading(false);
        return;
      }

      const res = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
          adhd_type: adhdType,
          role,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({
          type: 'success',
          text: `Đã cấp tài khoản thành công cho: ${fullName} (${email})!`,
        });
        addAuditLog(`Cấp tài khoản mới: ${fullName} (${email}) vai trò ${role}`);
        // Reset form
        setEmail('');
        setPassword('');
        setFullName('');
        setRole('user');
        fetchProfiles();
      } else {
        setMessage({
          type: 'error',
          text: data.error || 'Có lỗi xảy ra khi tạo tài khoản.',
        });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: 'Không thể kết nối tới máy chủ API.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Password reset handler
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetUser || !newPassword) return;

    setIsResettingPassword(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: resetUser.id,
          newPassword
        })
      });

      const result = await res.json();

      if (res.ok) {
        alert(`Đặt lại mật khẩu thành công cho người dùng: ${resetUser.full_name}`);
        addAuditLog(`Đặt lại mật khẩu cho tài khoản: ${resetUser.full_name} (${resetUser.email})`);
        setResetUser(null);
        setNewPassword('');
      } else {
        alert(`Lỗi: ${result.error}`);
      }
    } catch (err) {
      alert('Không thể kết nối với máy chủ API.');
    } finally {
      setIsResettingPassword(false);
    }
  };

  // Open User Detail panel
  const handleOpenDetails = async (user: any) => {
    setDetailUser(user);
    setLoadingDetails(true);
    try {
      // Query tasks of this user
      const { data: tasksData } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id);
      
      // Query pets of this user
      const { data: petsData } = await supabase
        .from('user_pets')
        .select('*')
        .eq('user_id', user.id);

      setDetailTasks(tasksData || []);
      setDetailPets(petsData || []);
    } catch (err) {
      console.error('Error fetching details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const getPetName = (petId: number) => {
    const names: Record<number, string> = {
      1: 'Mèo Mây 🐱',
      2: 'Thỏ Sao 🐰',
      3: 'Cáo Lửa 🦊',
      4: 'Gấu Bắc 🐻',
      5: 'Chim Thiên 🐦',
      6: 'Rồng Xanh 🐲'
    };
    return names[petId] || `Thú cưng ${petId}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
      {/* Create Account Form */}
      <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-205 border-slate-200 shadow-sm space-y-4 h-fit">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-3">
          <UserPlus className="w-4.5 h-4.5 text-teal-650 text-teal-600" /> Cấp tài khoản học viên mới
        </h3>

        {/* Message notification */}
        <AnimatePresence mode="wait">
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-3 rounded-2xl flex items-start gap-2 text-xs font-semibold ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-150'
                  : 'bg-rose-50 text-rose-800 border border-rose-150'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              )}
              <span>{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleCreateUser} className="space-y-3.5">
          {/* Email */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500 font-bold block">Địa chỉ Email đăng nhập</label>
            <input
              id="admin-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hocsinh@focusglow.com"
              className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 outline-none focus:border-teal-400 focus:bg-teal-50/10 transition-all text-slate-800 bg-white"
              required
            />
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500 font-bold block">Mật khẩu khởi tạo</label>
            <input
              id="admin-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự..."
              className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 outline-none focus:border-teal-400 focus:bg-teal-50/10 transition-all text-slate-800 bg-white"
              required
            />
          </div>

          {/* Full Name */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500 font-bold block">Họ và tên học viên</label>
            <input
              id="admin-name-input"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
              className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 outline-none focus:border-teal-400 focus:bg-teal-50/10 transition-all text-slate-800 bg-white"
              required
            />
          </div>

          {/* ADHD type */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500 font-bold block">Phân loại ADHD lâm sàng</label>
            <select
              id="admin-adhd-select"
              value={adhdType}
              onChange={(e) => setAdhdType(e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 outline-none focus:border-teal-400 focus:bg-teal-50/10 transition-all text-slate-800 bg-white"
            >
              <option value="Thể Inattentive">Thể Inattentive (Mất tập trung)</option>
              <option value="Thể Hyperactive">Thể Hyperactive (Tăng động)</option>
              <option value="Thể Combined">Thể Combined (Kết hợp)</option>
            </select>
          </div>

          {/* Role */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500 font-bold block">Vai trò hệ thống</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="role-user-btn"
                type="button"
                onClick={() => setRole('user')}
                className={`text-xs py-2 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                  role === 'user'
                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Người dùng (User)
              </button>
              <button
                id="role-admin-btn"
                type="button"
                onClick={() => setRole('admin')}
                className={`text-xs py-2 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                  role === 'admin'
                    ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Quản trị (Admin)
              </button>
            </div>
          </div>

          <button
            id="create-user-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold py-2.5 transition-all flex items-center justify-center gap-1.5 shadow-sm mt-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang xử lý cấp...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" /> Cấp tài khoản ngay
              </>
            )}
          </button>
        </form>

        {/* Security Info Card */}
        <div className="bg-amber-50 border border-amber-200/50 rounded-3xl p-5 text-xs text-amber-800 space-y-2 mt-4">
          <div className="flex items-center gap-1.5 font-bold text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600" /> Lưu ý Bảo mật Admin
          </div>
          <p className="leading-relaxed text-[11px] text-amber-900/80">
            API đăng ký tài khoản mới được bảo vệ nghiêm ngặt bằng chữ ký JWT ở cả frontend và backend. Mật khẩu được mã hóa băm một chiều an toàn trong Supabase Auth.
          </p>
        </div>
      </div>

      {/* Users List */}
      <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm h-fit">
        <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <Users className="w-4.5 h-4.5 text-teal-600" /> Danh sách tài khoản người dùng
          </h3>
          <span className="text-xs text-slate-400 font-semibold uppercase font-mono tracking-wider">
            Tổng số: {profiles.length}
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5 max-h-[540px] overflow-y-auto pr-1">
          {loadingProfiles ? (
            <div className="text-center py-10 text-slate-400 space-y-2 col-span-2">
              <Loader2 className="w-8 h-8 mx-auto text-teal-300 animate-spin" />
              <p className="text-xs font-medium">Đang tải danh sách tài khoản...</p>
            </div>
          ) : profiles.length === 0 ? (
            <div className="text-center py-10 text-slate-400 col-span-2">
              <p className="text-xs font-medium">Chưa có tài khoản nào được cấp.</p>
            </div>
          ) : (
            profiles.map((profile) => (
              <div
                key={profile.id}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between gap-3 animate-fadeIn"
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border shrink-0 mt-0.5 ${
                      profile.role === 'admin'
                        ? 'bg-purple-100 text-purple-700 border-purple-200'
                        : 'bg-teal-100 text-teal-700 border-teal-200'
                    }`}
                  >
                    {profile.role === 'admin' ? 'AD' : 'US'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                      <span className="truncate max-w-[120px]">{profile.full_name}</span>
                      {profile.role === 'admin' && (
                        <span className="text-[8px] bg-purple-100 text-purple-800 border border-purple-200 px-1.5 py-0.2 rounded-full font-bold shrink-0">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono truncate mt-0.5" title={profile.email}>
                      {profile.email}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1 font-semibold">
                      ADHD: {profile.adhd_type}
                    </div>
                    <div className="text-[10px] text-emerald-600 font-bold mt-0.5">
                      {profile.points}đ tích lũy
                    </div>
                  </div>
                </div>
                
                {/* Actions row */}
                <div className="flex items-center justify-between border-t border-slate-200/60 pt-2 mt-1 shrink-0">
                  <span className="text-[9px] text-slate-400 font-mono font-medium">
                    Cấp: {new Date(profile.created_at).toLocaleDateString('vi-VN')}
                  </span>
                  <div className="flex items-center gap-1">
                    {/* Detailed view button */}
                    <button
                      onClick={() => handleOpenDetails(profile)}
                      className="p-1.5 rounded-lg text-teal-600 hover:bg-teal-50 hover:text-teal-700 transition-all cursor-pointer"
                      title="Xem chi tiết"
                    >
                      <Eye className="w-4.5 h-4.5" />
                    </button>

                    {/* Reset password button */}
                    <button
                      onClick={() => setResetUser(profile)}
                      className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition-all cursor-pointer"
                      title="Đặt lại mật khẩu"
                    >
                      <KeyRound className="w-4.5 h-4.5" />
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={() => handleDeleteUser(profile.id, profile.full_name)}
                      disabled={deletingId === profile.id}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 transition-all cursor-pointer"
                      title="Xóa tài khoản"
                    >
                      {deletingId === profile.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Reset Password Dialog Modal */}
      <AnimatePresence>
        {resetUser && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-200 shadow-xl space-y-4"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <Lock className="w-4.5 h-4.5 text-amber-500" /> Cấp lại mật khẩu
                </h4>
                <button 
                  onClick={() => setResetUser(null)}
                  className="p-1 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="text-xs text-slate-500">
                  Bạn đang đặt lại mật khẩu cho tài khoản:
                  <div className="font-bold text-slate-800 mt-1">{resetUser.full_name} ({resetUser.email})</div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 font-bold block">Mật khẩu mới</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự..."
                    className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 outline-none focus:border-amber-400 focus:bg-amber-50/10 transition-all text-slate-800"
                    required
                    minLength={6}
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setResetUser(null)}
                    className="px-4 py-2 bg-slate-50 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={isResettingPassword}
                    className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-bold hover:bg-amber-600 disabled:opacity-50 cursor-pointer flex items-center gap-1"
                  >
                    {isResettingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Cấp lại mật khẩu
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* User Details inspector Modal */}
      <AnimatePresence>
        {detailUser && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-4xl w-full border border-slate-200 shadow-2xl space-y-5 my-8"
            >
              {/* Modal header */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Users className="w-4.5 h-4.5 text-teal-600" /> Chi tiết học viên FocusGlow
                </h4>
                <button 
                  onClick={() => setDetailUser(null)}
                  className="p-1 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {loadingDetails ? (
                <div className="text-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-teal-650 mx-auto text-teal-600" />
                  <p className="text-xs text-slate-400 mt-2 font-medium">Đang truy vấn dữ liệu chi tiết từ cơ sở dữ liệu...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-650">
                  
                  {/* Left Column: Profile & Sessions */}
                  <div className="space-y-4">
                    {/* Grid 1: Basic profile metadata */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl h-[175px] flex flex-col justify-between">
                      <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 border-b border-slate-200/60 pb-1.5 shrink-0">
                        <User className="w-4 h-4 text-teal-600" /> Thông tin tài khoản
                      </h5>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 flex-1 pt-2.5 overflow-hidden">
                        <div className="min-w-0">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block leading-3">Họ và tên</span>
                          <span className="font-bold text-slate-800 text-[11px] sm:text-xs truncate block">{detailUser.full_name}</span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block leading-3">Địa chỉ Email</span>
                          <span className="font-bold text-slate-800 font-mono text-[10px] sm:text-[11px] truncate block" title={detailUser.email}>{detailUser.email}</span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block leading-3">Chỉ số ADHD</span>
                          <span className="font-bold text-indigo-700 text-[11px]">{detailUser.adhd_type}</span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block leading-3">Dopamine Points</span>
                          <span className="font-bold text-emerald-600 font-mono text-[11px]">{detailUser.points}đ</span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block leading-3">Vai trò</span>
                          <span className={`inline-flex px-1.5 py-0.2 rounded-full font-bold uppercase text-[8px] mt-0.5 ${
                            detailUser.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-teal-100 text-teal-700'
                          }`}>
                            {detailUser.role}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block leading-3">Ngày tham gia</span>
                          <span className="font-medium text-slate-500 text-[10px] flex items-center gap-0.5 truncate">
                            <Calendar className="w-3 h-3 shrink-0" />
                            {new Date(detailUser.created_at).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Section 4: Focus Sessions logs */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl h-[175px] flex flex-col justify-between">
                      <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 border-b border-slate-200/60 pb-1.5 shrink-0">
                        <Activity className="w-4 h-4 text-purple-650" /> Nhật ký rèn luyện
                      </h5>
                      <div className="flex-1 overflow-y-auto mt-2 pr-0.5 text-[10px]">
                        <div className="flex justify-between items-center text-slate-400 border-b border-slate-100 pb-1 font-bold shrink-0">
                          <span>Thời gian</span>
                          <span>Mức tập trung</span>
                          <span>Thưởng</span>
                        </div>
                        {detailUser.role === 'admin' ? (
                          <div className="text-center py-6 text-slate-450 italic text-[10px]">
                            Tài khoản Admin không tham gia rèn luyện.
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-100/50">
                            <div className="flex justify-between items-center py-1.5">
                              <span>Hôm nay 08:20</span>
                              <span className="font-bold text-purple-600">Deep Focus (85%)</span>
                              <span className="font-bold text-emerald-600">+48đ</span>
                            </div>
                            <div className="flex justify-between items-center py-1.5">
                              <span>Hôm nay 10:15</span>
                              <span className="font-bold text-emerald-700">Focusing (70%)</span>
                              <span className="font-bold text-emerald-600">+27đ</span>
                            </div>
                            <div className="flex justify-between items-center py-1.5">
                              <span>Hôm qua 14:00</span>
                              <span className="font-bold text-purple-600">Deep Focus (88%)</span>
                              <span className="font-bold text-emerald-600">+64đ</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Tasks & Pets */}
                  <div className="space-y-4">
                    {/* Section 2: Tasks Progress Checklist */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl h-[175px] flex flex-col justify-between">
                      <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 border-b border-slate-200/60 pb-1.5 shrink-0">
                        <CheckSquare className="w-4 h-4 text-indigo-500" /> Nhiệm vụ rèn luyện ({detailTasks.filter(t=>t.done).length}/{detailTasks.length})
                      </h5>
                      <div className="flex-1 overflow-y-auto mt-2 pr-0.5 space-y-1.5">
                        {detailTasks.length === 0 ? (
                          <p className="text-slate-400 text-[10px] italic py-4 text-center">Không tìm thấy nhiệm vụ nào.</p>
                        ) : (
                          detailTasks.map(t => (
                            <div key={t.id} className="p-1.5 rounded-lg border border-slate-150 bg-white flex items-center justify-between shadow-2xs">
                              <span className="truncate flex items-center gap-1 font-semibold text-slate-700">
                                <span className="text-xs shrink-0">{t.icon}</span> <span className="truncate text-[10px]">{t.name}</span>
                              </span>
                              <span className={`px-1.5 py-0.2 rounded-full text-[8px] font-extrabold shrink-0 ${
                                t.done ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-slate-100 text-slate-400'
                              }`}>
                                {t.done ? 'Xong' : 'Chờ'}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Section 3: Pet Garden Inventory */}
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl h-[175px] flex flex-col justify-between">
                      <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 border-b border-slate-200/60 pb-1.5 shrink-0">
                        <Award className="w-4 h-4 text-emerald-500" /> Vườn thú đồng hành ({detailPets.filter(p=>p.unlocked).length} Đã mở)
                      </h5>
                      <div className="flex-1 overflow-y-auto mt-2 pr-0.5">
                        <div className="grid grid-cols-3 gap-1.5">
                          {detailPets.length === 0 ? (
                            <p className="text-slate-400 text-[10px] italic py-4 text-center col-span-3">Chưa đăng ký vườn thú.</p>
                          ) : (
                            detailPets.map(p => (
                              <div key={p.pet_id} className={`p-1.5 rounded-xl border flex flex-col items-center justify-center text-center ${
                                p.unlocked ? 'border-sky-100 bg-white shadow-2xs' : 'border-slate-150 bg-slate-50/50 opacity-40'
                              }`}>
                                <span className="text-base leading-none">{getPetName(p.pet_id).split(' ')[1]}</span>
                                <span className="font-bold text-[8px] text-slate-700 mt-1 truncate w-full text-center leading-none">{getPetName(p.pet_id).split(' ')[0]}</span>
                                <span className="text-[7px] text-slate-400 font-bold mt-0.5 leading-none">
                                  {p.unlocked ? `Cấp ${p.level + 1}` : 'Khóa'}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* Close footer button */}
              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  onClick={() => setDetailUser(null)}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  Hoàn tất kiểm tra
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

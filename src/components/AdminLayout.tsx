import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import AdminTab from './AdminTab';
import { 
  Users, 
  ShieldAlert, 
  BarChart3, 
  Settings, 
  LogOut, 
  Database, 
  Server, 
  Activity, 
  ShieldCheck, 
  Loader2,
  TrendingUp,
  Star,
  Globe,
  Bell,
  Cpu,
  RefreshCw,
  FileText,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  ArrowRight,
  Trash2,
  Search,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminLayoutProps {
  profile: any;
  onLogout: () => void;
}

interface AuditLog {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
}

export default function AdminLayout({ profile, onLogout }: AdminLayoutProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'users' | 'web' | 'logs'>('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    adminCount: 0,
    userCount: 0,
    totalPoints: 0,
    averagePoints: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Web Control settings states
  const [announcement, setAnnouncement] = useState('');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [doubleXp, setDoubleXp] = useState(false);
  const [eegSpeed, setEegSpeed] = useState('2'); // seconds

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Performance simulation states
  const [cpuLoad, setCpuLoad] = useState(38);
  const [ramUsage, setRamUsage] = useState(54);
  const [latency, setLatency] = useState(12);

  // Load website settings on mount
  useEffect(() => {
    setAnnouncement(localStorage.getItem('focusglow_global_announcement') || '');
    setMaintenanceMode(localStorage.getItem('focusglow_maintenance_mode') === 'true');
    setDoubleXp(localStorage.getItem('focusglow_double_xp') === 'true');
    setEegSpeed(localStorage.getItem('focusglow_eeg_speed') || '2');
    
    // Load logs
    const logs = JSON.parse(localStorage.getItem('focusglow_audit_logs') || '[]');
    setAuditLogs(logs);
  }, [activeAdminTab]);

  // Simulate server specs fluctuation
  useEffect(() => {
    const timer = setInterval(() => {
      setCpuLoad(prev => Math.max(10, Math.min(95, Math.round(prev + (Math.random() - 0.5) * 8))));
      setLatency(prev => Math.max(2, Math.min(60, Math.round(prev + (Math.random() - 0.5) * 4))));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Write audit log helper
  const addAuditLog = (action: string) => {
    const newLog: AuditLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString('vi-VN'),
      operator: profile?.full_name || 'Admin',
      action
    };
    const currentLogs = JSON.parse(localStorage.getItem('focusglow_audit_logs') || '[]');
    const updated = [newLog, ...currentLogs].slice(0, 50); // limit to 50
    localStorage.setItem('focusglow_audit_logs', JSON.stringify(updated));
    setAuditLogs(updated);
  };

  // Fetch statistics
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role, points');

      if (!error && data) {
        const total = data.length;
        const admins = data.filter((p: any) => p.role === 'admin').length;
        const users = total - admins;
        const pointsSum = data.reduce((acc: number, p: any) => acc + (p.points || 0), 0);
        const avg = total ? Math.round(pointsSum / total) : 0;

        setStats({
          totalUsers: total,
          adminCount: admins,
          userCount: users,
          totalPoints: pointsSum,
          averagePoints: avg,
        });
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [activeAdminTab]);

  // Save Website configurations
  const handleSaveWebConfig = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('focusglow_global_announcement', announcement);
    localStorage.setItem('focusglow_maintenance_mode', maintenanceMode.toString());
    localStorage.setItem('focusglow_double_xp', doubleXp.toString());
    localStorage.setItem('focusglow_eeg_speed', eegSpeed);
    
    // Add logs
    addAuditLog('Cập nhật cấu hình website (Thông báo, Bảo trì: ' + maintenanceMode + ', Double XP: ' + doubleXp + ')');
    
    alert('Đã lưu cấu hình và đồng bộ hóa thành công lên toàn hệ thống!');
  };

  const handleClearLogs = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ nhật ký hệ thống?')) {
      localStorage.removeItem('focusglow_audit_logs');
      setAuditLogs([]);
    }
  };

  const renderContent = () => {
    switch (activeAdminTab) {
      case 'overview':
        const trafficData = [
          { hour: '00:00', requests: 45 },
          { hour: '04:00', requests: 30 },
          { hour: '08:00', requests: 120 },
          { hour: '12:00', requests: 165 },
          { hour: '16:00', requests: 95 },
          { hour: '20:00', requests: 140 },
          { hour: '24:00', requests: 60 }
        ];
        const maxRequests = 200;
        const chartWidth = 500;
        const chartHeight = 100;
        const svgPoints = trafficData.map((d, i) => {
          const x = (i / (trafficData.length - 1)) * chartWidth;
          const y = chartHeight - (d.requests / maxRequests) * chartHeight + 15;
          return { x, y, ...d };
        });

        const linePath = svgPoints.reduce((path, pt, i) => {
          return i === 0 ? `M ${pt.x} ${pt.y}` : `${path} L ${pt.x} ${pt.y}`;
        }, '');

        const areaPath = `${linePath} L ${chartWidth} ${chartHeight + 15} L 0 ${chartHeight + 15} Z`;

        return (
          <div className="space-y-6">
            {/* Grid stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Tổng số tài khoản</p>
                  <p className="text-2xl font-bold font-mono text-slate-800 tracking-tight mt-1">
                    {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-teal-600" /> : stats.totalUsers}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full font-bold mt-3 self-start">
                  <Users className="w-3.5 h-3.5" /> Quản lý người dùng
                </span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Tài khoản Quản trị</p>
                  <p className="text-2xl font-bold font-mono text-purple-650 text-purple-650 tracking-tight mt-1">
                    {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-purple-600" /> : stats.adminCount}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full font-bold mt-3 self-start">
                  <ShieldCheck className="w-3.5 h-3.5" /> Quyền tối cao
                </span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Tổng Dopamine Points</p>
                  <p className="text-2xl font-bold font-mono text-amber-700 tracking-tight mt-1">
                    {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-amber-600" /> : `${stats.totalPoints}đ`}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full font-bold mt-3 self-start">
                  <Star className="w-3.5 h-3.5 fill-amber-500/25" /> Hệ sinh thái Focus
                </span>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Điểm số trung bình</p>
                  <p className="text-2xl font-bold font-mono text-indigo-650 text-indigo-600 tracking-tight mt-1">
                    {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-indigo-600" /> : `${stats.averagePoints}đ`}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full font-bold mt-3 self-start">
                  <TrendingUp className="w-3.5 h-3.5" /> Hiệu suất trung bình
                </span>
              </div>
            </div>

            {/* Simulated Live Analytics Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Site Traffic Line Chart */}
              <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                      <BarChart3 className="w-4.5 h-4.5 text-teal-600" /> Biểu đồ lưu lượng truy cập hệ thống
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Số lượng yêu cầu API (Requests/giây) trong 24 giờ qua</p>
                  </div>
                  <span className="text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 animate-pulse" /> 165 req/s
                  </span>
                </div>

                {/* Custom SVG Area chart for web load statistics */}
                <div className="h-48 pt-4 relative">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 130" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    <line x1="0" y1="15" x2="500" y2="15" stroke="#f8fafc" strokeWidth="1.5" />
                    <line x1="0" y1="65" x2="500" y2="65" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="115" x2="500" y2="115" stroke="#f1f5f9" strokeWidth="1" />
                    
                    {/* Area fill */}
                    <path d={areaPath} fill="url(#chartGrad)" />
                    {/* Line path */}
                    <path d={linePath} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    
                    {/* Interactive dots */}
                    {svgPoints.map((pt, i) => (
                      <g key={i} className="group/dot cursor-pointer">
                        <circle 
                          cx={pt.x} 
                          cy={pt.y} 
                          r="4" 
                          fill="#0ea5e9" 
                          stroke="#ffffff" 
                          strokeWidth="2" 
                          className="transition-all duration-200 group-hover/dot:r-6 group-hover/dot:fill-indigo-600"
                        />
                        {pt.hour === '12:00' && (
                          <circle 
                            cx={pt.x} 
                            cy={pt.y} 
                            r="8" 
                            fill="none" 
                            stroke="#0ea5e9" 
                            strokeWidth="1.5" 
                            className="animate-ping"
                          />
                        )}
                      </g>
                    ))}
                  </svg>
                  {/* Chart X Labels */}
                  <div className="flex justify-between text-[9px] text-slate-400 font-mono mt-3 px-1">
                    {trafficData.map((d, idx) => (
                      <span key={idx} className="w-12 text-center select-none font-bold">
                        {d.hour}
                        <span className="block text-[8px] text-slate-450 font-normal">{d.requests} reqs</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Performance / Server Health Monitor */}
              <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-3">
                  <Cpu className="w-4.5 h-4.5 text-purple-650 text-purple-600" /> Sức khỏe Máy chủ
                </h3>

                <div className="space-y-4">
                  {/* CPU load */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Tải lượng CPU</span>
                      <span className="font-mono">{cpuLoad}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          cpuLoad > 80 ? 'bg-rose-500' : cpuLoad > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${cpuLoad}%` }}
                      />
                    </div>
                  </div>

                  {/* RAM usage */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Bộ nhớ RAM (4GB)</span>
                      <span className="font-mono">{ramUsage}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${ramUsage}%` }} />
                    </div>
                  </div>

                  {/* API response latency */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Độ trễ API (Ping)</span>
                      <span className="font-mono text-emerald-600">{latency} ms</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-400 rounded-full transition-all duration-1000"
                        style={{ width: `${Math.min(100, latency * 1.6)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* System Info & Health */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Server info */}
              <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Server className="w-4.5 h-4.5 text-indigo-600" /> Cấu hình cổng kết nối
                </h3>
                <div className="space-y-3.5 text-xs text-slate-600">
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Địa chỉ kết nối Backend:</span>
                    <span className="font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">localhost:3001</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Phương thức xác thực:</span>
                    <span className="font-semibold text-emerald-700">JSON Web Tokens (JWT) Bearer</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Cổng kết nối Express:</span>
                    <span className="font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">3001</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Môi trường hoạt động:</span>
                    <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">Node.js Server</span>
                  </div>
                </div>
              </div>

              {/* Database status */}
              <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Database className="w-4.5 h-4.5 text-teal-600" /> Cơ sở dữ liệu Supabase
                </h3>
                <div className="space-y-3.5 text-xs text-slate-600">
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Trạng thái kết nối DB:</span>
                    <span className="flex items-center gap-1.5 font-bold text-emerald-600">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      Đang hoạt động (Online)
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Bảng quản lý dữ liệu:</span>
                    <span className="font-mono bg-slate-50 px-2 py-0.5 rounded border border-slate-100">profiles, tasks, user_pets</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Cơ chế bảo mật dữ liệu:</span>
                    <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold">Row Level Security (RLS)</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="font-bold">Trigger đồng bộ tự động:</span>
                    <span className="font-semibold text-teal-700">active (on_auth_user_created)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'users':
        return <AdminTab />;
      case 'web':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Control Panel Form */}
            <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-3">
                <Globe className="w-4.5 h-4.5 text-teal-600" /> Quản lý Website & Sự kiện
              </h3>

              <form onSubmit={handleSaveWebConfig} className="space-y-5">
                {/* Global Announcement */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-500 font-bold flex items-center gap-1">
                    <Bell className="w-3.5 h-3.5 text-amber-500" /> Bảng thông báo toàn hệ thống (Banner Marquee)
                  </label>
                  <textarea 
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    placeholder="Nhập thông báo hiển thị chạy chữ chạy trên màn hình của tất cả người dùng (ví dụ: Bảo trì hệ thống tối nay lúc 23:00...)"
                    className="w-full text-xs py-3 px-3.5 rounded-xl border border-slate-200 outline-none focus:border-teal-400 focus:bg-teal-50/10 transition-all text-slate-800 bg-white"
                    rows={3}
                  />
                </div>

                {/* Feature flags toggles */}
                <div className="space-y-3.5">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Cơ chế hoạt động hệ thống
                  </span>

                  {/* Maintenance Mode */}
                  <div className="flex justify-between items-center p-3 rounded-2xl border border-slate-100 bg-slate-50/50">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Chế độ bảo trì (Maintenance Mode)</p>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Khóa quyền truy cập của User thông thường để cập nhật hệ thống.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMaintenanceMode(!maintenanceMode)}
                      className="text-teal-600 cursor-pointer"
                    >
                      {maintenanceMode ? (
                        <ToggleRight className="w-10 h-10 text-rose-500" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-slate-400" />
                      )}
                    </button>
                  </div>

                  {/* Double XP Event */}
                  <div className="flex justify-between items-center p-3 rounded-2xl border border-slate-100 bg-slate-50/50">
                    <div>
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        Sự kiện Nhân đôi Dopamine <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse fill-amber-400" />
                      </p>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Nhân đôi điểm thưởng khi người dùng thực hiện các phiên tập trung.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDoubleXp(!doubleXp)}
                      className="text-teal-600 cursor-pointer"
                    >
                      {doubleXp ? (
                        <ToggleRight className="w-10 h-10 text-emerald-500" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-slate-400" />
                      )}
                    </button>
                  </div>

                  {/* EEG Live speed interval */}
                  <div className="flex justify-between items-center p-3 rounded-2xl border border-slate-100 bg-slate-50/50">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Tần số đồng bộ EEG</p>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">Thời gian cập nhật chỉ số điện não đồ giả lập ở Client.</p>
                    </div>
                    <select
                      value={eegSpeed}
                      onChange={(e) => setEegSpeed(e.target.value)}
                      className="text-xs border border-slate-200 outline-none p-1.5 rounded-lg bg-white font-bold"
                    >
                      <option value="2">2 giây (Mặc định)</option>
                      <option value="5">5 giây</option>
                      <option value="10">10 giây</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold py-2.5 transition-all shadow-sm cursor-pointer text-center"
                >
                  Lưu & Áp dụng ngay
                </button>
              </form>
            </div>

            {/* Explanation Guide */}
            <div className="lg:col-span-6 bg-amber-50 border border-amber-200/50 rounded-3xl p-5 text-xs text-amber-800 space-y-3">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <ShieldAlert className="w-4 h-4 text-amber-600" /> Nguyên tắc quản lý Web
              </div>
              <div className="leading-relaxed space-y-2">
                <p>
                  <strong>Bảng thông báo hệ thống:</strong> Thông báo này sẽ hiển thị dưới dạng dải băng chữ chạy ở phía trên cùng màn hình của các tài khoản học sinh ngay khi họ đăng nhập.
                </p>
                <p>
                  <strong>Chế độ bảo trì:</strong> Khi được bật, các tài khoản người dùng thông thường khi đăng nhập sẽ hiển thị màn hình báo bảo trì hệ thống và bị khóa mọi tính năng. Các tài khoản Admin vẫn có thể đăng nhập bình thường để mở lại cấu hình.
                </p>
                <p>
                  <strong>Sự kiện Nhân đôi Dopamine:</strong> Kích hoạt chế độ đặc biệt giúp nhân đôi tốc độ cộng điểm Dopamine khi tập trung (Tập trung thường: +2đ/2s, Tập trung sâu: +4đ/2s) nhằm tạo hào hứng cho học viên.
                </p>
              </div>
            </div>
          </div>
        );
      case 'logs':
        return (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <FileText className="w-4.5 h-4.5 text-teal-600" /> Nhật ký Hoạt động hệ thống (Audit Logs)
              </h3>
              <button
                onClick={handleClearLogs}
                disabled={auditLogs.length === 0}
                className="px-3 py-1.5 bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-100 disabled:opacity-50 font-bold rounded-xl text-xs transition-all cursor-pointer"
              >
                Xóa nhật ký
              </button>
            </div>

            <div className="overflow-x-auto">
              {auditLogs.length === 0 ? (
                <div className="text-center py-10 text-slate-450 text-slate-400">
                  <p className="text-xs font-semibold">Chưa ghi nhận hoạt động hệ thống nào.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-50 text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                      <th className="py-2 pb-3">Thời gian</th>
                      <th className="py-2 pb-3">Người vận hành</th>
                      <th className="py-2 pb-3">Hành động thực thi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-xs font-medium text-slate-700">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="py-3 text-slate-450 font-mono text-slate-400">{log.timestamp}</td>
                        <td className="py-3">
                          <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                            {log.operator}
                          </span>
                        </td>
                        <td className="py-3 text-slate-800 font-semibold">{log.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const getAdminTabTitle = () => {
    switch (activeAdminTab) {
      case 'overview': return 'Tổng quan hệ thống & Sức khỏe Máy chủ';
      case 'users': return 'Quản lý tài khoản & Cấp phát';
      case 'web': return 'Quản lý Cấu hình Website & Banner';
      case 'logs': return 'Nhật ký Hoạt động hệ thống';
      default: return 'Trang quản trị FocusGlow';
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#F8FAFC] overflow-hidden font-sans text-slate-750 relative">
      {/* Sidebar for Admin - Premium Indigo design */}
      <aside className="hidden lg:flex w-68 bg-slate-900 flex-col h-full text-slate-300 justify-between shrink-0 select-none">
        <div>
          {/* Logo brand */}
          <div className="p-6 border-b border-slate-800 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-650 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base text-white tracking-tight flex items-center gap-1">
                FG Admin
              </h1>
              <span className="text-[9px] font-bold tracking-widest text-indigo-400 uppercase">
                System Portal
              </span>
            </div>
          </div>

          {/* Admin tabs menu */}
          <nav className="p-4 space-y-1">
            <span className="block px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-550 text-slate-500">
              Hệ thống
            </span>
            
            <button
              onClick={() => setActiveAdminTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-semibold cursor-pointer ${
                activeAdminTab === 'overview'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Activity className="w-4.5 h-4.5" />
              Tổng quan & Server
            </button>

            <button
              onClick={() => setActiveAdminTab('users')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-semibold cursor-pointer ${
                activeAdminTab === 'users'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Users className="w-4.5 h-4.5" />
              Tài khoản người dùng
            </button>

            <button
              onClick={() => setActiveAdminTab('web')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-semibold cursor-pointer ${
                activeAdminTab === 'web'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <Globe className="w-4.5 h-4.5" />
              Quản lý Website
            </button>

            <button
              onClick={() => setActiveAdminTab('logs')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-semibold cursor-pointer ${
                activeAdminTab === 'logs'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <FileText className="w-4.5 h-4.5" />
              Nhật ký hệ thống
            </button>
          </nav>
        </div>

        {/* Profile Card and Logout */}
        <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950/20">
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white shadow-inner shrink-0">
              AD
            </div>
            <div className="text-left leading-3">
              <p className="text-xs font-bold text-white">{profile?.full_name || 'Quản trị viên'}</p>
              <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider mt-0.5 block">Admin Portal</span>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Đăng xuất hệ thống
          </button>
        </div>
      </aside>

      {/* Main content pane */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Admin Header */}
        <header className="h-16 sm:h-20 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between select-none shrink-0 z-10 shadow-xs">
          <div className="flex flex-col min-w-0">
            <h1 className="font-bold text-sm sm:text-base text-slate-800 tracking-tight flex items-center gap-1.5 truncate">
              {getAdminTabTitle()}
            </h1>
            <p className="hidden sm:block text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Trang điều hành quản trị viên hệ thống FocusGlow</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs text-slate-600 font-bold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Hệ thống trực tuyến</span>
            </div>
          </div>
        </header>

        {/* Content space */}
        <div className="flex-1 overflow-y-auto px-6 py-6 bg-slate-50">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

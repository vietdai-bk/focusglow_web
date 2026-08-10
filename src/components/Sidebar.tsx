import React from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Leaf, 
  BarChart3, 
  Settings, 
  Flame, 
  Star,
  BrainCircuit,
  ShieldAlert,
  LogOut,
  Gamepad2
} from 'lucide-react';
import { FocusState } from '../types';
import { motion } from 'motion/react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentState: FocusState;
  points: number;
  sessionTimeFormatted: string;
  userRole?: string;
  onLogout?: () => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  currentState, 
  points,
  sessionTimeFormatted,
  userRole = 'user',
  onLogout
}: SidebarProps) {
  const getStatusColor = (state: FocusState) => {
    switch (state) {
      case 'Deep Focus': return 'bg-purple-100 text-purple-800 border-l-4 border-purple-600';
      case 'Focusing': return 'bg-emerald-100 text-emerald-800 border-l-4 border-emerald-600';
      case 'Neutral': return 'bg-sky-100 text-sky-800 border-l-4 border-sky-600';
      case 'Distracted': return 'bg-rose-100 text-rose-800 border-l-4 border-rose-600';
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard },
    { id: 'tasks', label: 'Nhiệm vụ rèn luyện', icon: CheckSquare },
    { id: 'games', label: 'Trò chơi trí não', icon: Gamepad2 },
    { id: 'garden', label: 'Vườn thú cưng', icon: Leaf },
    { id: 'analytics', label: 'Thống kê sức khỏe', icon: BarChart3 },
    { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings },
    ...(userRole === 'admin' ? [{ id: 'admin', label: 'Quản trị viên', icon: ShieldAlert }] : [])
  ];

  return (
    <aside className="hidden lg:flex w-68 bg-white border-r-2 border-slate-200 flex-col h-full text-slate-700 justify-between shrink-0 select-none">
      {/* Brand Section */}
      <div>
        <div className="p-6 border-b-2 border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-none flex items-center justify-center relative shrink-0">
            {/* Rhythmic indicator */}
            <motion.div 
              className={`w-3.5 h-3.5 rounded-none ${
                currentState === 'Deep Focus' ? 'bg-purple-300' :
                currentState === 'Focusing' ? 'bg-emerald-300' :
                currentState === 'Neutral' ? 'bg-sky-300' : 'bg-rose-300'
              }`}
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.8, 1, 0.8],
              }}
              transition={{
                duration: currentState === 'Deep Focus' ? 4 : 2.5,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </div>
          <div>
            <h1 id="sidebar-app-title" className="font-extrabold text-base text-slate-900 tracking-tight flex items-center gap-1.5">
              FocusGlow <BrainCircuit className="w-4 h-4 text-teal-600" />
            </h1>
            <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              Rèn Luyện Tập Trung ADHD
            </p>
          </div>
        </div>

        {/* Navigation Categories */}
        <nav className="p-4 space-y-1.5">
          <span className="block px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Danh mục ứng dụng
          </span>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-none transition-all duration-150 text-xs font-bold cursor-pointer border-l-4 ${
                  isActive 
                    ? 'bg-teal-50 border-teal-600 text-teal-900 shadow-xs' 
                    : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom EEG Headband Status & Points Widget */}
      <div className="p-4 border-t-2 border-slate-100 space-y-3">
        {/* Connection status card */}
        <div className="bg-slate-50 border border-slate-200 p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-600 font-bold flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full opacity-75 ${
                  currentState === 'Distracted' ? 'bg-rose-400' : 'bg-emerald-400'
                }`}></span>
                <span className={`relative inline-flex h-2 w-2 ${
                  currentState === 'Distracted' ? 'bg-rose-500' : 'bg-emerald-500'
                }`}></span>
              </span>
              Thiết Bị Cảm Biến
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 ${getStatusColor(currentState)}`}>
              {currentState}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-500 font-medium">
            <span>Thời gian luyện tập:</span>
            <span className="font-bold text-slate-900">{sessionTimeFormatted}</span>
          </div>
        </div>

        {/* Points Chip */}
        <div className="flex items-center justify-between bg-amber-50 border border-amber-200 p-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-amber-200 flex items-center justify-center shrink-0">
              <Star className="w-4 h-4 text-amber-700 fill-amber-500" />
            </div>
            <div>
              <p className="text-[10px] text-amber-800 font-bold uppercase tracking-wide">
                Điểm Thưởng
              </p>
              <p className="text-sm font-extrabold text-amber-900">{points} điểm</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 font-bold">
            <Flame className="w-3 h-3 text-amber-600 fill-amber-500" />
            4 ngày
          </div>
        </div>

        {/* Logout Button */}
        {onLogout && (
          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-slate-200 text-slate-700 hover:border-rose-400 hover:bg-rose-50 hover:text-rose-700 text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Đăng xuất hệ thống
          </button>
        )}
      </div>
    </aside>
  );
}

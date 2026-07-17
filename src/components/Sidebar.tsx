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
  LogOut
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
      case 'Deep Focus': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Focusing': return 'bg-emerald-100 text-emerald-700 border-emerald-250';
      case 'Neutral': return 'bg-sky-100 text-sky-700 border-sky-200';
      case 'Distracted': return 'bg-rose-100 text-rose-700 border-rose-200';
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Nhiệm vụ', icon: CheckSquare },
    { id: 'garden', label: 'Vườn thú cưng', icon: Leaf },
    { id: 'analytics', label: 'Thống kê', icon: BarChart3 },
    { id: 'settings', label: 'Cài đặt', icon: Settings },
    ...(userRole === 'admin' ? [{ id: 'admin', label: 'Quản trị', icon: ShieldAlert }] : [])
  ];

  return (
    <aside className="hidden lg:flex w-68 bg-white border-r border-slate-200 flex-col h-full text-slate-700 justify-between shrink-0 select-none">
      {/* Brand Section */}
      <div>
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-100 relative shrink-0">
            {/* Animated rhythmic breathing circle */}
            <motion.div 
              className={`w-4 h-4 rounded-full ${
                currentState === 'Deep Focus' ? 'bg-purple-300' :
                currentState === 'Focusing' ? 'bg-emerald-300' :
                currentState === 'Neutral' ? 'bg-sky-300' : 'bg-rose-300'
              }`}
              animate={{
                scale: [1, 1.4, 1],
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
            <h1 id="sidebar-app-title" className="font-bold text-base text-teal-900 tracking-tight flex items-center gap-1.5">
              FocusGlow <BrainCircuit className="w-3.5 h-3.5 text-teal-600" />
            </h1>
            <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
              ADHD · Neurotech
            </p>
          </div>
        </div>

        {/* Navigation Categories */}
        <nav className="p-4 space-y-1">
          <span className="block px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Chính
          </span>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium cursor-pointer ${
                  isActive 
                    ? 'bg-teal-50 text-teal-700 shadow-sm' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-teal-650' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom EEG Headband Status & Points Widget */}
      <div className="p-4 border-t border-slate-50 space-y-3">
        {/* EEG Active Indicator */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  currentState === 'Distracted' ? 'bg-rose-400' : 'bg-emerald-400'
                }`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${
                  currentState === 'Distracted' ? 'bg-rose-500' : 'bg-emerald-500'
                }`}></span>
              </span>
              EEG Headband v2
            </span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${getStatusColor(currentState)}`}>
              {currentState}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span>Thời gian phiên</span>
            <span className="font-semibold text-slate-800 font-mono">{sessionTimeFormatted}</span>
          </div>
        </div>

        {/* Focus Points Star Chip */}
        <motion.div 
          className="flex items-center justify-between bg-amber-50/60 border border-amber-200/60 rounded-2xl p-3"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-amber-100 rounded-full flex items-center justify-center">
              <Star className="w-4 h-4 text-amber-600 fill-amber-500/30" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-medium font-sans uppercase">
                Dopamine Points
              </p>
              <p className="text-sm font-bold text-amber-800 font-mono">{points} đ</p>
            </div>
          </div>
          {/* Active streak */}
          <div className="flex items-center gap-0.5 text-xs text-amber-700 bg-amber-100/60 px-2 py-0.5 rounded-full font-semibold">
            <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            4d
          </div>
        </motion.div>

        {/* Logout Button */}
        {onLogout && (
          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 text-xs font-bold transition-all mt-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Đăng xuất
          </button>
        )}
      </div>
    </aside>
  );
}

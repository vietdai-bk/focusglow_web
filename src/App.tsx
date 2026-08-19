/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import DashboardTab from './components/DashboardTab';
import TasksTab from './components/TasksTab';
import AnalyticsTab from './components/AnalyticsTab';
import SettingsTab from './components/SettingsTab';
import PetGarden from './components/PetGarden';
import GamesTab from './components/games/GamesTab';
import Login from './components/Login';
import AdminLayout from './components/AdminLayout';
import { FocusState, EEGData, Task, Pet } from './types';
import { motion } from 'motion/react';
import { supabase } from './lib/supabaseClient';
import { 
  Star, 
  LayoutDashboard, 
  CheckSquare, 
  Leaf, 
  BarChart3, 
  Settings, 
  BrainCircuit,
  ShieldAlert,
  Loader2,
  RefreshCw,
  Gamepad2
} from 'lucide-react';

const RANDOM_WALK_AMP = 14;

const defaultPetsTemplate: Pet[] = [
  { id: 1, name: 'Mèo Mây', emoji: '🐱', status: 'idle', xp: 72, level: 1, unlocked: true, locked: false, unlockCost: 0, stages: ['🥚', '🐱', '🦁', '👑'], color: 'bg-purple-100 text-purple-700', description: 'Chú mèo siêu bám dính thần kỳ, thích vồ tinh tinh tập trung.' },
  { id: 2, name: 'Thỏ Sao', emoji: '🐰', status: 'idle', xp: 38, level: 0, unlocked: true, locked: false, unlockCost: 0, stages: ['🥚', '🐰', '🐰', '🛸'], color: 'bg-sky-100 text-sky-700', description: 'Đến từ hành tinh xoa bóng, biết nhảy lùi tránh sóng xao nhãng.' },
  { id: 3, name: 'Cáo Lửa', emoji: '🦊', status: 'idle', xp: 15, level: 0, unlocked: false, locked: true, unlockCost: 200, stages: ['🥚', '🦊', '🦊', '🔥'], color: 'bg-amber-100 text-amber-700', description: 'Biết sưởi ấm vùng suy nghĩ tiêu cực, giữ nhịp sâu tinh thần năng nổ.' },
  { id: 4, name: 'Gấu Bắc', emoji: '🐻', status: 'sleeping', xp: 0, level: 0, unlocked: false, locked: true, unlockCost: 450, stages: ['🥚', '🐻', '🐻', '👑'], color: 'bg-slate-100 text-slate-700', description: 'U lì nhưng cực khỏe mạnh, giúp đè bẹp những ý nghĩ trì hoãn.' },
  { id: 5, name: 'Chim Thiên', emoji: '🐦', status: 'sleeping', xp: 0, level: 0, unlocked: false, locked: true, unlockCost: 900, stages: ['🥚', '🐦', '🦅', '👑'], color: 'bg-rose-100 text-rose-700', description: 'Bay lượn trên cao hót líu lo, báo hiệu mức xao lãng thần kinh đột biến.' },
  { id: 6, name: 'Rồng Xanh', emoji: '🐲', status: 'sleeping', xp: 0, level: 0, unlocked: false, locked: true, unlockCost: 2000, stages: ['🥚', '🐲', '🐉', '👑'], color: 'bg-teal-100 text-teal-700', description: 'Thần thú bảo vật của khu vườn thiền định, biểu trưng của ý chí kiên định.' },
];

export default function App() {
  const [session, setSession] = useState<any>(null);
  const sessionRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const isDataLoaded = useRef(false);
  const focusSecsAccRef = useRef(0);
  const distractedSecsAccRef = useRef(0);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [points, setPoints] = useState(0);
  const [focusScore, setFocusScore] = useState(74);
  const [currentState, setCurrentState] = useState<FocusState>('Focusing');
  const [isSimulating, setIsSimulating] = useState(true);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const [waves, setWaves] = useState({ alpha: 68, beta: 55, theta: 28 });
  const [history, setHistory] = useState<EEGData[]>(
    Array.from({ length: 30 }, (_, idx) => ({
      alpha: 60 + Math.sin(idx / 3) * 5,
      beta: 50 + Math.cos(idx / 2) * 4,
      theta: 30 - Math.sin(idx / 4) * 3,
      timestamp: Date.now() - (30 - idx) * 2000
    }))
  );

  const [tasks, setTasks] = useState<Task[]>([]);
  const [pets, setPets] = useState<Pet[]>(defaultPetsTemplate);

  const [isAdhdMode, setIsAdhdMode] = useState(false);
  const [isMaintenance, setIsMaintenance] = useState(() => localStorage.getItem('focusglow_maintenance_mode') === 'true');
  const [isCheckingMaintenance, setIsCheckingMaintenance] = useState(false);
  const [maintenanceFeedback, setMaintenanceFeedback] = useState<string | null>(null);

  useEffect(() => {
    const handleMaintEvent = () => {
      const active = localStorage.getItem('focusglow_maintenance_mode') === 'true';
      setIsMaintenance(active);
    };

    window.addEventListener('storage', handleMaintEvent);
    window.addEventListener('focusglow_maintenance_updated', handleMaintEvent);
    return () => {
      window.removeEventListener('storage', handleMaintEvent);
      window.removeEventListener('focusglow_maintenance_updated', handleMaintEvent);
    };
  }, []);

  const handleCheckMaintenance = () => {
    setIsCheckingMaintenance(true);
    setMaintenanceFeedback(null);
    setTimeout(() => {
      const isStillActive = localStorage.getItem('focusglow_maintenance_mode') === 'true';
      setIsMaintenance(isStillActive);
      setIsCheckingMaintenance(false);
      if (isStillActive) {
        setMaintenanceFeedback('Hệ thống vẫn đang trong quá trình bảo trì. Vui lòng quay lại sau ít phút!');
      } else {
        setMaintenanceFeedback('Bảo trì hoàn tất! Hệ thống đã kết nối lại.');
      }
    }, 600);
  };

  // 1. Auth Listener and Data Fetching
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      const prevSession = sessionRef.current;
      sessionRef.current = currentSession;
      setSession(currentSession);

      if (currentSession) {
        const userChanged = currentSession.user.id !== prevSession?.user?.id;
        
        if (!isDataLoaded.current || userChanged) {
          setLoading(true);
          isDataLoaded.current = false;

          try {
            // Fetch Profile
            const { data: prof, error: profErr } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', currentSession.user.id)
              .single();

            let currentProfile = prof;
            if (profErr || !prof) {
              await new Promise(r => setTimeout(r, 1000));
              const { data: retryProf } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', currentSession.user.id)
                .single();
              currentProfile = retryProf;
            }

            if (currentProfile) {
              setProfile(currentProfile);
              setPoints(currentProfile.points ?? 0);
            }

            // Fetch Tasks
            const { data: dbTasks, error: taskErr } = await supabase
              .from('tasks')
              .select('*')
              .eq('user_id', currentSession.user.id)
              .order('created_at', { ascending: false });

            if (!taskErr && dbTasks) {
              setTasks(dbTasks.map(t => ({
                id: Number(t.id),
                name: t.name,
                pts: t.pts,
                done: t.done,
                icon: t.icon || '🎯',
                category: t.category as any
              })));
            }

            // Fetch Pets
            const { data: dbPets, error: petErr } = await supabase
              .from('user_pets')
              .select('*')
              .eq('user_id', currentSession.user.id);

            if (!petErr && dbPets) {
              const mergedPets = defaultPetsTemplate.map(tmpl => {
                const dbPet = dbPets.find(p => p.pet_id === tmpl.id);
                if (dbPet) {
                  return {
                    ...tmpl,
                    level: dbPet.level,
                    xp: dbPet.xp,
                    unlocked: dbPet.unlocked,
                    locked: !dbPet.unlocked,
                    status: dbPet.status as any
                  };
                }
                return tmpl;
              });
              setPets(mergedPets);
            }

            isDataLoaded.current = true;
          } catch (err) {
            console.error('Error fetching user data from Supabase:', err);
          } finally {
            setLoading(false);
          }
        }
      } else {
        setProfile(null);
        setTasks([]);
        setPets(defaultPetsTemplate);
        setPoints(0);
        isDataLoaded.current = false;
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // 2. Synchronize Points to Supabase (Debounced by 3 seconds)
  useEffect(() => {
    if (!session || !isDataLoaded.current) return;

    const savePoints = setTimeout(async () => {
      await supabase
        .from('profiles')
        .update({ points })
        .eq('id', session.user.id);
    }, 3000);

    return () => clearTimeout(savePoints);
  }, [points, session]);

  // 3. Synchronize Tasks to Supabase
  useEffect(() => {
    if (!session || !isDataLoaded.current) return;

    const syncTasksToDb = async () => {
      try {
        // Delete tasks that are no longer in our React state
        const taskIds = tasks.map(t => t.id);
        const { error: deleteError } = await supabase
          .from('tasks')
          .delete()
          .eq('user_id', session.user.id)
          .not('id', 'in', `(${taskIds.join(',') || 0})`);

        if (tasks.length > 0) {
          const { error: upsertError } = await supabase
            .from('tasks')
            .upsert(
              tasks.map(t => ({
                id: t.id,
                user_id: session.user.id,
                name: t.name,
                pts: t.pts,
                done: t.done,
                icon: t.icon,
                category: t.category
              }))
            );
        }
      } catch (err) {
        console.error('Error syncing tasks:', err);
      }
    };

    syncTasksToDb();
  }, [tasks, session]);

  // 4. Synchronize Pets to Supabase
  useEffect(() => {
    if (!session || !isDataLoaded.current) return;

    const syncPetsToDb = async () => {
      try {
        await supabase
          .from('user_pets')
          .upsert(
            pets.map(p => ({
              user_id: session.user.id,
              pet_id: p.id,
              level: p.level,
              xp: p.xp,
              unlocked: p.unlocked,
              status: p.status
            }))
          );
      } catch (err) {
        console.error('Error syncing pets:', err);
      }
    };

    syncPetsToDb();
  }, [pets, session]);

  // Utility to add random walk boundaries to waves
  const scaleWalkValue = (current: number) => {
    const walk = (Math.random() - 0.5) * RANDOM_WALK_AMP;
    return Math.max(5, Math.min(100, Math.round(current + walk)));
  };

  // Live wave feedback loop (runs dynamically based on admin eeg_speed setting)
  useEffect(() => {
    if (!isSimulating || !session) return;

    const waveBaselines: Record<FocusState, { alpha: number; beta: number; theta: number }> = {
      'Deep Focus': { alpha: 82, beta: 56, theta: 15 },
      'Focusing': { alpha: 68, beta: 60, theta: 24 },
      'Neutral': { alpha: 45, beta: 48, theta: 42 },
      'Distracted': { alpha: 22, beta: 28, theta: 68 }
    };

    const eegSpeed = parseInt(localStorage.getItem('focusglow_eeg_speed') || '2', 10);
    const intervalMs = eegSpeed * 1000;

    const timer = setInterval(() => {
      const target = waveBaselines[currentState];
      
      // Stiffness determines how fast waves pull towards the baseline (restoring force)
      // noiseAmp determines the random neural fluctuation around baseline
      const stiffness = 0.35; 
      const noiseAmp = 5;    

      const nextAlpha = Math.max(5, Math.min(100, Math.round(
        waves.alpha + (target.alpha - waves.alpha) * stiffness + (Math.random() - 0.5) * noiseAmp
      )));
      const nextBeta = Math.max(5, Math.min(100, Math.round(
        waves.beta + (target.beta - waves.beta) * stiffness + (Math.random() - 0.5) * noiseAmp
      )));
      const nextTheta = Math.max(5, Math.min(100, Math.round(
        waves.theta + (target.theta - waves.theta) * stiffness + (Math.random() - 0.5) * noiseAmp
      )));

      setWaves({ alpha: nextAlpha, beta: nextBeta, theta: nextTheta });

      // Realistic linear formula mapping waves to focus score (0-100 range)
      const formulaScore = nextAlpha * 0.6 + nextBeta * 0.5 - nextTheta * 0.45 + 10;
      const finalScore = Math.max(0, Math.min(100, Math.round(formulaScore)));
      setFocusScore(finalScore);

      // Dynamically adapt state classification based on actual calculated score
      let status: FocusState = 'Neutral';
      if (finalScore > 75) status = 'Deep Focus';
      else if (finalScore > 45) status = 'Focusing';
      else if (finalScore > 28) status = 'Neutral';
      else status = 'Distracted';

      setCurrentState(status);

      // Multiplier event active check
      const isDoubleXp = localStorage.getItem('focusglow_double_xp') === 'true';
      const multiplier = isDoubleXp ? 2 : 1;
      const stepSeconds = intervalMs / 1000;

      if (status === 'Deep Focus') {
        distractedSecsAccRef.current = 0;
        focusSecsAccRef.current += stepSeconds;
        if (focusSecsAccRef.current >= 15) {
          const earned = Math.floor(focusSecsAccRef.current / 15);
          focusSecsAccRef.current %= 15;
          setPoints(pts => pts + (earned * multiplier));
        }
      } else if (status === 'Focusing') {
        distractedSecsAccRef.current = 0;
        focusSecsAccRef.current += stepSeconds;
        if (focusSecsAccRef.current >= 30) {
          const earned = Math.floor(focusSecsAccRef.current / 30);
          focusSecsAccRef.current %= 30;
          setPoints(pts => pts + (earned * multiplier));
        }
      } else if (status === 'Distracted') {
        focusSecsAccRef.current = 0;
        distractedSecsAccRef.current += stepSeconds;
        // Trừ 1 điểm mỗi 10 giây xao nhãng liên tục (không để điểm bị âm)
        if (distractedSecsAccRef.current >= 10) {
          const penalty = Math.floor(distractedSecsAccRef.current / 10);
          distractedSecsAccRef.current %= 10;
          setPoints(pts => Math.max(0, pts - penalty));
        }
      } else {
        // Neutral state: bleed off partial focus seconds
        distractedSecsAccRef.current = 0;
        focusSecsAccRef.current = Math.max(0, focusSecsAccRef.current - stepSeconds);
      }

      setHistory(prev => {
        const nextHist = [...prev, {
          alpha: nextAlpha,
          beta: nextBeta,
          theta: nextTheta,
          timestamp: Date.now()
        }];
        if (nextHist.length > 30) {
          nextHist.shift();
        }
        return nextHist;
      });

    }, intervalMs);

    return () => clearInterval(timer);
  }, [waves, isSimulating, session, currentState]);

  // Continuously ticks local timer every 1 second
  useEffect(() => {
    if (!session) return;
    const clock = setInterval(() => {
      setSessionSeconds(sec => sec + 1);
    }, 1000);
    return () => clearInterval(clock);
  }, [session]);

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleGameComplete = async (result: any, ptsEarned: number) => {
    setPoints(prev => {
      const newPoints = prev + ptsEarned;
      if (session?.user?.id) {
        supabase.from('profiles').update({ points: newPoints }).eq('id', session.user.id).then();
      }
      return newPoints;
    });
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardTab
            focusScore={focusScore}
            setFocusScore={setFocusScore}
            currentState={currentState}
            changeState={setCurrentState}
            waves={waves}
            setWaves={setWaves}
            history={history}
            points={points}
            sessionSeconds={sessionSeconds}
            tasks={tasks}
            setTasks={setTasks}
            pets={pets}
            setPets={setPets}
            setPoints={setPoints}
            setActiveTab={setActiveTab}
            isSimulating={isSimulating}
            setIsSimulating={setIsSimulating}
            isAdhdMode={isAdhdMode}
          />
        );
      case 'tasks':
        return (
          <TasksTab
            tasks={tasks}
            setTasks={setTasks}
            points={points}
            setPoints={setPoints}
            setPets={setPets}
          />
        );
      case 'games':
        return <GamesTab onGameComplete={handleGameComplete} />;
      case 'garden':
        return (
          <div className="bg-white p-6 border-2 border-slate-200">
            <PetGarden
              pets={pets}
              setPets={setPets}
              points={points}
              setPoints={setPoints}
              currentState={currentState}
              isCompact={false}
            />
          </div>
        );
      case 'analytics':
        return <AnalyticsTab userId={session?.user?.id} />;
      case 'settings':
        return <SettingsTab profile={profile} onLogout={handleLogout} />;
      default:
        return null;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Bảng điều khiển (Dashboard)';
      case 'tasks': return 'Nhiệm vụ rèn luyện trong ngày';
      case 'games': return 'Rèn luyện Nhận thức qua Trò chơi';
      case 'garden': return 'Khu vườn Thú cưng Đồng hành';
      case 'analytics': return 'Báo cáo Sức khỏe Thần kinh';
      case 'settings': return 'Cài đặt Chỉ tiêu & Âm thanh';
      default: return 'FocusGlow';
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard },
    { id: 'tasks', label: 'Nhiệm vụ', icon: CheckSquare },
    { id: 'games', label: 'Trò chơi', icon: Gamepad2 },
    { id: 'garden', label: 'Vườn thú', icon: Leaf },
    { id: 'analytics', label: 'Thống kê', icon: BarChart3 },
    { id: 'settings', label: 'Cài đặt', icon: Settings }
  ];

  const getStatusColor = (state: FocusState) => {
    switch (state) {
      case 'Deep Focus': return 'bg-purple-100 text-purple-800 border-2 border-purple-300';
      case 'Focusing': return 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300';
      case 'Neutral': return 'bg-sky-100 text-sky-800 border-2 border-sky-300';
      case 'Distracted': return 'bg-rose-100 text-rose-800 border-2 border-rose-300';
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'US';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 3);
  };

  // Full Screen Loading State
  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-[#F3F7F5] flex flex-col items-center justify-center font-sans select-none">
        <Loader2 className="w-10 h-10 text-teal-600 animate-spin mb-4" />
        <p className="text-sm font-bold text-teal-900">Đang đồng bộ hóa dữ liệu hệ thống...</p>
      </div>
    );
  }

  // Not Logged In State
  if (!session) {
    return <Login onLoginSuccess={() => {}} />;
  }

  // Admin Layout State
  if (profile?.role === 'admin') {
    return <AdminLayout profile={profile} onLogout={handleLogout} />;
  }

  // Maintenance Mode (Blocks standard users if active)
  if (isMaintenance && profile?.role !== 'admin') {
    return (
      <div className="min-h-screen w-screen bg-slate-900 flex flex-col items-center justify-center text-center font-sans select-none px-6">
        <div className="w-16 h-16 bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center mb-6 animate-pulse">
          <ShieldAlert className="w-8 h-8 text-amber-500" />
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">Hệ thống đang bảo trì định kỳ</h1>
        <p className="text-xs text-slate-400 max-w-sm mt-3 leading-relaxed">
          FocusGlow đang tiến hành nâng cấp hệ thống rèn luyện. Vui lòng thử lại sau ít phút.
        </p>

        {maintenanceFeedback && (
          <div className="mt-4 px-4 py-2 bg-slate-800 border-2 border-amber-500/40 text-amber-300 text-xs font-bold animate-fadeIn">
            {maintenanceFeedback}
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button 
            onClick={handleCheckMaintenance}
            disabled={isCheckingMaintenance}
            className="px-5 py-2.5 bg-teal-600 border-2 border-teal-800 hover:bg-teal-700 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCheckingMaintenance ? 'animate-spin' : ''}`} />
            {isCheckingMaintenance ? 'Đang kiểm tra...' : 'Kiểm tra lại'}
          </button>
          <button 
            onClick={handleLogout}
            className="px-5 py-2.5 bg-rose-500/10 border-2 border-rose-500/30 hover:bg-rose-500/20 text-rose-400 font-extrabold text-xs transition-all cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-[#F3F7F5] overflow-hidden font-sans text-slate-700 relative">
      {/* Sidebar for desktop/laptops (hidden on mobile/tablet) */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentState={currentState}
        points={points}
        sessionTimeFormatted={formatTime(sessionSeconds)}
        userRole={profile?.role}
        onLogout={handleLogout}
      />

      {/* Main Content Arena */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Topbar header */}
        <header className="h-16 sm:h-20 bg-white border-b-2 border-slate-200 px-4 sm:px-8 flex items-center justify-between select-none shrink-0 z-10">
          <div className="flex flex-col min-w-0">
            <h1 id="main-content-header-title" className="font-extrabold text-sm sm:text-lg text-slate-900 tracking-tight flex items-center gap-1.5 truncate">
              {getTabTitle()} <span className="text-xs sm:text-sm">✨</span>
            </h1>
            <p className="hidden sm:block text-[11px] text-slate-500 font-bold">Cùng rèn luyện thói quen tập trung hiệu quả mỗi ngày.</p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* ADHD Minimalist Focus Mode Toggle Button */}
            <button
              onClick={() => setIsAdhdMode(!isAdhdMode)}
              className={`hidden sm:flex items-center gap-1.5 text-xs px-3 py-1.5 border-2 font-extrabold transition-all cursor-pointer select-none ${
                isAdhdMode 
                  ? 'bg-purple-900 text-purple-100 border-purple-950 shadow-xs' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
              }`}
              title="Chế độ Tối giản ADHD: Thu gọn chi tiết thừa giúp tập trung cao độ"
            >
              <BrainCircuit className="w-4 h-4 text-amber-400" />
              <span>{isAdhdMode ? 'ADHD Mode: BẬT 🎯' : 'Chế độ ADHD'}</span>
            </button>

            {/* Quick points desktop chip */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-amber-900 bg-amber-50 border-2 border-amber-200 px-3 py-1.5 font-bold">
              <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
              <span>{points} điểm</span>
            </div>

            {/* Mobile State & Points Header Badge */}
            <div className="flex lg:hidden items-center gap-1.5 text-[10px] sm:text-xs">
              <span className={`font-bold px-2.5 py-1 border-2 ${getStatusColor(currentState)}`}>
                {currentState} · {formatTime(sessionSeconds)}
              </span>
              <div className="flex items-center gap-1 text-[10px] sm:text-xs text-amber-900 bg-amber-50 border-2 border-amber-200 px-2 py-1 font-bold">
                <Star className="w-3 h-3 text-amber-600 fill-amber-500" />
                <span>{points}đ</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-teal-700 flex items-center justify-center font-extrabold text-xs sm:text-sm text-white border-2 border-slate-900 shrink-0">
                {getInitials(profile?.full_name)}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-extrabold text-slate-900">{profile?.full_name || 'Người dùng'}</p>
                <span className="text-[10px] text-teal-700 font-bold">
                  {profile?.role === 'admin' ? 'Quản trị viên' : 'Học viên'} · {profile?.adhd_type || 'Thể Inattentive'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Global Announcement Marquee */}
        {(() => {
          const ann = localStorage.getItem('focusglow_global_announcement');
          if (!ann || ann.trim() === '') return null;
          return (
            <div className="bg-amber-500 text-slate-950 py-2 px-6 text-xs font-bold flex items-center justify-between select-none shrink-0 z-20 border-b-2 border-amber-600">
              <div className="flex items-center gap-2 overflow-hidden w-full">
                <span className="bg-slate-950 text-amber-400 px-2 py-0.5 text-[9px] uppercase font-extrabold shrink-0">Thông báo</span>
                <marquee className="font-bold text-slate-950 w-full">{ann}</marquee>
              </div>
            </div>
          );
        })()}

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 md:px-8 md:py-6 bg-transparent pb-28 lg:pb-8">
          {renderActiveTab()}
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <nav id="mobile-bottom-nav" className="lg:hidden fixed bottom-3 left-3 right-3 bg-white border-2 border-slate-300 h-16 z-40 flex justify-around items-center px-1 shadow-md">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-center border-b-4 cursor-pointer ${
                  isActive ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-transparent text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className={`text-[9px] font-extrabold mt-0.5 tracking-tight ${
                  isActive ? 'text-teal-900' : 'text-slate-500'
                }`}>
                  {item.id === 'dashboard' ? 'Trang chủ' : item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </main>
    </div>
  );
}

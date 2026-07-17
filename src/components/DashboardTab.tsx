import React, { useState } from 'react';
import { FocusState, EEGData, Task, Pet } from '../types';
import { 
  CheckCircle2, 
  Lightbulb, 
  Flame, 
  Target, 
  Dribbble, 
  Zap, 
  Brain,
  X,
  Info,
  CalendarDays,
  Play,
  Heart,
  TrendingUp
} from 'lucide-react';
import BrainwaveChart from './BrainwaveChart';
import PetGarden from './PetGarden';
import SimulationControls from './SimulationControls';
import { motion } from 'motion/react';

interface DashboardTabProps {
  userId?: string;
  currentState: FocusState;
  changeState: (newState: FocusState) => void;
  focusScore: number;
  setFocusScore: (score: number) => void;
  waves: { alpha: number; beta: number; theta: number };
  setWaves: (waves: { alpha: number; beta: number; theta: number }) => void;
  history: EEGData[];
  points: number;
  setPoints: React.Dispatch<React.SetStateAction<number>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  pets: Pet[];
  setPets: React.Dispatch<React.SetStateAction<Pet[]>>;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
}

const tips = [
  'Hít thở sâu nhịp 4-7-8 giúp tăng cường tức thì sóng Alpha, khắc phục chứng mất bồn chồn.',
  'Nhắm mắt thư giãn 30 giây giúp bộ não lọc tạp âm và tái dải xao nhãng thần kinh.',
  'Dùng một ly nước mát sẽ kích hoạt trực quan khả năng dẫn truyền nơ-ron tập trung.',
  'Ưu tiên giải quyết từng mục nhỏ, nhận điểm thưởng Dopamine liên tục để duy trì hào hứng.',
  'Đứng dậy vươn vai 2 phút để thúc đẩy máu chứa Oxy lưu hành dồi dào trở lại vỏ não trước.',
];

export default function DashboardTab({
  userId,
  currentState,
  changeState,
  focusScore,
  setFocusScore,
  waves,
  setWaves,
  history,
  points,
  setPoints,
  tasks,
  setTasks,
  pets,
  setPets,
  isSimulating,
  setIsSimulating
}: DashboardTabProps) {
  const [showWelcome, setShowWelcome] = useState(true);
  const [tipIdx, setTipIdx] = useState(0);
  const [yesterdayAvg, setYesterdayAvg] = useState<number | null>(null);

  React.useEffect(() => {
    const localStorageKey = userId ? `focusglow_sessions_${userId}` : 'focusglow_sessions_default';
    const stored = localStorage.getItem(localStorageKey);
    if (stored) {
      try {
        const sessions = JSON.parse(stored);
        const yesterdaySessions = sessions.filter((s: any) => s.timestamp.includes('Hôm qua'));
        if (yesterdaySessions.length > 0) {
          const avg = Math.round(yesterdaySessions.reduce((acc: number, s: any) => acc + s.score, 0) / yesterdaySessions.length);
          setYesterdayAvg(avg);
        } else {
          setYesterdayAvg(null);
        }
      } catch (err) {
        setYesterdayAvg(null);
      }
    } else {
      setYesterdayAvg(null);
    }
  }, [userId]);

  const cycleTip = () => {
    setTipIdx((prev) => (prev + 1) % tips.length);
  };

  const getRingColor = (state: FocusState) => {
    switch (state) {
      case 'Deep Focus': return '#7F77DD'; // calming lavender
      case 'Focusing': return '#1D9E75'; // soft emerald
      case 'Neutral': return '#378ADD'; // sky blue
      case 'Distracted': return '#E24B4A'; // coral rose
    }
  };

  const getPillStyle = (state: FocusState) => {
    switch (state) {
      case 'Deep Focus': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Focusing': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Neutral': return 'bg-sky-100 text-sky-850 border-sky-200';
      case 'Distracted': return 'bg-rose-100 text-rose-800 border-rose-250';
    }
  };

  // Quick toggle task
  const toggleQuickTask = (taskId: number) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId && !t.done) {
        // give points
        setPoints(pts => pts + t.pts);
        
        // Feed positive XP into the first pet for reward effect
        setPets(pList => pList.map((pt, i) => {
          if (i === 0 && !pt.locked) {
            const nextXp = pt.xp + Math.round(t.pts / 2);
            return {
              ...pt,
              xp: nextXp >= 100 ? nextXp - 100 : nextXp,
              level: nextXp >= 100 ? pt.level + 1 : pt.level
            };
          }
          return pt;
        }));

        return { ...t, done: true };
      }
      return t;
    }));
  };

  const completedCount = tasks.filter(t => t.done).length;

  // Custom SVG ring properties
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (focusScore / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* 1. Welcome Onboarding Banner */}
      {showWelcome && (
        <motion.div 
          className="bg-emerald-50 border border-emerald-200/60 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, overflow: 'hidden', margin: 0 }}
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[#085041] font-bold text-sm leading-tight col-span-12">
                Tuyệt vời, phiên luyện tập hôm nay bắt đầu!
              </p>
              <p className="text-[#1D9E75] text-xs mt-1 sm:mt-0.5 leading-relaxed">
                Dữ liệu điện não đồ (EEG Live) được đồng bộ hóa tức thời mỗi 2 giây. Bạn đang nuôi dưỡng thói quen tốt.
              </p>
            </div>
          </div>
          <button 
            onClick={() => setShowWelcome(false)}
            className="text-[#1D9E75] hover:text-[#085041] hover:bg-emerald-100/50 p-1.5 rounded-full transition-all shrink-0 self-end sm:self-auto"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* 2. Top Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Core focus score */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 hover:shadow-xs transition-shadow">
          <p className="text-2xl font-bold font-mono text-slate-800 tracking-tight">{focusScore}</p>
          <p className="text-xs text-slate-400 font-medium mt-1">Chỉ số tập trung</p>
          {yesterdayAvg !== null ? (
            (() => {
              const diff = focusScore - yesterdayAvg;
              const isUp = diff >= 0;
              return (
                <span className={`inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full font-bold mt-2 ${
                  isUp ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'
                }`}>
                  <TrendingUp className={`w-3 h-3 ${!isUp ? 'rotate-180 text-rose-500' : ''}`} />
                  {isUp ? `+${diff}` : `${diff}`} so với hôm qua
                </span>
              );
            })()
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-50 px-2.5 py-0.5 rounded-full font-bold mt-2">
              <Target className="w-3 h-3" /> Phiên khởi tạo hôm nay
            </span>
          )}
        </div>

        {/* Real-time sound / meditation status */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 hover:shadow-xs transition-shadow">
          <p id="top-duration-timer" className="text-2xl font-bold font-mono text-slate-800 tracking-tight">Active</p>
          <p className="text-xs text-slate-400 font-medium mt-1">Nhịp sinh học</p>
          <span className="inline-flex items-center gap-1 text-[10px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full font-bold mt-2">
            <Heart className="w-3 h-3 fill-indigo-400/50" /> Trực tuyến 24/7
          </span>
        </div>

        {/* Task ratio */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 hover:shadow-xs transition-shadow">
          <p className="text-2xl font-bold font-mono text-slate-800 tracking-tight">{completedCount}/{tasks.length}</p>
          <p className="text-xs text-slate-400 font-medium mt-1">Nhiệm vụ vượt qua</p>
          <div className="h-1.5 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-[#1D9E75] h-full rounded-full transition-all duration-500"
              style={{ width: `${(completedCount / tasks.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Accumulative focus point */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 hover:shadow-xs transition-shadow">
          <p className="text-2xl font-bold font-mono text-amber-700 tracking-tight">{points} đ</p>
          <p className="text-xs text-slate-400 font-medium mt-1">Focus Points thu hoạch</p>
          <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-bold mt-2">
            ✨ Đổi hạt giống vườn thú!
          </span>
        </div>
      </div>

      {/* 3. EEG Indicators and Historical Lines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Side: Real-time Concentrated Indicator */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              Bản ghi điện não tập trung
            </span>
            <div className="flex gap-6 items-center my-4">
              <div className="relative shrink-0">
                <svg className="transform -rotate-90 select-none overflow-visible" width="84" height="84" viewBox="0 0 84 84">
                  {/* Background track */}
                  <circle cx="42" cy="42" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="8" />
                  {/* Calmed colorized indicator */}
                  <motion.circle 
                    cx="42" 
                    cy="42" 
                    r={radius} 
                    fill="none" 
                    stroke={getRingColor(currentState)}
                    strokeWidth="8" 
                    strokeLinecap="round" 
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.8 }}
                  />
                </svg>
                {/* Numeric center overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-bold text-slate-800 tracking-tight font-mono">{focusScore}</span>
                  <span className="text-[8px] text-slate-400 uppercase font-sans font-medium">/100</span>
                </div>
              </div>

              {/* Advanced spectrum indicators */}
              <div className="flex-1 space-y-2">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${getPillStyle(currentState)}`}>
                  <Brain className="w-3.5 h-3.5" />
                  {currentState}
                </div>

                {/* Alpha Bar */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Alpha (Hồi tĩnh)</span>
                    <span className="font-mono">{waves.alpha}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="bg-[#378ADD] h-full rounded-full transition-all duration-1000" style={{ width: `${waves.alpha}%` }} />
                  </div>
                </div>

                {/* Beta Bar */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Beta (Tương tác)</span>
                    <span className="font-mono">{waves.beta}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="bg-[#1D9E75] h-full rounded-full transition-all duration-1000" style={{ width: `${waves.beta}%` }} />
                  </div>
                </div>

                {/* Theta Bar */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                    <span>Theta (Mơ màng)</span>
                    <span className="font-mono">{waves.theta}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="bg-[#BA7517] h-full rounded-full transition-all duration-1000" style={{ width: `${waves.theta}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Action Tips */}
          <div className="bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white rounded-[24px] p-5 flex items-start gap-4 relative overflow-hidden mt-4 shadow-md">
            <div className="text-3xl opacity-90 relative z-10 select-none">💡</div>
            <div className="space-y-1.5 select-none relative z-10 flex-1">
              <p className="text-[10px] uppercase font-bold text-indigo-200 tracking-wider">MẸO QUẢN TRỊ ADHD & TẬP TRUNG</p>
              <p className="text-xs text-indigo-50 font-medium leading-relaxed">
                {tips[tipIdx]}
              </p>
              <button
                id="next-tip-btn"
                onClick={cycleTip}
                className="text-[10px] text-white hover:text-indigo-200 font-bold tracking-tight bg-white/15 hover:bg-white/25 px-3 py-1 rounded-full transition-all flex items-center gap-1"
              >
                Gợi ý tiếp theo →
              </button>
            </div>
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          </div>
        </div>

        {/* Right Side: Brainwave Signal Charts */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                Băng tần EEG Sóng não liên tục
              </span>
              <span className="text-[10px] bg-slate-50 text-slate-400 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                Live (2s)
              </span>
            </div>
            {/* Historical Wave graphic line plotted inside reusable Component */}
            <div className="h-44 mt-3 flex items-center justify-center">
              <BrainwaveChart history={history} />
            </div>
          </div>

          {/* Legend indicator */}
          <div className="flex justify-start gap-4 text-xs font-semibold text-slate-400 pt-2 border-t border-slate-50">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#378ADD]" /> Alpha
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1D9E75]" /> Beta
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#BA7517]" /> Theta
            </div>
          </div>
        </div>
      </div>

      {/* 4. Quick Actions Double Column: Tasks + Small Garden */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Quick Tasks Panel */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-indigo-500" /> Nhiệm vụ rèn luyện hôm nay
            </h3>
            <span className="text-xs text-slate-400 font-medium font-mono">
              Xong {completedCount}/{tasks.length}
            </span>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto">
            {tasks.slice(0, 4).map((task) => (
              <div
                key={task.id}
                role="button"
                tabIndex={0}
                onClick={() => toggleQuickTask(task.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleQuickTask(task.id);
                  }
                }}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all select-none cursor-pointer ${
                  task.done 
                    ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800' 
                    : 'bg-slate-50 border-slate-50 hover:bg-slate-100/40 hover:border-slate-100 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    task.done 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-300'
                  }`}>
                    {task.done && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
                  </div>
                  <span className="text-lg filter drop-shadow-sm select-none shrink-0">{task.icon}</span>
                  <span className={`text-xs font-semibold ${task.done ? 'line-through text-emerald-600/70' : ''}`}>
                    {task.name}
                  </span>
                </div>
                <div>
                  {task.done ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/60 px-2.5 py-1 rounded-full">
                      Đã hoàn thành
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                      +{task.pts} điểm
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compact Companion Garden Preview */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <Dribbble className="w-4 h-4 text-emerald-500 animate-bounce" /> Vườn thú cưng Đồng hành
            </h3>
            <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
              Thực dưỡng XP
            </span>
          </div>

          <PetGarden 
            pets={pets} 
            setPets={setPets} 
            points={points} 
            setPoints={setPoints} 
            currentState={currentState} 
            isCompact={true} 
          />
        </div>
      </div>

      {/* 5. Active Simulation Control Center */}
      <SimulationControls
        currentState={currentState}
        changeState={changeState}
        focusScore={focusScore}
        setFocusScore={setFocusScore}
        isSimulating={isSimulating}
        setIsSimulating={setIsSimulating}
        eegWaves={waves}
        setEegWaves={setWaves}
      />
    </div>
  );
}

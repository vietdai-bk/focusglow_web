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
  changeState?: (newState: FocusState) => void;
  focusScore: number;
  setFocusScore?: (score: number) => void;
  waves?: { alpha: number; beta: number; theta: number };
  setWaves?: (waves: { alpha: number; beta: number; theta: number }) => void;
  history: EEGData[];
  points: number;
  setPoints: React.Dispatch<React.SetStateAction<number>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  pets: Pet[];
  setPets: React.Dispatch<React.SetStateAction<Pet[]>>;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  sessionSeconds?: number;
  setActiveTab?: (tab: string) => void;
  isAdhdMode?: boolean;
}

const tips = [
  'Hít thở sâu nhịp 4-7-8 giúp tăng cường tức thì sóng Alpha, khắc phục chứng bồn chồn.',
  'Nhắm mắt thư giãn 30 giây giúp bộ não lọc tạp âm và giảm xao nhãng thần kinh.',
  'Dùng một ly nước mát sẽ kích hoạt khả năng dẫn truyền nơ-ron tập trung.',
  'Ưu tiên giải quyết từng mục nhỏ, nhận điểm thưởng Dopamine liên tục để duy trì hào hứng.',
  'Đứng dậy vươn vai 2 phút để thúc đẩy máu chứa Oxy lưu hành dồi dào trở lại vỏ não.',
];

export default function DashboardTab({
  userId,
  currentState,
  changeState,
  focusScore,
  setFocusScore,
  waves = { alpha: 68, beta: 55, theta: 28 },
  setWaves,
  history,
  points,
  setPoints,
  tasks,
  setTasks,
  pets,
  setPets,
  isSimulating,
  setIsSimulating,
  sessionSeconds = 0,
  setActiveTab,
  isAdhdMode = false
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
    <div className="space-y-6 select-none">
      {/* 1. Welcome Onboarding Banner */}
      {isAdhdMode ? (
        <motion.div 
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-purple-950 border-2 border-purple-800 text-white p-4.5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-purple-900 border border-purple-600 flex items-center justify-center font-extrabold text-amber-400 shrink-0">
              🎯
            </div>
            <div>
              <p className="font-extrabold text-xs text-purple-100">
                Chế độ Tối giản ADHD (Focus Assist) đang BẬT
              </p>
              <p className="text-[11px] text-purple-300 font-bold mt-0.5">
                Giao diện đã thu gọn chi tiết thừa. Hãy nhắm mục tiêu và hoàn thành từng nhiệm vụ một!
              </p>
            </div>
          </div>
        </motion.div>
      ) : showWelcome && (
        <motion.div 
          className="bg-emerald-50 border-2 border-emerald-300 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, overflow: 'hidden', margin: 0 }}
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 bg-emerald-200 flex items-center justify-center text-emerald-900 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-emerald-950 font-extrabold text-sm leading-tight">
                Phiên rèn luyện hôm nay đã sẵn sàng!
              </p>
              <p className="text-emerald-800 text-xs mt-1 font-bold">
                Tín hiệu điện não đồ được cập nhật liên tục. Hãy giữ tâm trí tĩnh lặng và thực hiện các bài tập.
              </p>
            </div>
          </div>
          <button 
            onClick={() => setShowWelcome(false)}
            className="text-emerald-800 hover:text-emerald-950 hover:bg-emerald-200/50 p-1.5 transition-all shrink-0 self-end sm:self-auto cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* 2. Top Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Core focus score */}
        <div className="bg-white p-5 border-2 border-slate-200 hover:border-teal-500 transition-colors">
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{focusScore}</p>
          <p className="text-xs text-slate-500 font-bold mt-1">Chỉ Số Tập Trung</p>
          {yesterdayAvg !== null ? (
            (() => {
              const diff = focusScore - yesterdayAvg;
              const isUp = diff >= 0;
              return (
                <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 font-extrabold border mt-2 ${
                  isUp ? 'text-emerald-800 bg-emerald-50 border-emerald-300' : 'text-rose-800 bg-rose-50 border-rose-300'
                }`}>
                  <TrendingUp className={`w-3 h-3 ${!isUp ? 'rotate-180 text-rose-600' : ''}`} />
                  {isUp ? `+${diff}` : `${diff}`} so với hôm qua
                </span>
              );
            })()
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-700 bg-slate-100 border border-slate-300 px-2 py-0.5 font-bold mt-2">
              <Target className="w-3 h-3" /> Phiên mới hôm nay
            </span>
          )}
        </div>

        {/* Real-time sound / meditation status */}
        <div className="bg-white p-5 border-2 border-slate-200 hover:border-teal-500 transition-colors">
          <p id="top-duration-timer" className="text-3xl font-extrabold text-emerald-700 tracking-tight">Ổn Định</p>
          <p className="text-xs text-slate-500 font-bold mt-1">Nhịp Thần Kinh</p>
          <span className="inline-flex items-center gap-1 text-[10px] text-indigo-900 bg-indigo-50 border border-indigo-200 px-2 py-0.5 font-bold mt-2">
            <Heart className="w-3 h-3 text-indigo-600 fill-indigo-400" /> Trạng thái bình ổn
          </span>
        </div>

        {/* Task ratio */}
        <div className="bg-white p-5 border-2 border-slate-200 hover:border-teal-500 transition-colors">
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{completedCount}/{tasks.length}</p>
          <p className="text-xs text-slate-500 font-bold mt-1">Nhiệm Vụ Vượt Qua</p>
          <div className="h-2 w-full bg-slate-100 border border-slate-300 mt-3 overflow-hidden">
            <div 
              className="bg-teal-600 h-full transition-all duration-500"
              style={{ width: `${(completedCount / (tasks.length || 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Accumulative focus point */}
        <div className="bg-white p-5 border-2 border-slate-200 hover:border-teal-500 transition-colors">
          <p className="text-3xl font-extrabold text-amber-800 tracking-tight">{points} đ</p>
          <p className="text-xs text-slate-500 font-bold mt-1">Điểm Thưởng Tích Lũy</p>
          <span className="inline-flex items-center gap-1 text-[10px] text-amber-900 bg-amber-50 border border-amber-300 px-2 py-0.5 font-bold mt-2">
            ✨ Đổi thú cưng ngay!
          </span>
        </div>
      </div>

      {/* 3. EEG Indicators and Historical Lines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Side: Real-time Concentrated Indicator */}
        <div className="bg-white p-6 border-2 border-slate-200 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-extrabold text-slate-600 tracking-wider uppercase border-b-2 border-slate-100 pb-1 block">
              Chỉ Số Sóng Não Thời Gian Thực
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
                    strokeLinecap="square" 
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.8 }}
                  />
                </svg>
                {/* Numeric center overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-extrabold text-slate-900 tracking-tight">{focusScore}</span>
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase">/100</span>
                </div>
              </div>

              {/* Advanced spectrum indicators */}
              <div className="flex-1 space-y-2">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 border text-xs font-bold ${getPillStyle(currentState)}`}>
                  <Brain className="w-3.5 h-3.5" />
                  {currentState}
                </div>

                {/* Alpha Bar */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px] text-slate-700 font-bold">
                    <span>Alpha (Thư giãn)</span>
                    <span className="font-extrabold">{waves?.alpha ?? 68}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 border border-slate-200 overflow-hidden">
                    <div className="bg-[#378ADD] h-full transition-all duration-1000" style={{ width: `${waves?.alpha ?? 68}%` }} />
                  </div>
                </div>

                {/* Beta Bar */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px] text-slate-700 font-bold">
                    <span>Beta (Tập trung)</span>
                    <span className="font-extrabold">{waves?.beta ?? 55}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 border border-slate-200 overflow-hidden">
                    <div className="bg-[#1D9E75] h-full transition-all duration-1000" style={{ width: `${waves?.beta ?? 55}%` }} />
                  </div>
                </div>

                {/* Theta Bar */}
                <div className="space-y-0.5">
                  <div className="flex justify-between text-[11px] text-slate-700 font-bold">
                    <span>Theta (Mơ màng)</span>
                    <span className="font-extrabold">{waves?.theta ?? 28}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 border border-slate-200 overflow-hidden">
                    <div className="bg-[#BA7517] h-full transition-all duration-1000" style={{ width: `${waves?.theta ?? 28}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Action Tips */}
          <div className="bg-indigo-900 border-2 border-indigo-950 text-white p-5 flex items-start gap-4 relative overflow-hidden mt-4">
            <div className="text-3xl opacity-90 relative z-10 select-none">💡</div>
            <div className="space-y-1.5 select-none relative z-10 flex-1">
              <p className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider">LỜI KHUYÊN RÈN LUYỆN TẬP TRUNG</p>
              <p className="text-xs text-white font-bold leading-relaxed">
                {tips[tipIdx]}
              </p>
              <button
                id="next-tip-btn"
                onClick={cycleTip}
                className="text-[10px] text-indigo-950 hover:bg-white bg-indigo-100 font-extrabold tracking-tight px-3 py-1 border border-indigo-200 transition-all flex items-center gap-1 cursor-pointer"
              >
                Gợi ý tiếp theo →
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Brainwave Signal Charts */}
        <div className="bg-white p-6 border-2 border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[11px] font-extrabold text-slate-600 tracking-wider uppercase border-b-2 border-slate-100 pb-1">
                Biểu Đồ Sóng Não Theo Thời Gian
              </span>
              <span className="text-[10px] bg-slate-100 border border-slate-300 text-slate-700 px-2 py-0.5 font-bold uppercase tracking-wider">
                Trực tiếp
              </span>
            </div>
            {/* Historical Wave graphic line plotted inside reusable Component */}
            <div className="h-44 mt-3 flex items-center justify-center">
              <BrainwaveChart history={history} />
            </div>
          </div>

          {/* Legend indicator */}
          <div className="flex justify-start gap-4 text-xs font-extrabold text-slate-600 pt-2 border-t-2 border-slate-100">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#378ADD]" /> Alpha (Thư giãn)
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#1D9E75]" /> Beta (Tập trung)
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#BA7517]" /> Theta (Mơ màng)
            </div>
          </div>
        </div>
      </div>

      {/* 4. Quick Actions Double Column: Tasks + Small Garden */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Quick Tasks Panel */}
        <div className="bg-white p-6 border-2 border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-indigo-600" /> Nhiệm vụ rèn luyện hôm nay
            </h3>
            <span className="text-xs text-slate-600 font-extrabold">
              Đã xong {completedCount}/{tasks.length}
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
                className={`flex items-center justify-between p-3.5 border-2 transition-all select-none cursor-pointer ${
                  task.done 
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950' 
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 border-2 flex items-center justify-center shrink-0 transition-colors ${
                    task.done 
                      ? 'bg-emerald-600 border-emerald-600 text-white' 
                      : 'border-slate-400 bg-white'
                  }`}>
                    {task.done && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
                  </div>
                  <span className="text-lg select-none shrink-0">{task.icon}</span>
                  <span className={`text-xs font-bold ${task.done ? 'line-through text-emerald-700/70' : ''}`}>
                    {task.name}
                  </span>
                </div>
                <div>
                  {task.done ? (
                    <span className="text-[10px] font-extrabold text-emerald-900 bg-emerald-200 border border-emerald-400 px-2.5 py-1">
                      Hoàn thành
                    </span>
                  ) : (
                    <span className="text-[10px] font-extrabold text-indigo-900 bg-indigo-100 border border-indigo-300 px-2.5 py-1">
                      +{task.pts} điểm
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compact Companion Garden Preview */}
        <div className="bg-white p-6 border-2 border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <Dribbble className="w-4 h-4 text-emerald-600" /> Vườn Thú Cưng Đồng Hành
            </h3>
            <span className="text-xs text-emerald-900 font-extrabold bg-emerald-100 border border-emerald-300 px-2 py-0.5">
              Khu Vườn Thiền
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

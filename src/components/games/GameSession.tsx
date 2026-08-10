import React, { useState, useEffect } from 'react';
import { GameRegistryEntry } from './gameRegistry';
import { GameResult, saveGameResult } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  Trophy, 
  Clock, 
  Target, 
  Zap, 
  CheckCircle2, 
  Sparkles,
  ShieldAlert,
  Star
} from 'lucide-react';

interface GameSessionProps {
  game: GameRegistryEntry;
  onBack: () => void;
  onGameComplete?: (result: GameResult, pointsEarned: number) => void;
}

export default function GameSession({ game, onBack, onGameComplete }: GameSessionProps) {
  const [phase, setPhase] = useState<'instructions' | 'playing' | 'result'>('instructions');
  const [isPaused, setIsPaused] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [lastResult, setLastResult] = useState<{
    score: number;
    accuracy?: number;
    reactionTime?: number;
    mistakes?: number;
    duration: number;
    pointsEarned: number;
  } | null>(null);

  // Session timer
  useEffect(() => {
    let timer: any = null;
    if (phase === 'playing' && !isPaused) {
      timer = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [phase, isPaused]);

  const handleStartGame = () => {
    setSessionTime(0);
    setIsPaused(false);
    setPhase('playing');
  };

  const handleCompleteGame = (stats: {
    score: number;
    accuracy?: number;
    reactionTime?: number;
    mistakes?: number;
    duration: number;
  }) => {
    // Calculate awarded Dopamine points for parent application (e.g., 20% of game score + bonus)
    const pointsEarned = Math.max(15, Math.round(stats.score * 0.15));

    const resultObj: GameResult = {
      gameId: game.id,
      score: stats.score,
      accuracy: stats.accuracy,
      reactionTime: stats.reactionTime,
      mistakes: stats.mistakes,
      duration: stats.duration || sessionTime,
      difficulty: game.difficulty,
      completed: true,
      timestamp: new Date().toISOString(),
      pointsEarned,
    };

    // Save to local storage persistence
    saveGameResult(resultObj);

    // Trigger parent app callback to award XP/points
    if (onGameComplete) {
      onGameComplete(resultObj, pointsEarned);
    }

    setLastResult({
      score: stats.score,
      accuracy: stats.accuracy,
      reactionTime: stats.reactionTime,
      mistakes: stats.mistakes,
      duration: stats.duration || sessionTime,
      pointsEarned,
    });
    setPhase('result');
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const GameComp = game.component;

  return (
    <div className="w-full min-h-[500px] flex flex-col bg-white border-2 border-slate-300 shadow-md overflow-hidden select-none">
      {/* Session Topbar Header */}
      <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0 border-b-2 border-slate-950">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-extrabold text-slate-200 hover:text-white transition-colors cursor-pointer bg-slate-800 hover:bg-slate-700 px-3 py-2 border border-slate-700"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại Thư viện
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xl">{game.icon}</span>
          <span className="font-extrabold text-sm sm:text-base text-white tracking-tight">{game.title}</span>
        </div>

        {phase === 'playing' ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-teal-300 bg-slate-800 border border-slate-700 px-3 py-1.5 font-extrabold">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              <span>{formatSeconds(sessionTime)}</span>
            </div>
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="p-2 text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-all cursor-pointer"
              title={isPaused ? 'Tiếp tục' : 'Tạm dừng'}
            >
              {isPaused ? <Play className="w-4 h-4 text-emerald-400" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        ) : (
          <div className={`text-[11px] font-extrabold px-2.5 py-1 border ${game.badgeColor}`}>
            {game.category}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6 flex flex-col items-center justify-center bg-slate-50 relative">
        <AnimatePresence mode="wait">
          {/* Phase 1: Instructions */}
          {phase === 'instructions' && (
            <motion.div
              key="instructions"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-md w-full bg-white border-2 border-slate-300 p-6 sm:p-8 flex flex-col items-center text-center select-none"
            >
              <div className={`w-20 h-20 bg-gradient-to-br ${game.bgGradient} flex items-center justify-center text-4xl mb-4 text-white border-2 border-slate-300`}>
                {game.icon}
              </div>

              <h2 className="text-2xl font-extrabold text-slate-900 mb-2">{game.title}</h2>
              <p className="text-xs text-slate-600 font-bold mb-6 leading-relaxed">{game.description}</p>

              <div className="grid grid-cols-3 gap-3 w-full bg-slate-50 p-4 border-2 border-slate-200 mb-6 text-xs font-bold">
                <div>
                  <span className="text-slate-500 block">Độ khó</span>
                  <span className="font-extrabold text-slate-900">{game.difficulty}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Thời gian</span>
                  <span className="font-extrabold text-slate-900">~{game.estimatedTime} phút</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Thể loại</span>
                  <span className="font-extrabold text-teal-800">{game.category}</span>
                </div>
              </div>

              <button
                onClick={handleStartGame}
                className="w-full py-4 bg-teal-700 hover:bg-teal-800 text-white font-extrabold border-2 border-teal-900 text-base flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Play className="w-5 h-5 fill-white" /> Bắt Đầu Chơi Ngay
              </button>
            </motion.div>
          )}

          {/* Phase 2: Gameplay */}
          {phase === 'playing' && (
            <motion.div
              key="gameplay"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full flex-1 flex flex-col items-center justify-center relative"
            >
              {isPaused && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex flex-col items-center justify-center text-white">
                  <Pause className="w-12 h-12 text-teal-400 mb-3" />
                  <h3 className="text-2xl font-extrabold mb-4">Trò chơi đang tạm dừng</h3>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-extrabold border-2 border-teal-800 cursor-pointer transition-all flex items-center gap-2 text-sm"
                  >
                    <Play className="w-4 h-4 fill-white" /> Tiếp tục chơi
                  </button>
                </div>
              )}

              <GameComp onComplete={handleCompleteGame} isPaused={isPaused} />
            </motion.div>
          )}

          {/* Phase 3: Result Screen */}
          {phase === 'result' && lastResult && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-md w-full bg-white border-2 border-slate-300 p-6 sm:p-8 flex flex-col items-center text-center select-none"
            >
              <div className="w-16 h-16 bg-amber-100 border-2 border-amber-400 flex items-center justify-center text-3xl mb-3">
                🎉
              </div>

              <h2 className="text-2xl font-black text-slate-900 mb-1">Xuất sắc hoàn thành!</h2>
              <p className="text-xs text-slate-600 font-bold mb-6">Bạn đã làm rất tốt phiên rèn luyện nhận thức này.</p>

              {/* Main Score & XP Banner */}
              <div className="w-full bg-teal-900 border-2 border-teal-950 p-6 text-white mb-6 relative overflow-hidden">
                <Sparkles className="w-24 h-24 text-white/10 absolute -top-4 -right-4 pointer-events-none" />
                <span className="text-xs font-extrabold text-teal-200 uppercase tracking-widest block mb-1">
                  ĐIỂM TRÒ CHƠI
                </span>
                <p className="text-4xl font-black tracking-tight mb-2 text-amber-300">{lastResult.score}</p>

                <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 text-xs font-extrabold border border-white/30">
                  <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                  <span>+{lastResult.pointsEarned} Điểm Thưởng</span>
                </div>
              </div>

              {/* Performance Metrics breakdown */}
              <div className="grid grid-cols-3 gap-3 w-full mb-6 font-bold">
                <div className="bg-slate-50 border-2 border-slate-200 p-3 text-center">
                  <Target className="w-4 h-4 text-teal-700 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-500 block font-bold">Độ chính xác</span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {lastResult.accuracy !== undefined ? `${lastResult.accuracy}%` : '100%'}
                  </span>
                </div>

                <div className="bg-slate-50 border-2 border-slate-200 p-3 text-center">
                  <Clock className="w-4 h-4 text-blue-700 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-500 block font-bold">Thời gian</span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {formatSeconds(lastResult.duration)}
                  </span>
                </div>

                <div className="bg-slate-50 border-2 border-slate-200 p-3 text-center">
                  <Zap className="w-4 h-4 text-amber-700 mx-auto mb-1" />
                  <span className="text-[10px] text-slate-500 block font-bold">
                    {lastResult.reactionTime ? 'Phản xạ' : 'Số lỗi'}
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {lastResult.reactionTime 
                      ? `${lastResult.reactionTime} ms` 
                      : (lastResult.mistakes ?? 0)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 w-full">
                <button
                  onClick={handleStartGame}
                  className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-900 font-extrabold border-2 border-slate-300 text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Chơi lại
                </button>
                <button
                  onClick={onBack}
                  className="flex-1 py-3.5 bg-teal-700 hover:bg-teal-800 text-white font-extrabold border-2 border-teal-900 text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  Về thư viện Game
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';
import { Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function ReactionTest({ onComplete, isPaused }: GameComponentProps) {
  const TOTAL_ROUNDS = 5;
  const [round, setRound] = useState(1);
  const [state, setState] = useState<'waiting' | 'ready' | 'too_early' | 'clicked'>('waiting');
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [falseStarts, setFalseStarts] = useState(0);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [startTime] = useState(Date.now());
  const greenTimeRef = useRef<number>(0);
  const timerRef = useRef<any>(null);

  const startRound = (rNum: number) => {
    setState('waiting');
    setLastMs(null);

    // Random delay between 2000ms and 4500ms
    const randomDelay = 2000 + Math.random() * 2500;
    timerRef.current = setTimeout(() => {
      setState('ready');
      greenTimeRef.current = Date.now();
    }, randomDelay);
  };

  useEffect(() => {
    startRound(1);
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleClick = () => {
    if (isPaused) return;

    if (state === 'waiting') {
      // Too early!
      clearTimeout(timerRef.current);
      setFalseStarts(prev => prev + 1);
      setState('too_early');
    } else if (state === 'ready') {
      // Valid reaction!
      const reactMs = Date.now() - greenTimeRef.current;
      setLastMs(reactMs);
      const updatedTimes = [...reactionTimes, reactMs];
      setReactionTimes(updatedTimes);
      setState('clicked');

      if (round >= TOTAL_ROUNDS) {
        // Finished all 5 rounds
        setTimeout(() => {
          const duration = Math.max(1, Math.round((Date.now() - startTime) / 1000));
          const avgReaction = Math.round(updatedTimes.reduce((a, b) => a + b, 0) / updatedTimes.length);
          const bestReaction = Math.min(...updatedTimes);
          const accuracy = Math.max(0, Math.round((TOTAL_ROUNDS / (TOTAL_ROUNDS + falseStarts)) * 100));
          const score = Math.max(100, Math.round(1500 - avgReaction * 2.5 - falseStarts * 150));

          onComplete({
            score,
            accuracy,
            reactionTime: bestReaction,
            mistakes: falseStarts,
            duration
          });
        }, 1000);
      } else {
        timerRef.current = setTimeout(() => {
          setRound(r => {
            const nextR = r + 1;
            startRound(nextR);
            return nextR;
          });
        }, 1200);
      }
    } else if (state === 'clicked' || state === 'too_early') {
      clearTimeout(timerRef.current);
      if (round < TOTAL_ROUNDS) {
        const nextR = round + 1;
        setRound(nextR);
        startRound(nextR);
      }
    }
  };

  const handleNextRound = () => {
    if (round < TOTAL_ROUNDS) {
      const nextR = round + 1;
      setRound(nextR);
      startRound(nextR);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs text-slate-600 font-bold">Lượt kiểm tra</span>
          <p className="text-base font-black text-slate-900">{round} / {TOTAL_ROUNDS}</p>
        </div>
        <div className="text-xs text-slate-600 font-bold">
          Phạm quy: <span className="font-black text-rose-600">{falseStarts}</span>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold">Tốt nhất</span>
          <p className="text-base font-black text-teal-700">
            {reactionTimes.length > 0 ? `${Math.min(...reactionTimes)} ms` : '--'}
          </p>
        </div>
      </div>

      <div
        onClick={handleClick}
        className={`w-full h-64 sm:h-72 border-4 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 relative overflow-hidden select-none p-6 text-center ${
          state === 'waiting'
            ? 'bg-rose-600 border-rose-950 text-white'
            : state === 'ready'
            ? 'bg-emerald-600 border-emerald-950 text-white animate-pulse'
            : state === 'too_early'
            ? 'bg-amber-600 border-amber-950 text-white'
            : 'bg-teal-700 border-teal-950 text-white'
        }`}
      >
        {state === 'waiting' && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-2">
            <span className="w-8 h-8 border-4 border-white/40 border-t-white animate-spin" />
            <h3 className="text-2xl sm:text-3xl font-black">CHỜ MÀU XANH...</h3>
            <p className="text-xs font-bold text-rose-100">Đừng bấm vội khi màn hình vẫn màu đỏ!</p>
          </motion.div>
        )}

        {state === 'ready' && (
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1.1 }} className="flex flex-col items-center gap-2">
            <Zap className="w-16 h-16 fill-white text-emerald-200" />
            <h3 className="text-4xl sm:text-5xl font-black tracking-tight">BẤM NGAY!</h3>
          </motion.div>
        )}

        {state === 'too_early' && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-2">
            <AlertTriangle className="w-12 h-12 stroke-[2.5]" />
            <h3 className="text-2xl font-black">QUÁ SỚM! PHẠM QUY</h3>
            <p className="text-xs text-amber-100 mb-4 font-bold">Bạn đã bấm trước khi màn hình chuyển sang màu xanh.</p>
            <button
              onClick={(e) => { e.stopPropagation(); handleNextRound(); }}
              className="px-6 py-2 bg-white text-amber-950 font-extrabold border-2 border-amber-950 text-sm cursor-pointer hover:bg-amber-50 transition-all"
            >
              Thử lại lượt này
            </button>
          </motion.div>
        )}

        {state === 'clicked' && (
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-2">
            <CheckCircle2 className="w-12 h-12 text-teal-200" />
            <h3 className="text-4xl font-black">{lastMs} ms</h3>
            <p className="text-xs text-teal-100 mb-4 font-bold">Tốc độ phản xạ thần kinh tuyệt vời!</p>
            {round < TOTAL_ROUNDS && (
              <button
                onClick={(e) => { e.stopPropagation(); handleNextRound(); }}
                className="px-6 py-2 bg-white text-teal-950 font-extrabold border-2 border-teal-950 text-sm cursor-pointer hover:bg-teal-50 transition-all"
              >
                Tiếp tục lượt {round + 1} →
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

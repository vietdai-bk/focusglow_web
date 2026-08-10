import React, { useState, useEffect, useRef } from 'react';
import { GameComponentProps } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X } from 'lucide-react';

export default function GoNoGo({ onComplete, isPaused }: GameComponentProps) {
  const TOTAL_TRIALS = 15;
  const [trial, setTrial] = useState(0);
  const [stimulus, setStimulus] = useState<'go' | 'nogo' | 'waiting' | 'result'>('waiting');
  const [resultText, setResultText] = useState<string | null>(null);
  const [correctGo, setCorrectGo] = useState(0);
  const [correctNoGo, setCorrectNoGo] = useState(0);
  const [falsePositives, setFalsePositives] = useState(0); // Clicked RED
  const [missedGo, setMissedGo] = useState(0); // Didn't click GREEN
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [stimulusTime, setStimulusTime] = useState(0);
  const [gameStartTime] = useState(Date.now());
  const timerRef = useRef<any>(null);
  const isClickedRef = useRef(false);

  const startNextTrial = (currentTrialNum: number) => {
    if (currentTrialNum > TOTAL_TRIALS) return;
    setStimulus('waiting');
    setResultText(null);
    isClickedRef.current = false;

    // Faster delays as trial increases
    const delay = Math.max(600, 1500 - currentTrialNum * 50) + Math.random() * 500;

    timerRef.current = setTimeout(() => {
      // 70% chance of 'go' (green), 30% chance of 'nogo' (red)
      const isGo = Math.random() < 0.7;
      const type = isGo ? 'go' : 'nogo';
      setStimulus(type);
      setStimulusTime(Date.now());

      // Max display window: 1000ms for user to react before auto-advancing
      const activeWindow = Math.max(600, 1200 - currentTrialNum * 35);
      timerRef.current = setTimeout(() => {
        if (!isClickedRef.current) {
          // Window expired without user click
          if (type === 'go') {
            setMissedGo(prev => prev + 1);
            setResultText('Bỏ lỡ xanh!');
          } else {
            setCorrectNoGo(prev => prev + 1);
            setResultText('Tốt! Đã kiềm chế thành công.');
          }
          advanceTrial(currentTrialNum);
        }
      }, activeWindow);
    }, delay);
  };

  const advanceTrial = (currentTrialNum: number) => {
    setStimulus('result');
    setTimeout(() => {
      if (currentTrialNum >= TOTAL_TRIALS) {
        // Complete Game
        const duration = Math.max(1, Math.round((Date.now() - gameStartTime) / 1000));
        const totalCorrect = correctGo + correctNoGo;
        const accuracy = Math.round((totalCorrect / TOTAL_TRIALS) * 100);
        const avgReaction = reactionTimes.length > 0 
          ? Math.round(reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length)
          : 450;
        const mistakes = falsePositives + missedGo;
        const score = Math.max(100, totalCorrect * 80 - falsePositives * 100 - missedGo * 50 + Math.max(0, 500 - avgReaction));

        onComplete({
          score,
          accuracy,
          reactionTime: avgReaction,
          mistakes,
          duration
        });
      } else {
        const nextTrial = currentTrialNum + 1;
        setTrial(nextTrial);
        startNextTrial(nextTrial);
      }
    }, 600);
  };

  useEffect(() => {
    setTrial(1);
    startNextTrial(1);
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleClickStimulus = () => {
    if (isPaused || stimulus !== 'go' && stimulus !== 'nogo') return;
    if (isClickedRef.current) return;
    isClickedRef.current = true;
    clearTimeout(timerRef.current);

    const reactMs = Date.now() - stimulusTime;

    if (stimulus === 'go') {
      // Correct click on GREEN
      setCorrectGo(prev => prev + 1);
      setReactionTimes(prev => [...prev, reactMs]);
      setResultText(`Xuất sắc! (${reactMs}ms)`);
    } else {
      // False Positive on RED!
      setFalsePositives(prev => prev + 1);
      setResultText('SAI RỒI! Không được bấm ĐỎ!');
    }

    advanceTrial(trial);
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none w-full">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs text-slate-600 font-bold block">Lượt kiểm tra</span>
          <p className="text-base font-extrabold text-slate-900">{trial} / {TOTAL_TRIALS}</p>
        </div>
        <div className="text-xs font-extrabold">
          <span className="text-emerald-800">Đúng: {correctGo + correctNoGo}</span> | <span className="text-rose-800">Bấm nhầm: {falsePositives}</span>
        </div>
      </div>

      {/* Rules Notice */}
      <div className="flex items-center justify-center gap-4 mb-6 text-xs font-extrabold">
        <div className="flex items-center gap-1.5 text-emerald-950 bg-emerald-100 px-3 py-1.5 border-2 border-emerald-400">
          <span className="w-3 h-3 bg-emerald-600 inline-block animate-ping" />
          MÀU XANH → BẤM NGAY!
        </div>
        <div className="flex items-center gap-1.5 text-rose-950 bg-rose-100 px-3 py-1.5 border-2 border-rose-400">
          <span className="w-3 h-3 bg-rose-600 inline-block" />
          MÀU ĐỎ → DỪNG LẠI!
        </div>
      </div>

      {/* Target Stimulus Area */}
      <div 
        onClick={handleClickStimulus}
        className="w-full h-64 sm:h-72 border-4 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 relative overflow-hidden select-none bg-slate-900 border-slate-950"
      >
        <AnimatePresence mode="wait">
          {stimulus === 'waiting' && (
            <motion.div 
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-slate-300 font-bold text-sm flex flex-col items-center gap-2"
            >
              <span className="w-4 h-4 border-2 border-slate-400 border-t-teal-400 animate-spin" />
              Sẵn sàng phản xạ...
            </motion.div>
          )}

          {stimulus === 'go' && (
            <motion.div
              key="go"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="w-full h-full bg-emerald-600 border-4 border-emerald-800 flex flex-col items-center justify-center text-white font-black text-4xl sm:text-5xl"
            >
              <Check className="w-16 h-16 mb-2 stroke-[3]" />
              BẤM NGAY!
            </motion.div>
          )}

          {stimulus === 'nogo' && (
            <motion.div
              key="nogo"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="w-full h-full bg-rose-700 border-4 border-rose-900 flex flex-col items-center justify-center text-white font-black text-4xl sm:text-5xl"
            >
              <X className="w-16 h-16 mb-2 stroke-[3]" />
              DỪNG LẠI!
            </motion.div>
          )}

          {stimulus === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white font-bold text-lg text-center px-4"
            >
              {resultText}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

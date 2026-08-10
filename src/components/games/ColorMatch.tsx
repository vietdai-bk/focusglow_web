import React, { useState, useEffect } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';

interface ColorOption {
  name: string;
  colorClass: string;
  hex: string;
}

const COLORS: ColorOption[] = [
  { name: 'ĐỎ', colorClass: 'text-rose-500 bg-rose-50 border-rose-300', hex: '#ef4444' },
  { name: 'XANH LÁ', colorClass: 'text-emerald-500 bg-emerald-50 border-emerald-300', hex: '#10b981' },
  { name: 'XANH DƯƠNG', colorClass: 'text-blue-500 bg-blue-50 border-blue-300', hex: '#3b82f6' },
  { name: 'VÀNG', colorClass: 'text-amber-500 bg-amber-50 border-amber-300', hex: '#f59e0b' },
  { name: 'TÍM', colorClass: 'text-purple-500 bg-purple-50 border-purple-300', hex: '#8b5cf6' },
  { name: 'CAM', colorClass: 'text-orange-500 bg-orange-50 border-orange-300', hex: '#f97316' },
];

export default function ColorMatch({ onComplete, isPaused }: GameComponentProps) {
  const TOTAL_ROUNDS = 10;
  const [round, setRound] = useState(1);
  const [targetColor, setTargetColor] = useState<ColorOption>(COLORS[0]);
  const [textColor, setTextColor] = useState<ColorOption>(COLORS[1]);
  const [options, setOptions] = useState<ColorOption[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [roundStartTime, setRoundStartTime] = useState(Date.now());
  const [totalReactionTime, setTotalReactionTime] = useState(0);
  const [gameStartTime] = useState(Date.now());

  const generateRound = () => {
    const target = COLORS[Math.floor(Math.random() * COLORS.length)];
    // Pick a text color that might conflict (Stroop effect)
    let displayColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    setTargetColor(target);
    setTextColor(displayColor);

    // Generate 4 options including target
    const remaining = COLORS.filter(c => c.name !== target.name);
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }
    const roundOpts = [target, remaining[0], remaining[1], remaining[2]];
    for (let i = roundOpts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [roundOpts[i], roundOpts[j]] = [roundOpts[j], roundOpts[i]];
    }
    setOptions(roundOpts);
    setRoundStartTime(Date.now());
  };

  useEffect(() => {
    generateRound();
  }, []);

  // Keyboard hotkeys (1, 2, 3, 4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || options.length < 4) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (options[idx]) {
          handleSelect(options[idx]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, isPaused]);

  const handleSelect = (selected: ColorOption) => {
    if (isPaused) return;
    const reactionMs = Date.now() - roundStartTime;
    setTotalReactionTime(prev => prev + reactionMs);

    let isCorrect = false;
    if (selected.name === targetColor.name) {
      isCorrect = true;
      setCorrectCount(prev => prev + 1);
    } else {
      setIncorrectCount(prev => prev + 1);
    }

    if (round >= TOTAL_ROUNDS) {
      // Finished all rounds
      const finalCorrect = isCorrect ? correctCount + 1 : correctCount;
      const finalIncorrect = isCorrect ? incorrectCount : incorrectCount + 1;
      const accuracy = Math.round((finalCorrect / TOTAL_ROUNDS) * 100);
      const avgReaction = Math.round((totalReactionTime + reactionMs) / TOTAL_ROUNDS);
      const duration = Math.max(1, Math.round((Date.now() - gameStartTime) / 1000));
      const score = Math.max(100, finalCorrect * 100 - finalIncorrect * 30 + Math.max(0, 3000 - avgReaction));

      onComplete({
        score,
        accuracy,
        reactionTime: avgReaction,
        mistakes: finalIncorrect,
        duration
      });
    } else {
      setRound(prev => prev + 1);
      generateRound();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs text-slate-600 font-bold">Vòng thi</span>
          <p className="text-base font-black text-slate-900">{round} / {TOTAL_ROUNDS}</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-extrabold">
          <span className="text-emerald-700">Đúng: {correctCount}</span>
          <span className="text-rose-600">Sai: {incorrectCount}</span>
        </div>
      </div>

      <div className="bg-white border-2 border-teal-300 p-8 w-full flex flex-col items-center justify-center text-center mb-8">
        <p className="text-xs text-slate-700 font-extrabold uppercase tracking-wider mb-2">
          CHỌN ĐÚNG MÀU CHỮ THỰC TẾ CỦA TỪ
        </p>
        <p className="text-xs text-teal-800 font-bold mb-4">
          Hãy tìm ô có tên màu là: <strong className="text-teal-950 underline uppercase">{targetColor.name}</strong>
        </p>

        {/* Word with conflicting color */}
        <motion.div
          key={round}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-4xl sm:text-5xl font-black py-6 tracking-wide"
          style={{ color: textColor.hex }}
        >
          {targetColor.name}
        </motion.div>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
        {options.map((opt, idx) => (
          <motion.button
            key={opt.name}
            onClick={() => handleSelect(opt)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            className={`p-4 border-2 font-extrabold text-base transition-all cursor-pointer flex items-center justify-center gap-2 relative ${opt.colorClass}`}
          >
            <span className="absolute top-1.5 left-2 text-[10px] text-slate-500 font-extrabold bg-white/80 border border-slate-300 px-1 py-0.2">
              Phím {idx + 1}
            </span>
            <span className="w-4 h-4 border border-black/20" style={{ backgroundColor: opt.hex }} />
            {opt.name}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

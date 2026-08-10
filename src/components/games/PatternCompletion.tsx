import React, { useState, useEffect } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';

interface PatternPuzzle {
  id: number;
  sequenceDisplay: string[];
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const PUZZLES_POOL: PatternPuzzle[] = [
  {
    id: 1,
    sequenceDisplay: ['🔴', '🔵', '🔴', '🔵', '?'],
    options: ['🔴', '🟢', '🟡', '🔵'],
    correctAnswer: '🔴',
    explanation: 'Quy luật lặp lại xen kẽ giữa Đỏ và Xanh.'
  },
  {
    id: 2,
    sequenceDisplay: ['2', '4', '6', '8', '?'],
    options: ['9', '10', '12', '14'],
    correctAnswer: '10',
    explanation: 'Dãy số chẵn tăng dần +2.'
  },
  {
    id: 3,
    sequenceDisplay: ['▲', '▶', '▼', '◀', '?'],
    options: ['▲', '▶', '▼', '◆'],
    correctAnswer: '▲',
    explanation: 'Quy luật xoay tam giác 90 độ theo chiều kim đồng hồ.'
  },
  {
    id: 4,
    sequenceDisplay: ['⭐', '🌟', '⭐', '🌟', '?'],
    options: ['⭐', '🌙', '☀️', '🔥'],
    correctAnswer: '⭐',
    explanation: 'Quy luật lặp lại 2 loại ngôi sao xen kẽ.'
  },
  {
    id: 5,
    sequenceDisplay: ['1', '3', '6', '10', '?'],
    options: ['12', '14', '15', '16'],
    correctAnswer: '15',
    explanation: 'Khoảng cách tăng dần: +2, +3, +4, nên tiếp theo là +5 (10+5=15).'
  },
  {
    id: 6,
    sequenceDisplay: ['🍎', '🍏', '🍎', '🍏', '?'],
    options: ['🍏', '🍎', '🍊', '🍌'],
    correctAnswer: '🍎',
    explanation: 'Táo đỏ rồi đến Táo xanh xen kẽ.'
  },
  {
    id: 7,
    sequenceDisplay: ['3', '6', '12', '24', '?'],
    options: ['30', '36', '48', '50'],
    correctAnswer: '48',
    explanation: 'Dãy số nhân đôi (x2) ở mỗi bước.'
  },
  {
    id: 8,
    sequenceDisplay: ['⬆️', '➡️', '⬇️', '⬅️', '?'],
    options: ['⬆️', '↗️', '➡️', '↘️'],
    correctAnswer: '⬆️',
    explanation: 'Hướng mũi tên xoay vòng tròn.'
  }
];

export default function PatternCompletion({ onComplete, isPaused }: GameComponentProps) {
  const TOTAL_ROUNDS = PUZZLES_POOL.length;
  const [round, setRound] = useState(1);
  const [puzzles, setPuzzles] = useState<PatternPuzzle[]>([]);
  const [currentPuzzle, setCurrentPuzzle] = useState<PatternPuzzle | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [gameStartTime] = useState(Date.now());

  useEffect(() => {
    // Shuffle puzzles pool
    const shuffled = [...PUZZLES_POOL];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setPuzzles(shuffled);
    setCurrentPuzzle(shuffled[0]);
  }, []);

  const handleSelect = (option: string) => {
    if (isPaused || !currentPuzzle) return;

    let isCorrect = false;
    if (option === currentPuzzle.correctAnswer) {
      isCorrect = true;
      setCorrectCount(prev => prev + 1);
    } else {
      setMistakes(prev => prev + 1);
    }

    if (round >= TOTAL_ROUNDS) {
      // Completed all puzzles
      const finalCorrect = isCorrect ? correctCount + 1 : correctCount;
      const finalMistakes = isCorrect ? mistakes : mistakes + 1;
      const duration = Math.max(1, Math.round((Date.now() - gameStartTime) / 1000));
      const accuracy = Math.round((finalCorrect / TOTAL_ROUNDS) * 100);
      const score = Math.max(100, finalCorrect * 150 - finalMistakes * 50);

      onComplete({
        score,
        accuracy,
        duration,
        mistakes: finalMistakes
      });
    } else {
      const nextR = round + 1;
      setRound(nextR);
      setCurrentPuzzle(puzzles[nextR - 1]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs text-slate-600 font-bold">Câu hỏi quy luật</span>
          <p className="text-base font-black text-slate-900">{round} / {TOTAL_ROUNDS}</p>
        </div>
        <div className="text-xs font-extrabold">
          <span className="text-emerald-700">Đúng: {correctCount}</span> | <span className="text-rose-600">Sai: {mistakes}</span>
        </div>
      </div>

      <div className="bg-white border-2 border-teal-300 p-8 w-full flex flex-col items-center justify-center text-center mb-8">
        <p className="text-xs text-slate-700 font-extrabold uppercase tracking-wider mb-4">
          TÌM KÝ TỰ HOẶC SỐ HOÀN THÀNH QUY LUẬT DẤU ?
        </p>

        {currentPuzzle && (
          <div className="flex items-center justify-center gap-3 sm:gap-4 my-4 flex-wrap">
            {currentPuzzle.sequenceDisplay.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className={`w-14 h-14 sm:w-16 sm:h-16 border-2 flex items-center justify-center text-2xl sm:text-3xl font-black ${
                  item === '?'
                    ? 'bg-amber-100 border-amber-400 text-amber-950 animate-pulse'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                {item}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
        {currentPuzzle?.options.map((opt) => (
          <motion.button
            key={opt}
            onClick={() => handleSelect(opt)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            className="p-4 sm:p-5 border-2 border-slate-300 bg-white hover:border-teal-600 hover:bg-teal-50 text-slate-900 font-black text-2xl transition-all cursor-pointer flex items-center justify-center"
          >
            {opt}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

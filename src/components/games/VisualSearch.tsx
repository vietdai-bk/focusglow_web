import React, { useState, useEffect } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';

interface RoundConfig {
  gridSize: number; // 3 -> 3x3, 4 -> 4x4, 5 -> 5x5, 6 -> 6x6
  normalSymbol: string;
  targetSymbol: string;
  targetIndex: number;
}

const SYMBOL_PAIRS = [
  { normal: '○', target: '△', label: 'Tìm hình tam giác △ giữa các hình tròn ○' },
  { normal: 'O', target: 'Q', label: 'Tìm chữ Q giữa các chữ O' },
  { normal: 'E', target: 'F', label: 'Tìm chữ F giữa các chữ E' },
  { normal: '⭐', target: '🌟', label: 'Tìm ngôi sao tỏa sáng 🌟 giữa các ngôi sao ⭐' },
  { normal: '💧', target: '💦', label: 'Tìm giọt nước bắn 💦 giữa các giọt nước 💧' },
  { normal: '🍏', target: '🍎', label: 'Tìm quả táo đỏ 🍎 giữa các quả táo xanh 🍏' },
];

export default function VisualSearch({ onComplete, isPaused }: GameComponentProps) {
  const TOTAL_ROUNDS = 8;
  const [round, setRound] = useState(1);
  const [config, setConfig] = useState<RoundConfig | null>(null);
  const [roundStartTime, setRoundStartTime] = useState(Date.now());
  const [totalReactionTime, setTotalReactionTime] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [gameStartTime] = useState(Date.now());

  const generateRound = (rNum: number) => {
    // Increase grid size progressively: rounds 1-2 (3x3), 3-4 (4x4), 5-6 (5x5), 7-8 (6x6)
    const gridSize = rNum <= 2 ? 3 : rNum <= 4 ? 4 : rNum <= 6 ? 5 : 6;
    const pair = SYMBOL_PAIRS[(rNum - 1) % SYMBOL_PAIRS.length];
    const totalCells = gridSize * gridSize;
    const targetIndex = Math.floor(Math.random() * totalCells);

    setConfig({
      gridSize,
      normalSymbol: pair.normal,
      targetSymbol: pair.target,
      targetIndex
    });
    setRoundStartTime(Date.now());
  };

  useEffect(() => {
    generateRound(1);
  }, []);

  const handleCellClick = (idx: number) => {
    if (isPaused || !config) return;

    if (idx === config.targetIndex) {
      // Correct!
      const reactionMs = Date.now() - roundStartTime;
      setTotalReactionTime(prev => prev + reactionMs);
      setCorrectCount(prev => prev + 1);

      if (round >= TOTAL_ROUNDS) {
        // Complete Game
        const duration = Math.max(1, Math.round((Date.now() - gameStartTime) / 1000));
        const totalClicks = TOTAL_ROUNDS + mistakes;
        const accuracy = Math.round((TOTAL_ROUNDS / Math.max(totalClicks, TOTAL_ROUNDS)) * 100);
        const avgReaction = Math.round((totalReactionTime + reactionMs) / TOTAL_ROUNDS);
        const score = Math.max(100, 1200 - mistakes * 80 - Math.floor(avgReaction / 10));

        onComplete({
          score,
          accuracy,
          reactionTime: avgReaction,
          mistakes,
          duration
        });
      } else {
        const nextRound = round + 1;
        setRound(nextRound);
        generateRound(nextRound);
      }
    } else {
      // Mistake click
      setMistakes(prev => prev + 1);
    }
  };

  const pairInfo = SYMBOL_PAIRS[(round - 1) % SYMBOL_PAIRS.length];

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs text-slate-600 font-bold">Cấp độ màn</span>
          <p className="text-base font-black text-slate-900">{round} / {TOTAL_ROUNDS}</p>
        </div>
        <div className="text-xs text-slate-600 font-bold">
          Kích thước lưới: <span className="font-extrabold text-teal-700">{config?.gridSize}x{config?.gridSize}</span>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold">Lỗi bấm sai</span>
          <p className="text-base font-black text-rose-600">{mistakes}</p>
        </div>
      </div>

      <div className="bg-white border-2 border-slate-200 p-4 mb-6 text-center w-full">
        <p className="text-xs text-slate-700 font-extrabold uppercase tracking-wider mb-1">Nhiệm vụ quét thị giác</p>
        <p className="text-sm font-black text-teal-900">{pairInfo?.label}</p>
      </div>

      {config && (
        <div 
          className="grid gap-2 w-full bg-slate-100 p-4 border-2 border-slate-200 justify-center"
          style={{ 
            gridTemplateColumns: `repeat(${config.gridSize}, minmax(0, 1fr))` 
          }}
        >
          {Array.from({ length: config.gridSize * config.gridSize }).map((_, idx) => {
            const isTarget = idx === config.targetIndex;
            const symbol = isTarget ? config.targetSymbol : config.normalSymbol;

            return (
              <motion.button
                key={idx}
                onClick={() => handleCellClick(idx)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                className="aspect-square bg-white border-2 border-slate-300 hover:border-teal-600 hover:bg-teal-50 flex items-center justify-center text-xl sm:text-2xl font-black text-slate-900 cursor-pointer transition-colors"
              >
                {symbol}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

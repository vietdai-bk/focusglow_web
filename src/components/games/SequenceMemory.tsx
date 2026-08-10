import React, { useState, useEffect } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';

interface Pad {
  id: number;
  color: string;
  activeColor: string;
  name: string;
  emoji: string;
}

const PADS: Pad[] = [
  { id: 0, color: 'bg-rose-500 border-rose-600', activeColor: 'bg-rose-300 border-white shadow-[0_0_25px_rgba(244,63,94,0.9)] scale-105', name: 'Đỏ', emoji: '🔴' },
  { id: 1, color: 'bg-blue-500 border-blue-600', activeColor: 'bg-blue-300 border-white shadow-[0_0_25px_rgba(59,130,246,0.9)] scale-105', name: 'Xanh dương', emoji: '🔵' },
  { id: 2, color: 'bg-emerald-500 border-emerald-600', activeColor: 'bg-emerald-300 border-white shadow-[0_0_25px_rgba(16,185,129,0.9)] scale-105', name: 'Xanh lá', emoji: '🟢' },
  { id: 3, color: 'bg-amber-500 border-amber-600', activeColor: 'bg-amber-300 border-white shadow-[0_0_25px_rgba(245,158,11,0.9)] scale-105', name: 'Vàng', emoji: '🟡' },
];

export default function SequenceMemory({ onComplete, isPaused }: GameComponentProps) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [isPlayingSeq, setIsPlayingSeq] = useState(false);
  const [maxSequence, setMaxSequence] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Quan sát chuỗi tín hiệu...');
  const [startTime] = useState(Date.now());

  // Generate sequence of length n
  const startNewLevel = (currentSeq: number[]) => {
    const nextPad = Math.floor(Math.random() * 4);
    const newSeq = [...currentSeq, nextPad];
    setSequence(newSeq);
    setUserStep(0);
    playSequence(newSeq);
  };

  const playSequence = (seqToPlay: number[]) => {
    setIsPlayingSeq(true);
    setStatusMessage('Quan sát chuỗi tín hiệu...');

    seqToPlay.forEach((padId, index) => {
      setTimeout(() => {
        setActivePad(padId);
        setTimeout(() => {
          setActivePad(null);
          if (index === seqToPlay.length - 1) {
            setIsPlayingSeq(false);
            setStatusMessage('Đến lượt bạn! Nhắc lại chuỗi vừa xem');
          }
        }, 500);
      }, (index + 1) * 750);
    });
  };

  useEffect(() => {
    startNewLevel([]);
  }, []);

  const handlePadClick = (padId: number) => {
    if (isPaused || isPlayingSeq || sequence.length === 0) return;

    // Flash clicked pad
    setActivePad(padId);
    setTimeout(() => setActivePad(null), 250);

    if (sequence[userStep] === padId) {
      // Correct pad in sequence
      const nextStep = userStep + 1;
      setUserStep(nextStep);

      if (nextStep === sequence.length) {
        // Completed full current sequence!
        const currentLen = sequence.length;
        setMaxSequence(Math.max(maxSequence, currentLen));
        setStatusMessage(`Tuyệt vời! Đã vượt qua chuỗi ${currentLen} bước.`);

        if (currentLen >= 7 || mistakes >= 3) {
          // Finish game after reaching max target 7 or 3 mistakes
          setTimeout(() => {
            const duration = Math.max(1, Math.round((Date.now() - startTime) / 1000));
            const accuracy = Math.round((currentLen / (currentLen + mistakes)) * 100);
            const score = currentLen * 200 - mistakes * 100;
            onComplete({
              score: Math.max(100, score),
              accuracy,
              duration,
              mistakes
            });
          }, 800);
        } else {
          setTimeout(() => {
            startNewLevel(sequence);
          }, 1000);
        }
      }
    } else {
      // Wrong pad clicked!
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);
      setStatusMessage('Sai chuỗi rồi! Đang phát lại chuỗi...');

      if (newMistakes >= 3) {
        setTimeout(() => {
          const duration = Math.max(1, Math.round((Date.now() - startTime) / 1000));
          const score = Math.max(100, maxSequence * 200 - newMistakes * 80);
          onComplete({
            score,
            accuracy: Math.max(0, 100 - newMistakes * 25),
            duration,
            mistakes: newMistakes
          });
        }, 1000);
      } else {
        setTimeout(() => {
          playSequence(sequence);
        }, 1200);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs text-slate-600 font-bold">Độ dài chuỗi</span>
          <p className="text-base font-black text-slate-900">{sequence.length} bước</p>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold">Chuỗi cao nhất</span>
          <p className="text-base font-black text-teal-700">{maxSequence}</p>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold">Lỗi (Tối đa 3)</span>
          <p className="text-base font-black text-rose-600">{mistakes} / 3</p>
        </div>
      </div>

      <div className="bg-white border-2 border-slate-200 p-3 mb-6 text-center w-full">
        <p className="text-xs font-extrabold text-teal-900">{statusMessage}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-xs sm:max-w-sm aspect-square bg-slate-900 p-4 border-4 border-slate-950">
        {PADS.map((pad) => (
          <motion.button
            key={pad.id}
            onClick={() => handlePadClick(pad.id)}
            whileHover={{ scale: isPlayingSeq ? 1 : 1.03 }}
            whileTap={{ scale: isPlayingSeq ? 1 : 0.95 }}
            disabled={isPlayingSeq}
            className={`border-4 transition-all duration-200 flex items-center justify-center text-3xl font-black cursor-pointer ${
              activePad === pad.id ? pad.activeColor : pad.color
            }`}
          >
            {pad.emoji}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

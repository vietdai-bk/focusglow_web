import React, { useState, useEffect, useRef } from 'react';
import { GameComponentProps } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Sparkles } from 'lucide-react';

interface Balloon {
  id: number;
  x: number; // percentage 5-90%
  y: number; // percentage 0-100%
  speed: number;
  type: 'normal' | 'special' | 'bad';
  color: string;
  size: number;
}

const BALLOON_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#f97316'];

export default function BalloonPop({ onComplete, isPaused }: GameComponentProps) {
  const SESSION_TIME = 30; // seconds
  const [timeLeft, setTimeLeft] = useState(SESSION_TIME);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [score, setScore] = useState(0);
  const [poppedCount, setPoppedCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [floatingTexts, setFloatingTexts] = useState<{ id: number; text: string; x: number; y: number; color: string }[]>([]);
  const nextIdRef = useRef(1);

  // Timer countdown
  useEffect(() => {
    if (isPaused) return;
    if (timeLeft <= 0) {
      const accuracy = poppedCount + mistakes > 0 ? Math.round((poppedCount / (poppedCount + mistakes)) * 100) : 100;
      onComplete({
        score: Math.max(50, score),
        accuracy,
        duration: SESSION_TIME,
        mistakes
      });
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isPaused, poppedCount, mistakes, score]);

  // Balloon Spawner & Animation Loop
  useEffect(() => {
    if (isPaused || timeLeft <= 0) return;

    // Spawn balloons periodically
    const spawner = setInterval(() => {
      if (balloons.length < 8) {
        const randType = Math.random();
        const type: 'normal' | 'special' | 'bad' = randType > 0.85 ? 'special' : randType < 0.2 ? 'bad' : 'normal';
        const color = type === 'special' ? '#f59e0b' : type === 'bad' ? '#1e293b' : BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
        
        const newB: Balloon = {
          id: nextIdRef.current++,
          x: 5 + Math.random() * 85,
          y: 110, // start below bottom
          speed: 0.6 + Math.random() * 0.8,
          type,
          color,
          size: type === 'special' ? 44 : type === 'bad' ? 40 : 48
        };
        setBalloons(prev => [...prev, newB]);
      }
    }, 650);

    // Animation frame to move balloons up
    const animLoop = setInterval(() => {
      setBalloons(prev => {
        return prev
          .map(b => ({ ...b, y: b.y - b.speed }))
          .filter(b => b.y > -20); // remove balloons that floated past top
      });
    }, 30);

    return () => {
      clearInterval(spawner);
      clearInterval(animLoop);
    };
  }, [isPaused, timeLeft, balloons.length]);

  const handlePop = (e: React.MouseEvent, balloon: Balloon) => {
    e.stopPropagation();
    if (isPaused) return;

    // Pop balloon
    setBalloons(prev => prev.filter(b => b.id !== balloon.id));

    let pts = 0;
    let txt = '';
    let txtColor = '';

    if (balloon.type === 'normal') {
      pts = 10;
      txt = '+10';
      txtColor = '#10b981';
      setPoppedCount(prev => prev + 1);
    } else if (balloon.type === 'special') {
      pts = 25;
      txt = '+25 ⭐';
      txtColor = '#f59e0b';
      setPoppedCount(prev => prev + 1);
    } else {
      pts = -10;
      txt = '-10 💣';
      txtColor = '#ef4444';
      setMistakes(prev => prev + 1);
    }

    setScore(prev => Math.max(0, prev + pts));

    // Show floating pop score text
    const rect = e.currentTarget.getBoundingClientRect();
    const floatId = Date.now() + Math.random();
    setFloatingTexts(prev => [
      ...prev,
      { id: floatId, text: txt, x: balloon.x, y: balloon.y, color: txtColor }
    ]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(ft => ft.id !== floatId));
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Timer className="w-5 h-5 text-teal-600 animate-pulse" />
          <div>
            <span className="text-xs text-slate-600 font-bold">Thời gian</span>
            <p className="text-lg font-black text-slate-900">{timeLeft}s</p>
          </div>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold">Bóng đã vỡ</span>
          <p className="text-lg font-black text-teal-700">{poppedCount}</p>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold">Điểm số</span>
          <p className="text-lg font-black text-amber-700">{score}</p>
        </div>
      </div>

      {/* Game Canvas Area */}
      <div className="w-full h-80 sm:h-96 bg-gradient-to-b from-sky-100 via-sky-50 to-teal-50 border-4 border-sky-300 relative overflow-hidden select-none cursor-pointer">
        {/* Sky Clouds Graphic */}
        <div className="absolute top-4 left-6 text-white/60 text-4xl">☁️</div>
        <div className="absolute top-10 right-10 text-white/60 text-5xl">☁️</div>

        {/* Floating Pop Score Labels */}
        {floatingTexts.map(ft => (
          <motion.div
            key={ft.id}
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.8 }}
            className="absolute font-black text-base z-30 pointer-events-none drop-shadow-md"
            style={{ left: `${ft.x}%`, top: `${ft.y}%`, color: ft.color }}
          >
            {ft.text}
          </motion.div>
        ))}

        {/* Floating Balloons */}
        {balloons.map(b => (
          <motion.div
            key={b.id}
            onClick={(e) => handlePop(e, b)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.8 }}
            className="absolute flex items-center justify-center cursor-pointer shadow-md border-2 border-white/40"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}px`,
              height: `${b.size * 1.2}px`,
              backgroundColor: b.color,
            }}
          >
            {b.type === 'special' && <Sparkles className="w-5 h-5 text-amber-200 animate-spin" />}
            {b.type === 'bad' && <span className="text-xs">💣</span>}
            {/* Balloon string */}
            <div className="absolute top-full left-1/2 w-0.5 h-4 bg-slate-400/60 -translate-x-1/2" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

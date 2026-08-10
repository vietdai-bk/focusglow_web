import React, { useState, useEffect, useRef } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';
import { Timer, ArrowLeft, ArrowRight } from 'lucide-react';

interface FallingObject {
  id: number;
  x: number; // percentage 5-90%
  y: number; // percentage 0-100%
  speed: number;
  type: 'star' | 'apple' | 'bomb';
  emoji: string;
  points: number;
}

export default function CatchTheObject({ onComplete, isPaused }: GameComponentProps) {
  const SESSION_TIME = 30; // seconds
  const [timeLeft, setTimeLeft] = useState(SESSION_TIME);
  const [basketX, setBasketX] = useState(50); // percentage 10-90%
  const [items, setItems] = useState<FallingObject[]>([]);
  const [score, setScore] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const [bombsHit, setBombsHit] = useState(0);
  const nextIdRef = useRef(1);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setBasketX(prev => Math.max(10, prev - 8));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setBasketX(prev => Math.min(90, prev + 8));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused]);

  // Timer countdown
  useEffect(() => {
    if (isPaused) return;
    if (timeLeft <= 0) {
      const accuracy = caughtCount + bombsHit > 0 ? Math.round((caughtCount / (caughtCount + bombsHit)) * 100) : 100;
      onComplete({
        score: Math.max(50, score),
        accuracy,
        duration: SESSION_TIME,
        mistakes: bombsHit
      });
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isPaused, caughtCount, bombsHit, score]);

  // Spawner & Physics Loop
  useEffect(() => {
    if (isPaused || timeLeft <= 0) return;

    // Spawner
    const spawner = setInterval(() => {
      if (items.length < 6) {
        const rand = Math.random();
        const type: 'star' | 'apple' | 'bomb' = rand > 0.7 ? 'star' : rand < 0.25 ? 'bomb' : 'apple';
        const emoji = type === 'star' ? '⭐' : type === 'bomb' ? '💣' : '🍎';
        const pts = type === 'star' ? 15 : type === 'bomb' ? -15 : 10;

        const newItem: FallingObject = {
          id: nextIdRef.current++,
          x: 8 + Math.random() * 84,
          y: 0,
          speed: 1.2 + Math.random() * 1.0,
          type,
          emoji,
          points: pts
        };
        setItems(prev => [...prev, newItem]);
      }
    }, 550);

    // Physics Frame
    const physics = setInterval(() => {
      setItems(prev => {
        const nextItems: FallingObject[] = [];
        for (const item of prev) {
          const newY = item.y + item.speed;
          // Check collision with basket at bottom (y around 85-92%)
          if (newY >= 82 && newY <= 92) {
            const distance = Math.abs(item.x - basketX);
            if (distance < 12) {
              // CAUGHT!
              if (item.type === 'bomb') {
                setBombsHit(c => c + 1);
                setScore(s => Math.max(0, s - 15));
              } else {
                setCaughtCount(c => c + 1);
                setScore(s => s + item.points);
              }
              continue; // remove item
            }
          }

          if (newY < 100) {
            nextItems.push({ ...item, y: newY });
          }
        }
        return nextItems;
      });
    }, 30);

    return () => {
      clearInterval(spawner);
      clearInterval(physics);
    };
  }, [isPaused, timeLeft, items.length, basketX]);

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
          <span className="text-xs text-slate-600 font-bold">Vật phẩm đã hứng</span>
          <p className="text-lg font-black text-teal-700">{caughtCount}</p>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold">Điểm số</span>
          <p className="text-lg font-black text-amber-700">{score}</p>
        </div>
      </div>

      {/* Game Stage Area */}
      <div 
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const pct = ((e.clientX - rect.left) / rect.width) * 100;
          setBasketX(Math.max(10, Math.min(90, pct)));
        }}
        onTouchMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const touch = e.touches[0];
          const pct = ((touch.clientX - rect.left) / rect.width) * 100;
          setBasketX(Math.max(10, Math.min(90, pct)));
        }}
        className="w-full h-80 sm:h-96 bg-gradient-to-b from-indigo-950 via-slate-900 to-teal-950 border-4 border-slate-800 relative overflow-hidden select-none cursor-pointer"
      >
        {/* Falling items */}
        {items.map(item => (
          <div
            key={item.id}
            className="absolute text-3xl sm:text-4xl -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
          >
            {item.emoji}
          </div>
        ))}

        {/* Player Basket */}
        <div
          className="absolute bottom-4 -translate-x-1/2 flex flex-col items-center transition-all duration-75"
          style={{ left: `${basketX}%` }}
        >
          <div className="w-16 h-8 sm:w-20 sm:h-10 bg-amber-700 border-2 border-amber-300 flex items-center justify-center text-white text-lg font-black">
            🧺
          </div>
        </div>
      </div>

      {/* Touch / Mobile Controls */}
      <div className="flex items-center justify-between w-full mt-4 gap-4">
        <button
          onClick={() => setBasketX(prev => Math.max(10, prev - 12))}
          className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 font-extrabold text-slate-800 flex items-center justify-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" /> Sang Trái (A)
        </button>
        <button
          onClick={() => setBasketX(prev => Math.min(90, prev + 12))}
          className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 font-extrabold text-slate-800 flex items-center justify-center gap-1 cursor-pointer"
        >
          Sang Phải (D) <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

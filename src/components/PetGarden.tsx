import React, { useState, useEffect } from 'react';
import { Pet, FocusState } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Clover, Lock, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';

interface PetGardenProps {
  pets: Pet[];
  setPets: React.Dispatch<React.SetStateAction<Pet[]>>;
  points: number;
  setPoints: React.Dispatch<React.SetStateAction<number>>;
  currentState: FocusState;
  isCompact?: boolean;
}

export default function PetGarden({ 
  pets, 
  setPets, 
  points, 
  setPoints, 
  currentState,
  isCompact = false 
}: PetGardenProps) {
  const [activeNotification, setActiveNotification] = useState<string | null>(null);
  const [foods, setFoods] = useState<{ id: number; x: number; y: number }[]>([]);
  const [petPositions, setPetPositions] = useState<Record<number, { x: number; y: number }>>({});

  // Synchronize petPositions, keeping established coordinates or initializing new ones
  useEffect(() => {
    setPetPositions(prev => {
      let updated = false;
      const next = { ...prev };
      pets.forEach((p, index) => {
        if (!p.locked && !next[p.id]) {
          const anchor = getPetAnchor(p.id, index);
          next[p.id] = { x: anchor.x, y: anchor.y };
          updated = true;
        }
      });
      return updated ? next : prev;
    });
  }, [pets]);

  // Wandering motion effects for pets inside safe boundaries of the 3D garden island
  useEffect(() => {
    const unlockedPets = pets.filter(p => !p.locked);
    if (unlockedPets.length === 0) return;

    const interval = setInterval(() => {
      if (currentState === 'Distracted') return; // sleep soundly when distracted

      setPetPositions(prev => {
        const next = { ...prev };
        let updated = false;

        unlockedPets.forEach((p, index) => {
          if (p.status === 'eating') return; // stay at food and eat

          // 50% chance to roam on each cycle for desynchronized natural look
          if (Math.random() > 0.5) return;

          const base = getPetAnchor(p.id, index);

          // Allowed wandering range is clamped strictly inside garden island
          const minX = Math.max(25, base.x - 45);
          const maxX = Math.min(295, base.x + 45);
          const minY = Math.max(25, base.y - 35);
          const maxY = Math.min(135, base.y + 35);

          const targetX = Math.max(minX, Math.min(maxX, base.x + (Math.random() - 0.5) * 80));
          const targetY = Math.max(minY, Math.min(maxY, base.y + (Math.random() - 0.5) * 60));

          next[p.id] = { x: targetX, y: targetY };
          updated = true;
        });

        return updated ? next : prev;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [pets, currentState]);

  // Trigger feedback
  const showNotification = (msg: string) => {
    setActiveNotification(msg);
    setTimeout(() => {
      setActiveNotification(null);
    }, 3000);
  };

  // Interact: Feed Pet
  const handleFeedPet = (petId: number) => {
    const pet = pets.find(p => p.id === petId);
    if (!pet) return;
    if (pet.locked) {
      showNotification('Hãy mở khóa thú cưng này trước!');
      return;
    }
    if (points < 15) {
      showNotification('Không đủ Focus Points! Tập trung để tích lũy thêm.');
      return;
    }

    // Deduct points
    setPoints(prev => Math.max(0, prev - 15));

    // Spawn grain visually near the pet's current or baseline position
    const base = petPositions[petId] || getPetAnchor(petId, pets.findIndex(p => p.id === petId));
    const newFoodId = Date.now();
    const randomX = Math.max(25, Math.min(295, base.x + (Math.random() - 0.5) * 60));
    const randomY = Math.max(25, Math.min(135, base.y + (Math.random() - 0.5) * 50));
    setFoods(prev => [...prev, { id: newFoodId, x: randomX, y: randomY }]);

    // Move pet position to food location
    setPetPositions(prev => ({
      ...prev,
      [petId]: { x: randomX, y: randomY }
    }));

    // Update pet state to eating, increase XP, level up if xp reaches 100
    setPets(prev => prev.map(p => {
      if (p.id === petId) {
        let nextXp = p.xp + 22;
        let nextLevel = p.level;
        let didLevelUp = false;

        if (nextXp >= 100) {
          nextXp = nextXp - 100;
          nextLevel += 1;
          didLevelUp = true;
        }

        setTimeout(() => {
          // Revert pet status to idle
          setPets(curr => curr.map(item => item.id === petId ? { ...item, status: 'idle' } : item));
          // Clear visual food
          setFoods(fPrev => fPrev.filter(f => f.id !== newFoodId));
          if (didLevelUp) {
            showNotification(`Chúc mừng! ${p.name} đã tiến hóa đạt Cấp ${nextLevel}! 🎉`);
          } else {
            showNotification(`${p.name} đang ăn hạt mầm và tăng +22 XP! 🌱`);
          }
        }, 2000);

        return {
          ...p,
          status: 'eating',
          xp: nextXp,
          level: nextLevel,
        };
      }
      return p;
    }));
  };

  // Unlock pet using focus points
  const handleUnlockPet = (petId: number) => {
    const pet = pets.find(p => p.id === petId);
    if (!pet) return;
    if (points < 180) {
      showNotification(`Mở khóa cần 180 Focus Points. Bạn đang có ${points} đ.`);
      return;
    }

    setPoints(prev => Math.max(0, prev - 180));
    setPets(prev => prev.map(p => p.id === petId ? { ...p, unlocked: true, xp: 10 } : p));
    showNotification(`Chúc mừng! Bạn đã giải cứu thành công ${pet.name}! 🌟`);
  };

  const getIsoPos = (x: number, y: number) => {
    // Normalizing inputs target box (320x160) onto Isometric diamond coordinates on 480x250 SVG matrix
    // Top is (240, 15)
    // Left is (30, 110)
    // Right is (450, 110)
    // Bottom is (240, 205)
    const screenX = 240 + (x * 0.7) - (y * 1.4);
    const screenY = 20 + (x * 0.31) + (y * 0.62);
    
    // Return relative percents so it scales elegantly across responsive widths
    const percentX = (screenX / 480) * 100;
    const percentY = (screenY / 250) * 100;
    
    return { x: `${percentX}%`, y: `${percentY}%` };
  };

  const getStyleForIso = (x: number, y: number) => {
    const pos = getIsoPos(x, y);
    // Sort depth seamlessly through dynamic CSS z-index based on physical layout depth
    const depth = Math.floor(y + 10);
    return {
      left: pos.x,
      top: pos.y,
      zIndex: depth
    };
  };

  const stageNames = ['Trứng', 'Sơ sinh', 'Trưởng thành', 'Huyền thoại'];

  // Fixed optimal coordinates for each pet to prevent overlaps and edge overflow
  const getPetAnchor = (petId: number, index: number) => {
    const anchors: Record<number, { x: number; y: number }> = {
      1: { x: 160, y: 80 },   // Mèo Mây -> Center pathways
      2: { x: 70, y: 125 },   // Thỏ Sao -> Bottom left lawn
      3: { x: 235, y: 135 },  // Cáo Lửa -> Bottom right lawn
      4: { x: 80, y: 50 },    // Gấu Bắc -> Top left shade
      5: { x: 245, y: 45 },   // Chim Thiên -> Top right ledge
      6: { x: 165, y: 35 }    // Rồng Xanh -> Center back sacred soil
    };
    return anchors[petId] || anchors[(index % 6) + 1] || { x: 160, y: 80 };
  };

  if (isCompact) {
    return (
      <div className="space-y-3">
        {/* Compact Grid Preview - perfect for Dashboard Layout */}
        <div className="grid grid-cols-3 gap-2.5">
          {pets.map((p) => {
            const isFeasible = !p.locked;
            return (
              <motion.div
                key={p.id}
                role="button"
                tabIndex={0}
                className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center border transition-all relative overflow-hidden select-none ${
                  p.locked 
                    ? 'bg-slate-50 border-slate-100 opacity-60' 
                    : 'bg-white border-slate-100 hover:border-sky-200'
                }`}
                whileHover={!p.locked ? { y: -2, scale: 1.02 } : {}}
                whileTap={!p.locked ? { scale: 0.98 } : {}}
                onClick={() => !p.locked && handleFeedPet(p.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (!p.locked) handleFeedPet(p.id);
                  }
                }}
              >
                <div className="text-3xl mb-1 filter drop-shadow">
                  {p.locked ? '🔒' : p.stages[Math.min(p.stages.length - 1, p.level)]}
                </div>
                <div className="text-[11px] font-bold text-slate-800 tracking-tight leading-3">
                  {p.name}
                </div>
                <div className="text-[9px] text-slate-400 font-medium mt-0.5">
                  {p.locked ? 'Khóa' : `Cấp ${p.level + 1}`}
                </div>
                
                {/* Embedded quick feed indicator */}
                {!p.locked && p.status === 'eating' && (
                  <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center font-bold text-[10px] text-emerald-800">
                    Măm măm 🌱
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="text-[11px] text-[#a0aec0] font-sans text-center flex items-center justify-center gap-1.5 bg-slate-50 rounded-xl py-1.5">
          <Clover className="w-3.5 h-3.5 text-emerald-500 animate-spin" />
          Tip: Nhấn vào thú cưng để cho ăn hạt mầm (-15đ) và tăng cấp!
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 2D Isometric Garden Play Area */}
      <div className="relative overflow-hidden bg-gradient-to-b from-teal-50/40 to-emerald-50/30 border border-slate-200 rounded-[28px] p-5 shadow-sm">
        <div className="flex justify-between items-start mb-4 z-10 relative">
          <div>
            <h3 className="font-bold text-base text-slate-800">Khu vườn Thần Kỳ 3D</h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Thú cưng nhảy nhót tràn đầy năng lượng trên đất bay 3D dựa theo mức độ tập trung của bạn! Có rào gỗ bảo vệ, thảm cỏ mịn và thác nước xanh kỳ ảo.
            </p>
          </div>
          {/* Wave feedback badge */}
          <div className={`px-3 py-1.5 rounded-2xl border text-xs font-semibold flex items-center gap-1.5 shadow-sm bg-white ${
            currentState === 'Deep Focus' ? 'border-purple-200 text-purple-700' :
            currentState === 'Focusing' ? 'border-teal-200 text-teal-700' :
            currentState === 'Neutral' ? 'border-slate-200 text-slate-700' : 'border-rose-200 text-rose-700'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-teal-500" />
            Vườn 3D: {currentState === 'Deep Focus' ? 'Hoạt náo cực đỉnh' : currentState === 'Distracted' ? 'Thú ngủ say' : 'Thú thư giãn'}
          </div>
        </div>

        {/* Floating notifications */}
        <AnimatePresence>
          {activeNotification && (
            <motion.div 
              className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white font-medium text-xs rounded-full px-4 py-1.5 z-30 shadow-md flex items-center gap-1.5"
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
            >
              <Clover className="w-3.5 h-3.5 text-teal-300 animate-bounce" />
              {activeNotification}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Improved 3D Isometric Floating block Sandbox - Aspect ratio locked to match viewBox precisely and prevent coordinate drift */}
        <div className="w-full aspect-[480/250] rounded-2xl relative bg-linear-gradient-to-b from-sky-100/10 to-teal-900/5 border border-slate-200/40 shadow-inner overflow-hidden flex items-center justify-center max-w-4xl mx-auto">
          
          {/* Clouds drifting around the floating block island */}
          <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden opacity-60">
            <motion.div 
              className="absolute text-5xl select-none"
              style={{ top: '8%', left: '-20%' }}
              animate={{ x: ['-20vw', '120vw'] }}
              transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
            >
              ☁️
            </motion.div>
            <motion.div 
              className="absolute text-6xl select-none opacity-40 filter blur-[0.5px]"
              style={{ bottom: '15%', right: '-25%' }}
              animate={{ x: ['120vw', '-120vw'] }}
              transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
            >
              ☁️
            </motion.div>
          </div>

          {/* 3D Floating Soil block rendering with custom vectors */}
          <svg viewBox="0 0 480 250" className="w-full h-full absolute inset-0 select-none z-0">
            <defs>
              {/* Lush Green grass top gradient */}
              <linearGradient id="grassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="50%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#15803d" />
              </linearGradient>

              {/* Lighter middle grass layer gradient for depth */}
              <linearGradient id="grassGradInner" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#86efac" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
              
              {/* Left Dirt Shadow polygon gradient */}
              <linearGradient id="dirtLeftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#78350f" />
                <stop offset="100%" stopColor="#451a03" />
              </linearGradient>

              {/* Right Dirt texture polygon gradient */}
              <linearGradient id="dirtRightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#92400e" />
                <stop offset="100%" stopColor="#5c2d10" />
              </linearGradient>

              {/* Magical Healing Water pond colors */}
              <radialGradient id="waterGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="75%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#0369a1" />
              </radialGradient>

              {/* Waterfall flowing colors */}
              <linearGradient id="waterfallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
              </linearGradient>

              {/* Wooden rustic fence shades */}
              <linearGradient id="fenceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d97706" />
                <stop offset="50%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#78350f" />
              </linearGradient>
            </defs>

            {/* Flat shadow representation underneath the flying block island */}
            <ellipse cx="240" cy="232" rx="190" ry="18" fill="#000000" opacity="0.12" filter="blur(7px)" />

            {/* Left face soil thickness */}
            <polygon points="30,110 240,205 240,225 30,130" fill="url(#dirtLeftGrad)" />
            {/* Right face soil thickness */}
            <polygon points="240,205 450,110 450,130 240,225" fill="url(#dirtRightGrad)" />

            {/* Center block alignment crack edge shadow */}
            <line x1="240" y1="205" x2="240" y2="228" stroke="#1c1917" strokeWidth="2.5" opacity="0.35" strokeLinecap="round" />
            <line x1="120" y1="152" x2="120" y2="172" stroke="#451a03" strokeWidth="1" opacity="0.4" />
            <line x1="360" y1="152" x2="360" y2="172" stroke="#451a03" strokeWidth="1" opacity="0.4" />

            {/* Green core grassy platform (Isometric Plane) */}
            <polygon points="240,15 450,110 240,205 30,110" fill="url(#grassGrad)" stroke="#047857" strokeWidth="1.2" />

            {/* Grassy Layer Inner Elevation (Depth Detail to make it look premium & juicy) */}
            <polygon points="240,25 435,110 240,195 45,110" fill="url(#grassGradInner)" opacity="0.85" />

            {/* Subtle soft isometric lines on grid */}
            <path d="M 135 62.5 L 345 157.5 M 56 98 L 266 193 M 345 62.5 L 135 157.5 M 424 98 L 214 193" stroke="#ffffff" strokeWidth="1" opacity="0.12" />

            {/* Cobblestone diagonal path for animals */}
            <ellipse cx="215" cy="118" rx="7" ry="3" fill="#64748b" opacity="0.7" />
            <ellipse cx="230" cy="132" rx="9" ry="4" fill="#475569" opacity="0.7" />
            <ellipse cx="192" cy="142" rx="8" ry="3.5" fill="#64748b" opacity="0.7" />
            <ellipse cx="208" cy="158" rx="10" ry="4.5" fill="#475569" opacity="0.7" />
            <ellipse cx="168" cy="165" rx="6" ry="3.5" fill="#94a3b8" opacity="0.6" />

            {/* Beautiful 3D Wooden Fence bọc bên trái cạnh sau (30,110 -> 240,15) */}
            <g id="left-boundary-fences">
              {/* Back links rail */}
              <polygon points="30,100 240,5 240,8 30,103" fill="#92400e" opacity="0.9" />
              <polygon points="30,93 240,-2 240,1 30,96" fill="#78350f" opacity="0.9" />
              {/* Cột gỗ dọc tỉ mỉ dựng đứng */}
              <rect x="29" y="90" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="71" y="71" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="113" y="52" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="155" y="33" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="197" y="14" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="238" y="-5" width="4" height="21" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.7" />
            </g>

            {/* Beautiful 3D Wooden Fence bọc bên phải cạnh sau (240,15 -> 450,110) */}
            <g id="right-boundary-fences">
              {/* Back links rail */}
              <polygon points="240,5 450,100 450,103 240,8" fill="#92400e" opacity="0.9" />
              <polygon points="240,-2 450,93 450,96 240,1" fill="#78350f" opacity="0.9" />
              {/* Cột gỗ dọc tỉ mỉ dựng đứng */}
              <rect x="281" y="14" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="323" y="33" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="365" y="52" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="407" y="71" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
              <rect x="448" y="90" width="3" height="20" rx="1" fill="url(#fenceGrad)" stroke="#451a03" strokeWidth="0.5" />
            </g>

            {/* Animated blue therapeutic mind pond on left side */}
            <ellipse cx="125" cy="90" rx="30" ry="14" fill="url(#waterGrad)" stroke="#22d3ee" strokeWidth="1.2" />
            <ellipse cx="128" cy="88" rx="18" ry="6" fill="#ffffff" opacity="0.3" />

            {/* Scenic Small Cascading Waterfall pouring down into the abyss on the left margin (at x=45, y=116) */}
            <g id="waterfall">
              {/* Water Stream overflowing from grass edge */}
              <path d="M 40,114 Q 45,117 48,114 L 46,125 Q 43,123 38,125 Z" fill="#0ea5e9" opacity="0.8" />
              {/* The major vertical white blue water curtain pouring downwards */}
              <polygon points="41,116 48,114 48,185 41,189" fill="url(#waterfallGrad)" />
              {/* Waterfall splash sparkles below */}
              <ellipse cx="44.5" cy="187" rx="8" ry="2.5" fill="#ffffff" opacity="0.75" />
              <circle cx="41" cy="184" r="1.5" fill="#f0f9ff" />
              <circle cx="47" cy="185" r="1.2" fill="#e0f2fe" />
              <circle cx="44" cy="189" r="1.8" fill="#ffffff" />
            </g>
          </svg>

          {/* Decorative beautiful 3D isometric sprites */}
          <div className="absolute font-sans select-none text-xl sm:text-3xl pointer-events-none" style={{ ...getStyleForIso(15, 15), transform: 'translate(-50%, -85%)' }}>🌲</div>
          <div className="absolute font-sans select-none text-xl sm:text-3xl pointer-events-none" style={{ ...getStyleForIso(280, 20), transform: 'translate(-50%, -85%)' }}>🌸</div>
          <div className="absolute font-sans select-none text-lg sm:text-2xl pointer-events-none" style={{ ...getStyleForIso(20, 120), transform: 'translate(-50%, -85%)' }}>🪴</div>
          <div className="absolute font-sans select-none text-sm sm:text-xl pointer-events-none" style={{ ...getStyleForIso(260, 120), transform: 'translate(-50%, -85%)' }}>🍄</div>
          <div className="absolute font-sans select-none text-[11px] sm:text-lg pointer-events-none" style={{ ...getStyleForIso(120, 85), transform: 'translate(-50%, -100%)' }}>🪷</div>

          {/* Real-time bio-feedback bio-light particles ascending from ground on focus status */}
          {(currentState === 'Deep Focus' || currentState === 'Focusing') && (
            <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className={`absolute rounded-full filter blur-[1px] ${
                    currentState === 'Deep Focus' ? 'bg-purple-400 animate-pulse' : 'bg-teal-300'
                  }`}
                  style={{
                    width: Math.random() * 5 + 4,
                    height: Math.random() * 5 + 4,
                    left: `${20 + Math.random() * 60}%`,
                    bottom: '15%'
                  }}
                  animate={{
                    y: [-10, -160],
                    x: [0, Math.sin(i) * 25],
                    opacity: [0, 0.8, 0],
                    scale: [0.8, 1.4, 0.7]
                  }}
                  transition={{
                    duration: 4.5 + Math.random() * 2.5,
                    repeat: Infinity,
                    delay: i * 0.8,
                    ease: "easeOut"
                  }}
                />
              ))}
            </div>
          )}

          {/* Render spawned seeds descending onto isometric block ground */}
          <AnimatePresence>
            {foods.map((food) => {
              const isoStyle = getStyleForIso(food.x, food.y);
              return (
                <motion.div
                  key={food.id}
                  className="absolute text-xl select-none"
                  style={{ 
                    left: isoStyle.left, 
                    top: isoStyle.top, 
                    transform: 'translate(-50%, -100%)', 
                    zIndex: isoStyle.zIndex 
                  }}
                  initial={{ scale: 0, opacity: 0, y: -40 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', damping: 12 }}
                >
                  🌱
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Roaming Unlocked Pets utilizing 3D physics updates and vertical bounding shadows */}
          {pets.map((p, idx) => {
            if (p.locked) return null;
            
            // Fixed clean non-overlapping coordinates according to ID or current walked position
            const base = getPetAnchor(p.id, idx);
            const currentPos = petPositions[p.id] || base;
            
            // Vertical physics height offset relative to gravity coordinates
            let physicalYOffset = 0;
            let rotateVal = 0;
            let emotionBubble = "";

            if (p.status === 'eating') {
              physicalYOffset = -15;
              rotateVal = 7;
              emotionBubble = "🌱";
            } else if (currentState === 'Deep Focus') {
              physicalYOffset = -22;
              rotateVal = idx % 2 === 0 ? 14 : -14;
              emotionBubble = "⚔️🔥💖✨".charAt(idx % 4);
            } else if (currentState === 'Focusing') {
              physicalYOffset = -10;
              rotateVal = idx % 2 === 0 ? 6 : -6;
              emotionBubble = "🎵☘️💬🌟".charAt(idx % 4);
            } else if (currentState === 'Distracted') {
              physicalYOffset = 2; // sleepy low weight coordinate
              rotateVal = 0;
              emotionBubble = "💤";
            } else {
              // Neutral State
              emotionBubble = idx % 3 === 0 ? "❤️" : "";
            }

            const isoStyle = getStyleForIso(currentPos.x, currentPos.y);
            const activeEmoji = p.stages[Math.min(p.stages.length - 1, p.level)];

            return (
              <motion.div
                key={p.id}
                className="absolute flex flex-col items-center pointer-events-none w-16 h-20 sm:w-24 sm:h-28"
                animate={{ 
                  left: isoStyle.left, 
                  top: isoStyle.top,
                }}
                transition={{
                  type: 'tween',
                  ease: 'easeInOut',
                  duration: p.status === 'eating' ? 1.5 : 4.0, // Swifter moving to food, gentle glides during wandering
                }}
                style={{ 
                  transform: 'translate(-50%, -100%)',
                  zIndex: isoStyle.zIndex
                }}
              >
                {/* Glowing Aura ring beneath the pet during focus state representing aura power */}
                {(currentState === 'Deep Focus' || currentState === 'Focusing') && (
                  <div 
                    className={`absolute bottom-3 left-1/2 -translate-x-1/2 w-10 h-3 sm:w-14 sm:h-4 rounded-full border border-dashed animate-spin pointer-events-none z-0 ${
                      currentState === 'Deep Focus' 
                        ? 'border-fuchsia-400/80 shadow-[0_0_12px_rgba(232,121,249,0.85)]' 
                        : 'border-cyan-400/80 shadow-[0_0_12px_rgba(34,211,238,0.85)]'
                    }`} 
                    style={{ 
                      transform: 'translateX(-50%) rotateX(65deg) scale(0.95)', 
                      animationDuration: currentState === 'Deep Focus' ? '4s' : '7.3s' 
                    }} 
                  />
                )}

                {/* 3D footprint shadow casting flat on the grass ground */}
                <span 
                  className="w-6 h-2 sm:w-8 sm:h-2.5 bg-black/25 rounded-full filter blur-[1px] absolute bottom-3.5 left-1/2 -translate-x-1/2 transition-transform duration-350 z-0 pointer-events-none"
                  style={{
                    transform: `translateX(-50%) scale(${physicalYOffset !== 0 ? 0.72 : 1.15})`,
                    opacity: physicalYOffset !== 0 ? 0.45 : 0.85
                  }}
                />

                <motion.div
                  className="cursor-pointer flex flex-col items-center mt-auto pb-4 select-none origin-bottom group pointer-events-auto"
                  animate={{
                    y: physicalYOffset,
                    rotate: rotateVal,
                    scale: p.status === 'eating' ? [1, 1.15, 1] : 1
                  }}
                  transition={{
                    repeat: p.status === 'eating' || currentState === 'Deep Focus' || currentState === 'Focusing' ? Infinity : 0,
                    repeatType: "reverse",
                    duration: p.status === 'eating' ? 0.32 : 0.72,
                    ease: "easeInOut"
                  }}
                  onClick={() => handleFeedPet(p.id)}
                >
                  {/* Pet avatar */}
                  <div className="relative z-10">
                    <div className="text-3xl sm:text-4.5xl drop-shadow filter transform transition-transform group-hover:scale-120 duration-200">
                      {activeEmoji}
                    </div>
                    
                    {/* Emotion and activity speech bubble bubbles */}
                    {emotionBubble && (
                      <motion.span 
                        className={`absolute -top-3.5 -right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full border shadow-xs pointer-events-none flex items-center justify-center ${
                          emotionBubble === "💤" 
                            ? "bg-slate-100/90 text-slate-500 border-slate-200 animate-pulse text-[9px]" 
                            : "bg-white/95 text-pink-600 border-pink-100 animate-bounce"
                        }`}
                        animate={{ y: [-1, -4, -1] }}
                        transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                      >
                        {emotionBubble}
                      </motion.span>
                    )}
                  </div>

                  {/* Dynamic Patient Name tag */}
                  <span className="text-[8px] sm:text-[10px] font-bold text-slate-800 bg-white/95 backdrop-blur-xs px-1.5 py-0.5 rounded-full border border-teal-100 shadow-sm mt-1 z-10 transition-colors group-hover:border-teal-300">
                    {p.name}
                    <span className="text-slate-400 font-normal pl-1">lv.{p.level + 1}</span>
                  </span>
                  
                  {/* Visual Level XP mini indicator */}
                  <div className="w-10 sm:w-12 h-0.5 sm:h-1 bg-slate-200 rounded-full mt-1 overflow-hidden z-20 shadow-inner">
                    <div className="bg-gradient-to-r from-teal-400 to-teal-600 h-full transition-all duration-500" style={{ width: `${p.xp}%` }}></div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Main Grid View of Pets for full stats/unlocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {pets.map((p) => {
          const s = Math.min(p.stages.length - 1, p.level);
          const activeEmoji = p.locked ? '🔒' : p.stages[s];

          return (
            <div 
              key={p.id}
              className={`p-5 rounded-[24px] border transition-all duration-305 flex flex-col justify-between shadow-sm ${
                p.locked 
                  ? 'bg-slate-50 border-slate-200/65 opacity-70' 
                  : 'bg-white border-slate-200 hover:shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`text-4xl filter drop-shadow select-none h-14 w-14 rounded-2xl flex items-center justify-center ${p.color}`}>
                    {activeEmoji}
                  </div>
                  {p.locked ? (
                    <div className="bg-slate-100 text-slate-500 rounded-full text-[10px] px-2.5 py-1 font-bold flex items-center gap-1">
                      <Lock className="w-3 h-3" /> CHƯA MỞ KHÓA
                    </div>
                  ) : (
                    <div className="bg-emerald-50 text-emerald-800 border border-emerald-100/60 rounded-full text-[10px] px-2.5 py-1 font-bold">
                      {stageNames[Math.min(3, p.level)]} (Cấp {p.level + 1})
                    </div>
                  )}
                </div>

                <h4 className="font-bold text-slate-800 leading-tight">{p.name}</h4>
                <p className="text-xs text-slate-400 mt-1 h-12 leading-normal font-medium">
                  {p.description}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100">
                {!p.locked ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs font-semibold font-sans">
                      <span className="text-slate-400">Tiến trình tăng cấp</span>
                      <span className="font-bold text-slate-700">{Math.round(p.xp)} / 100 XP</span>
                    </div>
                    
                    {/* Progress Track */}
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5">
                      <motion.div 
                        className="bg-teal-500 h-full rounded-full" 
                        initial={{ width: 0 }}
                        animate={{ width: `${p.xp}%` }}
                        transition={{ duration: 0.6 }}
                      />
                    </div>
                    
                    <button
                      id={`feed-btn-${p.id}`}
                      onClick={() => handleFeedPet(p.id)}
                      className="w-full text-xs font-bold py-2.5 px-4 rounded-xl text-teal-850 bg-teal-50 hover:bg-teal-100 hover:text-teal-900 transition-all flex items-center justify-center gap-1.5"
                    >
                      🌱 Gieo mầm hạt giống (-15 đ)
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-xs text-slate-400 flex items-center gap-1 justify-center py-1 font-medium">
                      <TrendingUp className="w-3.5 h-3.5 text-teal-500" />
                      Thu hoạch điểm tập trung để giải cứu
                    </div>
                    <button
                      id={`unlock-btn-${p.id}`}
                      onClick={() => handleUnlockPet(p.id)}
                      disabled={points < 180}
                      className={`w-full text-xs font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                        points >= 180
                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                          : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                      }`}
                    >
                      🌟 Giải cứu ngay (-180 đ)
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

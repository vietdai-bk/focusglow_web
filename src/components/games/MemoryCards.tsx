import React, { useState, useEffect } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';
import { CheckCircle2, RotateCcw } from 'lucide-react';

interface CardItem {
  id: number;
  emoji: string;
  label: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const CARD_PAIRS = [
  { emoji: '🧠', label: 'Bộ não' },
  { emoji: '⚡', label: 'Tia chớp' },
  { emoji: '🎯', label: 'Mục tiêu' },
  { emoji: '🌟', label: 'Ngôi sao' },
  { emoji: '🚀', label: 'Tên lửa' },
  { emoji: '🎨', label: 'Hội họa' },
];

export default function MemoryCards({ onComplete, isPaused }: GameComponentProps) {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [startTime] = useState(Date.now());
  const [isProcessing, setIsProcessing] = useState(false);

  // Initialize and shuffle deck
  const initGame = () => {
    const deck: CardItem[] = [];
    let idCounter = 0;
    CARD_PAIRS.forEach(pair => {
      deck.push({ id: idCounter++, emoji: pair.emoji, label: pair.label, isFlipped: false, isMatched: false });
      deck.push({ id: idCounter++, emoji: pair.emoji, label: pair.label, isFlipped: false, isMatched: false });
    });
    // Shuffle
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    setCards(deck);
    setFlippedIndices([]);
    setMoves(0);
    setMatchedPairs(0);
    setIsProcessing(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleCardClick = (index: number) => {
    if (isPaused || isProcessing) return;
    if (cards[index].isFlipped || cards[index].isMatched) return;
    if (flippedIndices.length >= 2) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      setIsProcessing(true);

      const [firstIdx, secondIdx] = newFlipped;
      if (newCards[firstIdx].emoji === newCards[secondIdx].emoji) {
        // Match!
        setTimeout(() => {
          setCards(prev => {
            const updated = [...prev];
            updated[firstIdx].isMatched = true;
            updated[secondIdx].isMatched = true;
            return updated;
          });
          setMatchedPairs(prev => {
            const next = prev + 1;
            if (next === CARD_PAIRS.length) {
              // Game Finished!
              const duration = Math.max(1, Math.round((Date.now() - startTime) / 1000));
              const accuracy = Math.round((CARD_PAIRS.length / Math.max(moves + 1, CARD_PAIRS.length)) * 100);
              const score = Math.max(100, 1000 - moves * 50 - duration * 10);
              onComplete({
                score,
                accuracy,
                duration,
                mistakes: (moves + 1) - CARD_PAIRS.length
              });
            }
            return next;
          });
          setFlippedIndices([]);
          setIsProcessing(false);
        }, 500);
      } else {
        // No match - flip back
        setTimeout(() => {
          setCards(prev => {
            const updated = [...prev];
            updated[firstIdx].isFlipped = false;
            updated[secondIdx].isFlipped = false;
            return updated;
          });
          setFlippedIndices([]);
          setIsProcessing(false);
        }, 1000);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none w-full">
      <div className="flex items-center justify-between w-full mb-6 bg-slate-50 border-2 border-slate-200 p-4">
        <div>
          <span className="text-xs text-slate-600 font-bold block">Số lượt lật</span>
          <p className="text-lg font-extrabold text-slate-900">{moves}</p>
        </div>
        <div>
          <span className="text-xs text-slate-600 font-bold block">Cặp đã tìm</span>
          <p className="text-lg font-extrabold text-teal-800">{matchedPairs} / {CARD_PAIRS.length}</p>
        </div>
        <button
          onClick={initGame}
          className="p-2 text-slate-700 hover:text-slate-900 bg-white border-2 border-slate-300 transition-all cursor-pointer"
          title="Chơi lại"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3 w-full">
        {cards.map((card, idx) => (
          <motion.div
            key={card.id}
            onClick={() => handleCardClick(idx)}
            whileHover={{ scale: card.isMatched ? 1 : 1.02 }}
            whileTap={{ scale: card.isMatched ? 1 : 0.96 }}
            className={`h-28 sm:h-32 border-2 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 relative ${
              card.isMatched
                ? 'bg-emerald-50 border-emerald-400 opacity-90 cursor-default'
                : card.isFlipped
                ? 'bg-white border-teal-600'
                : 'bg-teal-700 border-teal-900 hover:bg-teal-800'
            }`}
          >
            {card.isFlipped || card.isMatched ? (
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="flex flex-col items-center gap-1"
              >
                <span className="text-3xl sm:text-4xl">{card.emoji}</span>
                <span className="text-[10px] font-extrabold text-slate-700 tracking-tight">{card.label}</span>
                {card.isMatched && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute top-2 right-2" />
                )}
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center text-teal-100 font-extrabold text-2xl">
                ?
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

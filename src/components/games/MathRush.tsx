import React, { useState, useEffect } from 'react';
import { GameComponentProps } from './types';
import { motion } from 'motion/react';
import { Timer, Zap } from 'lucide-react';

interface Question {
  text: string;
  answer: number;
  options: number[];
}

export default function MathRush({ onComplete, isPaused }: GameComponentProps) {
  const SESSION_TIME = 30; // seconds
  const [timeLeft, setTimeLeft] = useState(SESSION_TIME);
  const [question, setQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [gameStartTime] = useState(Date.now());
  const [totalQuestions, setTotalQuestions] = useState(0);

  const generateQuestion = (currentCorrect: number): Question => {
    let type: 'add' | 'sub' | 'mul' = 'add';
    if (currentCorrect >= 5 && currentCorrect < 12) {
      type = Math.random() > 0.4 ? 'sub' : 'add';
    } else if (currentCorrect >= 12) {
      const rand = Math.random();
      type = rand > 0.6 ? 'mul' : rand > 0.3 ? 'sub' : 'add';
    }

    let a = 0, b = 0, ans = 0, text = '';

    if (type === 'add') {
      a = Math.floor(Math.random() * 20) + 3;
      b = Math.floor(Math.random() * 20) + 3;
      ans = a + b;
      text = `${a} + ${b} = ?`;
    } else if (type === 'sub') {
      a = Math.floor(Math.random() * 30) + 10;
      b = Math.floor(Math.random() * a);
      ans = a - b;
      text = `${a} - ${b} = ?`;
    } else {
      a = Math.floor(Math.random() * 9) + 2;
      b = Math.floor(Math.random() * 9) + 2;
      ans = a * b;
      text = `${a} × ${b} = ?`;
    }

    // Generate 3 wrong options close to ans
    const optsSet = new Set<number>([ans]);
    while (optsSet.size < 4) {
      const offset = (Math.floor(Math.random() * 7) + 1) * (Math.random() > 0.5 ? 1 : -1);
      const wrongOpt = Math.max(0, ans + offset);
      optsSet.add(wrongOpt);
    }

    const options = Array.from(optsSet);
    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }

    return { text, answer: ans, options };
  };

  useEffect(() => {
    setQuestion(generateQuestion(0));
  }, []);

  // Timer countdown
  useEffect(() => {
    if (isPaused) return;
    if (timeLeft <= 0) {
      // Finish game
      const total = correctCount + incorrectCount;
      const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const avgRespTime = total > 0 ? Math.round((SESSION_TIME * 1000) / total) : 0;
      onComplete({
        score: Math.max(50, score),
        accuracy,
        reactionTime: avgRespTime,
        mistakes: incorrectCount,
        duration: SESSION_TIME
      });
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isPaused, correctCount, incorrectCount, score]);

  // Keyboard hotkeys (1, 2, 3, 4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || !question) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (question.options[idx] !== undefined) {
          handleAnswer(question.options[idx]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [question, isPaused]);

  const handleAnswer = (chosen: number) => {
    if (isPaused || !question) return;
    setTotalQuestions(prev => prev + 1);

    if (chosen === question.answer) {
      const newStreak = streak + 1;
      const pointsAdded = 100 + newStreak * 20;
      setScore(prev => prev + pointsAdded);
      setCorrectCount(prev => prev + 1);
      setStreak(newStreak);
      setQuestion(generateQuestion(correctCount + 1));
    } else {
      setScore(prev => Math.max(0, prev - 30));
      setIncorrectCount(prev => prev + 1);
      setStreak(0);
      setQuestion(generateQuestion(correctCount));
    }
  };

  return (
    <div className="flex flex-col items-center justify-center max-w-lg mx-auto p-4 select-none">
      <div className="w-full bg-slate-50 border-2 border-slate-200 p-4 mb-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Timer className="w-5 h-5 text-teal-600 animate-pulse" />
          <div>
            <span className="text-xs text-slate-600 font-bold">Thời gian</span>
            <p className="text-lg font-black text-slate-900">{timeLeft}s</p>
          </div>
        </div>

        {streak > 1 && (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1 bg-amber-100 text-amber-950 px-3 py-1 text-xs font-extrabold border border-amber-400"
          >
            <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-700" />
            Chuỗi x{streak}!
          </motion.div>
        )}

        <div>
          <span className="text-xs text-slate-600 font-bold">Điểm số</span>
          <p className="text-lg font-black text-teal-700">{score}</p>
        </div>
      </div>

      <div className="bg-white border-2 border-teal-300 p-8 w-full flex flex-col items-center justify-center text-center mb-8">
        <p className="text-xs text-slate-700 font-extrabold uppercase tracking-wider mb-2">
          TÍNH NHANH KẾT QUẢ PHÉP TÍNH
        </p>

        {question && (
          <motion.div
            key={question.text}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-4xl sm:text-5xl font-black text-slate-900 py-6 tracking-tight"
          >
            {question.text}
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 w-full">
        {question?.options.map((opt, idx) => (
          <motion.button
            key={opt}
            onClick={() => handleAnswer(opt)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            className="p-5 border-2 border-slate-300 bg-white hover:border-teal-600 hover:bg-teal-50 text-slate-900 font-black text-2xl transition-all cursor-pointer relative"
          >
            <span className="absolute top-2 left-2 text-[10px] text-slate-400 font-extrabold bg-slate-100 border border-slate-200 px-1.5 py-0.5">
              Phím {idx + 1}
            </span>
            {opt}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

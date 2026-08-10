import React from 'react';
import { GameCategory, GameDifficulty } from './types';
import MemoryCards from './MemoryCards';
import ColorMatch from './ColorMatch';
import MathRush from './MathRush';
import VisualSearch from './VisualSearch';
import GoNoGo from './GoNoGo';
import ReactionTest from './ReactionTest';
import SequenceMemory from './SequenceMemory';
import BalloonPop from './BalloonPop';
import CatchTheObject from './CatchTheObject';
import PatternCompletion from './PatternCompletion';

export interface GameRegistryEntry {
  id: string;
  title: string;
  category: GameCategory;
  description: string;
  difficulty: GameDifficulty;
  estimatedTime: number; // in minutes
  icon: string; // Emoji or Lucide name
  badgeColor: string;
  bgGradient: string;
  component: React.ComponentType<any>;
}

export const GAME_REGISTRY: GameRegistryEntry[] = [
  {
    id: 'memory-cards',
    title: 'Memory Cards',
    category: 'Memory',
    description: 'Lật ghép cặp hình ảnh tương đồng và thử thách trí nhớ ngắn hạn.',
    difficulty: 'Easy',
    estimatedTime: 3,
    icon: '🧠',
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
    bgGradient: 'from-purple-500 to-indigo-600',
    component: MemoryCards,
  },
  {
    id: 'color-match',
    title: 'Color Match',
    category: 'Attention',
    description: 'Rèn luyện khả năng tập trung chú ý thị giác và phản ứng trước hiệu ứng Stroop.',
    difficulty: 'Easy',
    estimatedTime: 3,
    icon: '🎨',
    badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    bgGradient: 'from-emerald-500 to-teal-600',
    component: ColorMatch,
  },
  {
    id: 'math-rush',
    title: 'Math Rush',
    category: 'Education',
    description: 'Tính nhẩm nhanh các phép tính cộng, trừ, nhân trong 30 giây rực lửa.',
    difficulty: 'Medium',
    estimatedTime: 3,
    icon: '🔢',
    badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
    bgGradient: 'from-amber-500 to-orange-600',
    component: MathRush,
  },
  {
    id: 'visual-search',
    title: 'Visual Search',
    category: 'Attention',
    description: 'Quét thị giác và phát hiện hình ảnh khác biệt trong lưới biểu tượng.',
    difficulty: 'Medium',
    estimatedTime: 3,
    icon: '🔍',
    badgeColor: 'bg-sky-100 text-sky-700 border-sky-200',
    bgGradient: 'from-sky-500 to-blue-600',
    component: VisualSearch,
  },
  {
    id: 'go-no-go',
    title: 'Go / No-Go',
    category: 'Attention',
    description: 'Kiểm soát hành vi bốc đồng: Bấm nhanh khi XANH, kìm hãm tuyệt đối khi ĐỎ.',
    difficulty: 'Hard',
    estimatedTime: 3,
    icon: '⚡',
    badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
    bgGradient: 'from-rose-500 to-red-600',
    component: GoNoGo,
  },
  {
    id: 'reaction-test',
    title: 'Reaction Test',
    category: 'Reaction',
    description: 'Đo lường tốc độ phản xạ thần kinh tính bằng miligiây khi có tín hiệu.',
    difficulty: 'Easy',
    estimatedTime: 2,
    icon: '⏱️',
    badgeColor: 'bg-teal-100 text-teal-700 border-teal-200',
    bgGradient: 'from-teal-500 to-emerald-600',
    component: ReactionTest,
  },
  {
    id: 'sequence-memory',
    title: 'Sequence Memory',
    category: 'Memory',
    description: 'Nhớ và nhắc lại chuỗi thứ tự đèn phát sáng (Simon Says) tăng dần.',
    difficulty: 'Medium',
    estimatedTime: 4,
    icon: '🔁',
    badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    bgGradient: 'from-indigo-500 to-purple-600',
    component: SequenceMemory,
  },
  {
    id: 'balloon-pop',
    title: 'Balloon Pop',
    category: 'Arcade',
    description: 'Nhanh tay bóp vỡ các quả bóng đang bay lên, tích điểm thưởng hấp dẫn.',
    difficulty: 'Easy',
    estimatedTime: 2,
    icon: '🎈',
    badgeColor: 'bg-pink-100 text-pink-700 border-pink-200',
    bgGradient: 'from-pink-500 to-rose-600',
    component: BalloonPop,
  },
  {
    id: 'catch-the-object',
    title: 'Catch the Object',
    category: 'Arcade',
    description: 'Di chuyển giỏ hàng hứng táo và sao vàng rơi từ trên xuống, né bom nổ.',
    difficulty: 'Medium',
    estimatedTime: 3,
    icon: '🧺',
    badgeColor: 'bg-amber-100 text-amber-700 border-amber-200',
    bgGradient: 'from-amber-500 to-yellow-600',
    component: CatchTheObject,
  },
  {
    id: 'pattern-completion',
    title: 'Pattern Completion',
    category: 'Logic',
    description: 'Suy luận logic tìm quy luật ký tự và con số hoàn thành dãy quy luật.',
    difficulty: 'Medium',
    estimatedTime: 3,
    icon: '🧩',
    badgeColor: 'bg-violet-100 text-violet-700 border-violet-200',
    bgGradient: 'from-violet-500 to-purple-600',
    component: PatternCompletion,
  },
];

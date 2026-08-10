import React, { useState, useEffect } from 'react';
import { GAME_REGISTRY, GameRegistryEntry } from './gameRegistry';
import { GameCategory, GameResult, getGameResults, getBestScore } from './types';
import GameSession from './GameSession';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gamepad2, 
  Search, 
  Sparkles, 
  Trophy, 
  Target, 
  Clock, 
  Zap, 
  Flame, 
  ChevronRight, 
  Filter,
  Brain,
  Star,
  Award
} from 'lucide-react';

interface GamesTabProps {
  onGameComplete?: (result: GameResult, pointsEarned: number) => void;
}

export default function GamesTab({ onGameComplete }: GamesTabProps) {
  const [selectedGame, setSelectedGame] = useState<GameRegistryEntry | null>(null);
  const [activeCategory, setActiveCategory] = useState<GameCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [historyResults, setHistoryResults] = useState<GameResult[]>([]);

  // Load history on mount
  useEffect(() => {
    setHistoryResults(getGameResults());
  }, [selectedGame]);

  const categories: { id: GameCategory; label: string }[] = [
    { id: 'All', label: 'Tất cả' },
    { id: 'Memory', label: 'Ghi nhớ' },
    { id: 'Attention', label: 'Tập trung' },
    { id: 'Education', label: 'Giáo dục' },
    { id: 'Reaction', label: 'Phản xạ' },
    { id: 'Logic', label: 'Lô-gíc' },
    { id: 'Arcade', label: 'Giải trí' },
  ];

  // Filter games by category & search query
  const filteredGames = GAME_REGISTRY.filter(game => {
    const matchesCategory = activeCategory === 'All' || game.category === activeCategory;
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          game.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Calculate Progress Stats Summary
  const totalPlayed = historyResults.length;
  const bestScoreOverall = historyResults.length > 0 ? Math.max(...historyResults.map(r => r.score)) : 0;
  const avgAccuracy = historyResults.length > 0 
    ? Math.round(historyResults.reduce((acc, r) => acc + (r.accuracy || 100), 0) / totalPlayed)
    : 0;

  // Simple recommendation logic: Pick a game least played or Memory Cards
  const getRecommendedGames = (): GameRegistryEntry[] => {
    // Recommend top 2 games
    return [GAME_REGISTRY[0], GAME_REGISTRY[4]];
  };

  const featuredGame = GAME_REGISTRY[0]; // Memory Cards as default featured

  const handleGameCompleteInternal = (result: GameResult, ptsEarned: number) => {
    setHistoryResults(getGameResults());
    if (onGameComplete) {
      onGameComplete(result, ptsEarned);
    }
  };

  // If a game session is currently active
  if (selectedGame) {
    return (
      <GameSession
        game={selectedGame}
        onBack={() => setSelectedGame(null)}
        onGameComplete={handleGameCompleteInternal}
      />
    );
  }

  return (
    <div className="space-y-8 select-none max-w-7xl mx-auto pb-12">
      {/* 1. Header Banner & Cognitive Progress Summary */}
      <div className="bg-white border-2 border-slate-200 p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 bg-teal-100 border border-teal-300 text-teal-900 font-extrabold">
                <Gamepad2 className="w-5 h-5" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
                Góc Trò Chơi Trí Não · FocusGlow
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Trò chơi rèn luyện trí não & phản xạ 🧠
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-bold mt-1 max-w-xl">
              Rèn luyện khả năng tập trung, trí nhớ ngắn hạn và phản xạ qua các thử thách tương tác trực quan, dễ thao tác.
            </p>
          </div>

          {/* Quick Progress Cards */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-slate-50 border-2 border-slate-200 p-3.5 sm:p-4 text-center">
              <Trophy className="w-5 h-5 text-amber-600 mx-auto mb-1" />
              <span className="text-[10px] sm:text-xs text-slate-600 font-bold block">Số trận đã chơi</span>
              <span className="text-base sm:text-lg font-extrabold text-slate-900">{totalPlayed}</span>
            </div>

            <div className="bg-slate-50 border-2 border-slate-200 p-3.5 sm:p-4 text-center">
              <Star className="w-5 h-5 text-teal-600 mx-auto mb-1 fill-teal-500" />
              <span className="text-[10px] sm:text-xs text-slate-600 font-bold block">Điểm cao nhất</span>
              <span className="text-base sm:text-lg font-extrabold text-slate-900">{bestScoreOverall}</span>
            </div>

            <div className="bg-slate-50 border-2 border-slate-200 p-3.5 sm:p-4 text-center">
              <Target className="w-5 h-5 text-purple-600 mx-auto mb-1" />
              <span className="text-[10px] sm:text-xs text-slate-600 font-bold block">Độ chính xác TB</span>
              <span className="text-base sm:text-lg font-extrabold text-slate-900">
                {totalPlayed > 0 ? `${avgAccuracy}%` : '--'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Featured Game Banner */}
      <div className="bg-teal-900 border-2 border-teal-950 p-6 sm:p-8 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <Sparkles className="w-48 h-48 text-white/10 absolute -right-6 -bottom-10 pointer-events-none" />

        <div className="max-w-lg z-10 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 bg-white/20 px-3 py-1 text-xs font-extrabold mb-3 border border-white/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Thách thức nổi bật hôm nay</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black mb-2 flex items-center justify-center md:justify-start gap-2">
            <span>{featuredGame.icon}</span> {featuredGame.title}
          </h2>
          <p className="text-xs sm:text-sm text-teal-100 mb-4 leading-relaxed font-bold">
            {featuredGame.description} Thử thách bản thân vượt qua kỷ lục điểm số trước đây.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-bold">
            <span className="bg-teal-950/80 border border-teal-700 px-3 py-1">
              🏆 Kỷ lục: {getBestScore(featuredGame.id) || 'Chưa chơi'}
            </span>
            <span className="bg-teal-950/80 border border-teal-700 px-3 py-1">
              ⏱️ ~{featuredGame.estimatedTime} phút
            </span>
          </div>
        </div>

        <button
          onClick={() => setSelectedGame(featuredGame)}
          className="px-8 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black border-2 border-slate-950 shadow-md text-base cursor-pointer shrink-0 z-10"
        >
          CHƠI NGAY ➔
        </button>
      </div>

      {/* 3. Recommended Games Section */}
      <div>
        <h3 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-600" /> Đề xuất rèn luyện phù hợp
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getRecommendedGames().map(recGame => {
            const bestSc = getBestScore(recGame.id);
            return (
              <div
                key={recGame.id}
                onClick={() => setSelectedGame(recGame)}
                className="bg-white border-2 border-slate-200 hover:border-teal-600 p-5 flex items-center justify-between gap-4 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${recGame.bgGradient} flex items-center justify-center text-2xl text-white shrink-0 border border-slate-300`}>
                    {recGame.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-extrabold text-base text-slate-900">{recGame.title}</h4>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 border ${recGame.badgeColor}`}>
                        {recGame.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-bold line-clamp-1">{recGame.description}</p>
                    <span className="text-[11px] font-extrabold text-teal-800 mt-1 block">
                      Điểm cao nhất: {bestSc !== null ? bestSc : 'Chưa có'}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-slate-600 shrink-0" />
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Filter & Search Bar Controls */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Category Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 text-xs font-extrabold border-2 transition-all whitespace-nowrap cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-teal-700 text-white border-teal-900'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm trò chơi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border-2 border-slate-200 pl-10 pr-4 py-2 text-xs font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        {/* 5. Games Cards Grid */}
        {filteredGames.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-2">
            {filteredGames.map((g) => {
              const bestSc = getBestScore(g.id);

              return (
                <motion.div
                  key={g.id}
                  whileHover={{ y: -3 }}
                  className="bg-white border-2 border-slate-200 hover:border-teal-600 p-5 flex flex-col justify-between transition-all relative group"
                >
                  <div>
                    {/* Icon & Category Badge Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-14 h-14 bg-gradient-to-br ${g.bgGradient} flex items-center justify-center text-3xl text-white border border-slate-300`}>
                        {g.icon}
                      </div>
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 border ${g.badgeColor}`}>
                        {g.category}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-base text-slate-900 mb-1 group-hover:text-teal-700 transition-colors">
                      {g.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-bold mb-4 line-clamp-2 leading-relaxed">
                      {g.description}
                    </p>

                    {/* Metadata Row */}
                    <div className="flex items-center justify-between text-[11px] text-slate-700 font-extrabold mb-4 bg-slate-50 p-2.5 border border-slate-200">
                      <span>⭐ Độ khó: {g.difficulty}</span>
                      <span>⏱ ~{g.estimatedTime} phút</span>
                    </div>
                  </div>

                  <div>
                    {/* Best Score Display */}
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="text-slate-600 font-bold">Kỷ lục của bạn:</span>
                      <span className="font-extrabold text-slate-900">
                        {bestSc !== null ? `${bestSc} điểm` : '--'}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedGame(g)}
                      className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 border-2 border-teal-900"
                    >
                      BẮT ĐẦU CHƠI
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          /* Empty Search State */
          <div className="bg-white border-2 border-slate-200 p-12 text-center text-slate-500">
            <Search className="w-10 h-10 mx-auto mb-3 text-slate-400" />
            <h4 className="font-extrabold text-slate-800 text-base mb-1">Không tìm thấy trò chơi nào</h4>
            <p className="text-xs text-slate-500 font-bold mb-4">Hãy thử tìm từ khóa khác hoặc bấm quay lại danh mục tất cả.</p>
            <button
              onClick={() => { setActiveCategory('All'); setSearchQuery(''); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold border border-slate-300 text-xs cursor-pointer transition-colors"
            >
              Xem tất cả trò chơi
            </button>
          </div>
        )}
      </div>

      {/* 6. Medical Disclaimer / Friendly Positioning */}
      <div className="bg-slate-100 border-2 border-slate-300 p-4 text-center text-slate-700 text-xs font-bold leading-relaxed">
        <p>
          💡 Các trò chơi rèn luyện trí nhớ, tập trung và phản xạ nhận thức giúp kích thích tư duy và mang lại sự hứng thú tự nhiên khi học tập.
        </p>
      </div>
    </div>
  );
}

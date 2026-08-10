export type GameCategory = 
  | 'All' 
  | 'Memory' 
  | 'Attention' 
  | 'Education' 
  | 'Reaction' 
  | 'Logic' 
  | 'Arcade';

export type GameDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface GameResult {
  gameId: string;
  score: number;
  accuracy?: number; // 0 - 100%
  reactionTime?: number; // in ms
  mistakes?: number;
  duration: number; // in seconds
  difficulty: GameDifficulty;
  completed: boolean;
  timestamp: string; // ISO string
  pointsEarned: number;
}

export interface GameMetadata {
  id: string;
  title: string;
  category: GameCategory;
  description: string;
  difficulty: GameDifficulty;
  estimatedTime: number; // in minutes
  iconName: string;
  badgeColor: string;
  bgGradient: string;
}

export interface GameComponentProps {
  onComplete: (stats: {
    score: number;
    accuracy?: number;
    reactionTime?: number;
    mistakes?: number;
    duration: number;
  }) => void;
  isPaused: boolean;
}

// LocalStorage Persistence Helpers
const STORAGE_KEY = 'focusglow_game_results';

export function getGameResults(): GameResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load game results from localStorage:', e);
    return [];
  }
}

export function saveGameResult(result: GameResult): GameResult[] {
  try {
    const current = getGameResults();
    const updated = [result, ...current];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save game result:', e);
    return [];
  }
}

export function getBestScore(gameId: string): number | null {
  const results = getGameResults().filter(r => r.gameId === gameId);
  if (results.length === 0) return null;
  return Math.max(...results.map(r => r.score));
}

export function getAggregateStats() {
  const results = getGameResults();
  if (results.length === 0) {
    return {
      totalGames: 0,
      bestScore: 0,
      avgAccuracy: 0,
      categoryCounts: {
        Memory: 0,
        Attention: 0,
        Education: 0,
        Reaction: 0,
        Logic: 0,
        Arcade: 0,
      }
    };
  }

  const totalGames = results.length;
  const bestScore = Math.max(...results.map(r => r.score));
  const totalAcc = results.reduce((acc, r) => acc + (r.accuracy || 0), 0);
  const avgAccuracy = Math.round(totalAcc / totalGames);

  const categoryCounts = {
    Memory: 0,
    Attention: 0,
    Education: 0,
    Reaction: 0,
    Logic: 0,
    Arcade: 0,
  };

  // We map gameId to category via basic mapping if needed
  return {
    totalGames,
    bestScore,
    avgAccuracy,
    categoryCounts
  };
}

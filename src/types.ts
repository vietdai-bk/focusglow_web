export type FocusState = 'Deep Focus' | 'Focusing' | 'Neutral' | 'Distracted';

export interface EEGData {
  alpha: number;
  beta: number;
  theta: number;
  timestamp: number;
}

export interface Task {
  id: number;
  name: string;
  pts: number;
  done: boolean;
  icon: string;
  category: 'Focus' | 'Routine' | 'Wellness';
}

export interface Pet {
  id: number;
  name: string;
  emoji: string;
  status: 'sleeping' | 'dancing' | 'eating' | 'playing' | 'idle';
  xp: number;
  level: number;
  unlocked: boolean;
  locked: boolean;
  stages: string[]; // Emojis representing progression (Egg, Baby, Mature, Legend)
  color: string;
  description: string;
  unlockCost?: number;
}

export interface ZooItem {
  id: string;
  name: string;
  type: 'food' | 'decor';
  icon: string;
  cost: number;
  xpGain?: number;
  description: string;
}

export interface BrainwaveStats {
  deepFocusPct: number;
  focusingPct: number;
  neutralPct: number;
  distractedPct: number;
}


import { create } from 'zustand';
import { DatabaseService, LevelProgressRecord, PlayerStatsRecord } from '../database/DatabaseService';

interface ProgressionState {
  stats: PlayerStatsRecord;
  levelsProgress: Record<string, LevelProgressRecord>;
  unlockedItems: string[];
  isLoaded: boolean;
  loadProgression: () => Promise<void>;
  addXp: (amount: number) => Promise<void>;
  recordLevelClear: (record: LevelProgressRecord) => Promise<void>;
  updateDailyStreak: () => Promise<void>;
  unlockItem: (itemId: string) => Promise<void>;
  getTotalStars: () => number;
  getHighestLevelCompleted: () => number;
}

export const useProgressionStore = create<ProgressionState>((set, get) => ({
  stats: {
    xp: 0,
    level: 1,
    coins: 100,
    hints: 5,
    undos: 10,
    currentStreak: 0,
    bestStreak: 0,
    lastPlayedDate: '',
    totalPuzzlesSolved: 0,
    totalArrowsCleared: 0,
    perfectLevelsCount: 0,
  },
  levelsProgress: {},
  unlockedItems: ['theme_minimal', 'skin_classic'],
  isLoaded: false,

  loadProgression: async () => {
    const [stats, levelsProgress, unlockedItems] = await Promise.all([
      DatabaseService.getPlayerStats(),
      DatabaseService.getLevelsProgress(),
      DatabaseService.getUnlockedItems(),
    ]);

    set({ stats, levelsProgress, unlockedItems, isLoaded: true });
  },

  addXp: async (amount: number) => {
    if (amount <= 0) return;
    const currentStats = get().stats;
    const newXp = currentStats.xp + amount;
    const newLevel = Math.max(1, Math.floor(Math.sqrt(newXp / 50)) + 1);

    const updated = {
      ...currentStats,
      xp: newXp,
      level: newLevel,
    };

    set({ stats: updated });
    await DatabaseService.savePlayerStats(updated);
  },

  recordLevelClear: async (record: LevelProgressRecord) => {
    const existing = get().levelsProgress[record.levelId];
    const isFirstClear = !existing;

    await DatabaseService.saveLevelProgress(record);
    const updatedProgress = await DatabaseService.getLevelsProgress();

    const currentStats = get().stats;
    const newPuzzlesSolved = isFirstClear
      ? currentStats.totalPuzzlesSolved + 1
      : currentStats.totalPuzzlesSolved;
    const newPerfect = record.stars === 3
      ? currentStats.perfectLevelsCount + 1
      : currentStats.perfectLevelsCount;

    const xpEarned = isFirstClear ? 50 : 15;
    const newXp = currentStats.xp + xpEarned;
    const newLevel = Math.max(1, Math.floor(Math.sqrt(newXp / 50)) + 1);

    const updatedStats: PlayerStatsRecord = {
      ...currentStats,
      totalPuzzlesSolved: newPuzzlesSolved,
      perfectLevelsCount: newPerfect,
      xp: newXp,
      level: newLevel,
    };

    set({
      levelsProgress: updatedProgress,
      stats: updatedStats,
    });

    await DatabaseService.savePlayerStats(updatedStats);
  },

  updateDailyStreak: async () => {
    const today = new Date().toISOString().split('T')[0];
    const currentStats = get().stats;

    if (currentStats.lastPlayedDate === today) {
      return; // Already checked in today
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    let newStreak = 1;

    if (currentStats.lastPlayedDate === yesterday) {
      newStreak = currentStats.currentStreak + 1;
    }

    const newBest = Math.max(currentStats.bestStreak, newStreak);
    const updated: PlayerStatsRecord = {
      ...currentStats,
      currentStreak: newStreak,
      bestStreak: newBest,
      lastPlayedDate: today,
    };

    set({ stats: updated });
    await DatabaseService.savePlayerStats(updated);
  },

  unlockItem: async (itemId: string) => {
    await DatabaseService.unlockItem(itemId);
    const items = await DatabaseService.getUnlockedItems();
    set({ unlockedItems: items });
  },

  getTotalStars: () => {
    return Object.values(get().levelsProgress).reduce((acc, l) => acc + l.stars, 0);
  },

  getHighestLevelCompleted: () => {
    const keys = Object.keys(get().levelsProgress);
    let max = 0;
    for (const key of keys) {
      if (key.startsWith('level_')) {
        const num = parseInt(key.replace('level_', ''), 10);
        if (!isNaN(num) && num > max) {
          max = num;
        }
      }
    }
    return max;
  },
}));

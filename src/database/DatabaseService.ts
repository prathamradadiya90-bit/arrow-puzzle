import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LevelProgressRecord {
  levelId: string;
  stars: number;
  bestTime: number;
  mistakes: number;
  score: number;
  completedAt: number;
}

export interface WalletTransactionRecord {
  id: string;
  amount: number;
  reason: string;
  timestamp: number;
}

export interface PlayerStatsRecord {
  xp: number;
  level: number;
  coins: number;
  hints: number;
  undos: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedDate: string;
  totalPuzzlesSolved: number;
  totalArrowsCleared: number;
  perfectLevelsCount: number;
}

export interface MissionRecord {
  id: string;
  title: string;
  description: string;
  progress: number;
  goal: number;
  rewardCoins: number;
  isClaimed: boolean;
  type: 'daily' | 'weekly';
  periodKey: string; // e.g. '2026-11-30' or '2026-W48'
}

/**
 * Universal Database & Persistence Service.
 * Uses AsyncStorage with atomic JSON schemas, guaranteeing reliable offline persistence
 * across Android, iOS, Web, and Jest test environments.
 */
export class DatabaseService {
  private static readonly KEYS = {
    PLAYER_STATS: '@arrow_escape/player_stats',
    LEVELS_PROGRESS: '@arrow_escape/levels_progress',
    WALLET_LEDGER: '@arrow_escape/wallet_ledger',
    INVENTORY: '@arrow_escape/inventory',
    MISSIONS: '@arrow_escape/missions',
    CUSTOM_LEVELS: '@arrow_escape/custom_levels',
    DAILY_HISTORY: '@arrow_escape/daily_history',
    SETTINGS: '@arrow_escape/settings',
    ACTIVE_GAME: '@arrow_escape/active_game',
  };

  /**
   * Loads player stats or returns initial defaults.
   */
  public static async getPlayerStats(): Promise<PlayerStatsRecord> {
    try {
      const json = await AsyncStorage.getItem(this.KEYS.PLAYER_STATS);
      if (json) {
        return JSON.parse(json);
      }
    } catch (e) {
      console.warn('Failed to load player stats', e);
    }

    return {
      xp: 0,
      level: 1,
      coins: 100, // Starter coins
      hints: 5,   // 5 free starter hints
      undos: 10,  // 10 free starter undos
      currentStreak: 0,
      bestStreak: 0,
      lastPlayedDate: '',
      totalPuzzlesSolved: 0,
      totalArrowsCleared: 0,
      perfectLevelsCount: 0,
    };
  }

  private static statsWriteQueue: Promise<void> = Promise.resolve();

  public static async savePlayerStats(stats: PlayerStatsRecord): Promise<void> {
    this.statsWriteQueue = this.statsWriteQueue.then(() =>
      AsyncStorage.setItem(this.KEYS.PLAYER_STATS, JSON.stringify(stats))
    );
    await this.statsWriteQueue;
  }

  /**
   * Atomically reads, transforms, and persists player stats using a serialized queue
   * so concurrent updates (e.g. progression XP + wallet coins) never clobber each other.
   */
  public static async updatePlayerStats(
    updater: (current: PlayerStatsRecord) => PlayerStatsRecord
  ): Promise<PlayerStatsRecord> {
    let result!: PlayerStatsRecord;
    this.statsWriteQueue = this.statsWriteQueue.then(async () => {
      const current = await this.getPlayerStats();
      result = updater(current);
      await AsyncStorage.setItem(this.KEYS.PLAYER_STATS, JSON.stringify(result));
    });
    await this.statsWriteQueue;
    return result;
  }

  /**
   * Levels progress map: levelId -> LevelProgressRecord
   */
  public static async getLevelsProgress(): Promise<Record<string, LevelProgressRecord>> {
    try {
      const json = await AsyncStorage.getItem(this.KEYS.LEVELS_PROGRESS);
      if (json) {
        return JSON.parse(json);
      }
    } catch (e) {
      console.warn('Failed to load levels progress', e);
    }
    return {};
  }

  public static async saveLevelProgress(record: LevelProgressRecord): Promise<void> {
    const all = await this.getLevelsProgress();
    const existing = all[record.levelId];

    // Keep best record
    all[record.levelId] = {
      levelId: record.levelId,
      stars: Math.max(existing?.stars || 0, record.stars),
      bestTime: existing ? Math.min(existing.bestTime, record.bestTime) : record.bestTime,
      mistakes: existing ? Math.min(existing.mistakes, record.mistakes) : record.mistakes,
      score: Math.max(existing?.score || 0, record.score),
      completedAt: record.completedAt,
    };

    await AsyncStorage.setItem(this.KEYS.LEVELS_PROGRESS, JSON.stringify(all));
  }

  /**
   * Wallet transactions ledger
   */
  public static async getWalletLedger(): Promise<WalletTransactionRecord[]> {
    try {
      const json = await AsyncStorage.getItem(this.KEYS.WALLET_LEDGER);
      if (json) {
        return JSON.parse(json);
      }
    } catch (e) {
      console.warn('Failed to load wallet ledger', e);
    }
    return [];
  }

  public static async recordTransaction(record: WalletTransactionRecord): Promise<void> {
    const ledger = await this.getWalletLedger();
    ledger.unshift(record);
    // Keep last 100 transactions
    if (ledger.length > 100) ledger.length = 100;
    await AsyncStorage.setItem(this.KEYS.WALLET_LEDGER, JSON.stringify(ledger));
  }

  /**
   * Inventory (unlocked themes, arrow skins)
   */
  public static async getUnlockedItems(): Promise<string[]> {
    try {
      const json = await AsyncStorage.getItem(this.KEYS.INVENTORY);
      if (json) {
        return JSON.parse(json);
      }
    } catch (e) {
      console.warn('Failed to load inventory', e);
    }
    // Default unlocked items: 'minimal' theme
    return ['theme_minimal', 'skin_classic'];
  }

  public static async unlockItem(itemId: string): Promise<void> {
    const items = await this.getUnlockedItems();
    if (!items.includes(itemId)) {
      items.push(itemId);
      await AsyncStorage.setItem(this.KEYS.INVENTORY, JSON.stringify(items));
    }
  }

  /**
   * Missions persistence
   */
  public static async getMissions(periodKey: string): Promise<MissionRecord[]> {
    try {
      const json = await AsyncStorage.getItem(`${this.KEYS.MISSIONS}_${periodKey}`);
      if (json) {
        return JSON.parse(json);
      }
    } catch (e) {
      console.warn('Failed to load missions', e);
    }
    return [];
  }

  public static async saveMissions(periodKey: string, missions: MissionRecord[]): Promise<void> {
    await AsyncStorage.setItem(`${this.KEYS.MISSIONS}_${periodKey}`, JSON.stringify(missions));
  }

  /**
   * Active mid-level game state persistence (Save & Resume)
   */
  public static async saveActiveGame(payload: { levelData: any; gameState: any }): Promise<void> {
    try {
      await AsyncStorage.setItem(this.KEYS.ACTIVE_GAME, JSON.stringify(payload));
    } catch (e) {
      console.warn('Failed to save active game', e);
    }
  }

  public static async loadActiveGame(): Promise<{ levelData: any; gameState: any } | null> {
    try {
      const json = await AsyncStorage.getItem(this.KEYS.ACTIVE_GAME);
      return json ? JSON.parse(json) : null;
    } catch (e) {
      console.warn('Failed to load active game', e);
      return null;
    }
  }

  public static async clearActiveGame(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.KEYS.ACTIVE_GAME);
    } catch (e) {
      console.warn('Failed to clear active game', e);
    }
  }
}

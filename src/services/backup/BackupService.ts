import AsyncStorage from '@react-native-async-storage/async-storage';
import { DatabaseService } from '../../database/DatabaseService';
import { useProgressionStore } from '../../stores/progressionStore';
import { useWalletStore } from '../../stores/walletStore';

export interface BackupPayload {
  version: number;
  timestamp: number;
  checksum: string;
  playerStats: any;
  levelsProgress: any;
  inventory: string[];
}

export class BackupService {
  public static readonly BACKUP_SCHEMA_VERSION = 1;

  /**
   * Simple hash checksum generator for backup integrity verification.
   */
  private static computeChecksum(dataStr: string): string {
    let hash = 0;
    for (let i = 0; i < dataStr.length; i++) {
      hash = (hash << 5) - hash + dataStr.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16);
  }

  /**
   * Exports an atomic snapshot of player progress.
   */
  public static async exportBackup(): Promise<string> {
    const [playerStats, levelsProgress, inventory] = await Promise.all([
      DatabaseService.getPlayerStats(),
      DatabaseService.getLevelsProgress(),
      DatabaseService.getUnlockedItems(),
    ]);

    const coreData = JSON.stringify({
      version: this.BACKUP_SCHEMA_VERSION,
      playerStats,
      levelsProgress,
      inventory,
    });
    const checksum = this.computeChecksum(coreData);

    const payload: BackupPayload = {
      version: this.BACKUP_SCHEMA_VERSION,
      timestamp: Date.now(),
      checksum,
      playerStats,
      levelsProgress,
      inventory,
    };

    return JSON.stringify(payload);
  }

  /**
   * Validates and imports a backup payload.
   */
  public static async importBackup(backupJson: string): Promise<{ success: boolean; message: string }> {
    try {
      const payload: BackupPayload = JSON.parse(backupJson);

      if (!payload.version || !payload.checksum || !payload.playerStats) {
        return { success: false, message: 'Invalid backup format.' };
      }

      if (payload.version !== this.BACKUP_SCHEMA_VERSION) {
        return { success: false, message: 'Unsupported backup version.' };
      }

      const coreData = JSON.stringify({
        version: payload.version,
        playerStats: payload.playerStats,
        levelsProgress: payload.levelsProgress,
        inventory: payload.inventory,
      });

      const verifiedChecksum = this.computeChecksum(coreData);
      if (verifiedChecksum !== payload.checksum) {
        return { success: false, message: 'Backup checksum mismatch: corrupted data.' };
      }

      // Restore to database
      await DatabaseService.savePlayerStats(payload.playerStats);
      for (const record of Object.values(payload.levelsProgress) as any[]) {
        await DatabaseService.saveLevelProgress(record);
      }
      for (const item of payload.inventory) {
        await DatabaseService.unlockItem(item);
      }

      // Reload in-memory stores
      await Promise.all([
        useWalletStore.getState().loadWallet(),
        useProgressionStore.getState().loadProgression(),
      ]);

      return { success: true, message: 'Progress restored successfully!' };
    } catch (e) {
      return { success: false, message: 'Failed to parse backup JSON.' };
    }
  }
}

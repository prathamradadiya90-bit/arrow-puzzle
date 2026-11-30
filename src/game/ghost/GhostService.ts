import AsyncStorage from '@react-native-async-storage/async-storage';
import { GhostMoveRecord, GhostReplayData } from '../../types/game';

const GHOST_STORAGE_PREFIX = '@arrow_escape/ghost_replay_';

export class GhostService {
  /**
   * Saves a personal best ghost replay for a level.
   */
  public static async saveGhostReplay(replay: GhostReplayData): Promise<void> {
    try {
      const existing = await this.getGhostReplay(replay.levelId);
      if (!existing || replay.totalTimeMs < existing.totalTimeMs) {
        // Only keep if faster than previous personal best
        await AsyncStorage.setItem(
          `${GHOST_STORAGE_PREFIX}${replay.levelId}`,
          JSON.stringify(replay)
        );
      }
    } catch (e) {
      console.warn('Failed to save ghost replay', e);
    }
  }

  /**
   * Retrieves personal best ghost replay for a level.
   */
  public static async getGhostReplay(levelId: string): Promise<GhostReplayData | null> {
    try {
      const json = await AsyncStorage.getItem(`${GHOST_STORAGE_PREFIX}${levelId}`);
      if (json) {
        return JSON.parse(json);
      }
    } catch (e) {
      console.warn('Failed to load ghost replay', e);
    }
    return null;
  }

  /**
   * Calculates time delta compared to ghost at a given move index.
   * Negative delta means player is faster (ahead of ghost).
   * Positive delta means player is slower (behind ghost).
   */
  public static calculateSplitDelta(
    ghostReplay: GhostReplayData,
    currentMoveIndex: number,
    currentElapsedMs: number
  ): { deltaMs: number; formatted: string; isAhead: boolean } {
    const ghostMove = ghostReplay.moves[currentMoveIndex];
    if (!ghostMove) {
      return { deltaMs: 0, formatted: '0.0s', isAhead: true };
    }

    const deltaMs = currentElapsedMs - ghostMove.timestampMs;
    const isAhead = deltaMs <= 0;
    const absSeconds = (Math.abs(deltaMs) / 1000).toFixed(1);
    const formatted = isAhead ? `-${absSeconds}s` : `+${absSeconds}s`;

    return { deltaMs, formatted, isAhead };
  }
}

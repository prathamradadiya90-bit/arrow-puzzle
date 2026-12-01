import AsyncStorage from '@react-native-async-storage/async-storage';
import { ArrowDefinition, LevelData } from '../../types/game';
import { LevelValidator } from '../validator/LevelValidator';

export interface CustomLevelRecord {
  id: string;
  name: string;
  width: number;
  height: number;
  arrows: ArrowDefinition[];
  createdAt: number;
  isSolvable: boolean;
  shareCode: string;
}

const STORAGE_KEY = '@arrow_escape/custom_levels_list';

export class CustomLevelService {
  /**
   * Generates a compact shareable alphanumeric code from level data.
   */
  public static encodeLevelToCode(level: {
    width: number;
    height: number;
    arrows: ArrowDefinition[];
  }): string {
    const compactArrows = level.arrows.map((a) => {
      const segs = a.segments.map((s) => `${s.x},${s.y}`).join('.');
      return `${a.direction[0]}_${segs}`;
    });
    const raw = `${level.width}x${level.height}:${compactArrows.join('-')}`;
    // Base64 encode for clean compact string
    if (typeof btoa !== 'undefined') {
      return btoa(raw);
    }
    return Buffer.from(raw).toString('base64');
  }

  /**
   * Decodes a share code back into playable level data.
   */
  public static decodeCodeToLevel(code: string): LevelData | null {
    try {
      const raw = typeof atob !== 'undefined'
        ? atob(code)
        : Buffer.from(code, 'base64').toString('utf-8');

      const [dimPart, arrowsPart] = raw.split(':');
      if (!dimPart || !arrowsPart) return null;

      const [widthStr, heightStr] = dimPart.split('x');
      const width = parseInt(widthStr, 10);
      const height = parseInt(heightStr, 10);
      if (!Number.isInteger(width) || !Number.isInteger(height) || width < 2 || height < 2 || width > 15 || height > 15) {
        return null;
      }

      const dirMap: Record<string, any> = {
        U: 'UP',
        D: 'DOWN',
        L: 'LEFT',
        R: 'RIGHT',
      };

      const arrowTokens = arrowsPart.split('-').filter(Boolean);
      if (arrowTokens.length === 0) return null;

      const arrows: ArrowDefinition[] = arrowTokens.map((token, idx) => {
        const [dirChar, segsStr] = token.split('_');
        if (!dirChar || !segsStr || !dirMap[dirChar]) {
          throw new Error('Invalid arrow token');
        }
        const segTokens = segsStr.split('.').filter(Boolean);
        const segments = segTokens.map((s) => {
          const [xStr, yStr] = s.split(',');
          const x = Number(xStr);
          const y = Number(yStr);
          if (!Number.isInteger(x) || !Number.isInteger(y)) {
            throw new Error('Invalid segment coordinate');
          }
          return { x, y };
        });
        const head = segments[segments.length - 1];
        return {
          id: `custom_${idx + 1}`,
          type: 'straight',
          head,
          segments,
          direction: dirMap[dirChar],
        };
      });

      const validation = LevelValidator.validateLevel(arrows, width, height);
      if (!validation.isValid) {
        return null;
      }

      return {
        metadata: {
          id: `custom_shared_${Date.now()}`,
          levelNumber: 1,
          title: 'Shared Challenge',
          mode: 'custom',
          difficulty: validation.difficulty,
          difficultyScore: validation.difficultyScore,
          seed: 0,
          width,
          height,
          arrowCount: arrows.length,
          solutionLength: arrows.length,
          initialLegalMovesCount: validation.initialLegalMoves,
          dependencyDepth: validation.dependencyDepth,
          specialMechanics: [],
          version: 1,
        },
        arrows,
      };
    } catch {
      return null;
    }
  }

  public static async getSavedCustomLevels(): Promise<CustomLevelRecord[]> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        return JSON.parse(json);
      }
    } catch (e) {
      console.warn('Failed to load custom levels', e);
    }
    return [];
  }

  public static async saveCustomLevel(record: CustomLevelRecord): Promise<void> {
    const list = await this.getSavedCustomLevels();
    const existingIdx = list.findIndex((l) => l.id === record.id);
    if (existingIdx !== -1) {
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  public static async deleteCustomLevel(id: string): Promise<void> {
    const list = await this.getSavedCustomLevels();
    const updated = list.filter((l) => l.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
}

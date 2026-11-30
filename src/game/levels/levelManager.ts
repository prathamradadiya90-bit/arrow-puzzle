import { DifficultyLevel, GameMode, LevelData } from '../../types/game';
import { TUTORIAL_LEVELS } from './tutorialLevels';
import { PuzzleGenerator } from '../generator/PuzzleGenerator';
import { BOARD_MASKS, getBoardMask } from '../shapes/boardMasks';

export interface ChapterInfo {
  number: number;
  title: string;
  subtitle: string;
  startLevel: number;
  endLevel: number;
  themeId: string;
  accentColor: string;
}

export const CHAPTERS: ChapterInfo[] = [
  {
    number: 1,
    title: 'First Escape',
    subtitle: 'Learn the fundamentals of arrow navigation',
    startLevel: 1,
    endLevel: 50,
    themeId: 'minimal',
    accentColor: '#635BDB',
  },
  {
    number: 2,
    title: 'Twisted Paths',
    subtitle: 'Master corner turns and multi-step arrows',
    startLevel: 51,
    endLevel: 100,
    themeId: 'ocean',
    accentColor: '#0EA5E9',
  },
  {
    number: 3,
    title: 'Hidden Patterns',
    subtitle: 'Decipher complex geometric configurations',
    startLevel: 101,
    endLevel: 150,
    themeId: 'forest',
    accentColor: '#10B981',
  },
  {
    number: 4,
    title: 'Color Kingdom',
    subtitle: 'Experience vibrant vibrant paths and sequences',
    startLevel: 151,
    endLevel: 200,
    themeId: 'sunset',
    accentColor: '#F59E0B',
  },
  {
    number: 5,
    title: 'Arrow Labyrinth',
    subtitle: 'Navigate deep multi-layer dependencies',
    startLevel: 201,
    endLevel: 250,
    themeId: 'dark_neon',
    accentColor: '#8B5CF6',
  },
  {
    number: 6,
    title: 'Neon Crossings',
    subtitle: 'High precision arrow intersections',
    startLevel: 251,
    endLevel: 300,
    themeId: 'cyberpunk',
    accentColor: '#EC4899',
  },
  {
    number: 7,
    title: 'Shape Odyssey',
    subtitle: 'Solve puzzles inside creative silhouettes',
    startLevel: 301,
    endLevel: 350,
    themeId: 'candy',
    accentColor: '#F43F5E',
  },
  {
    number: 8,
    title: 'Key Masters',
    subtitle: 'Unlock arrows with matching key pieces',
    startLevel: 351,
    endLevel: 400,
    themeId: 'gold',
    accentColor: '#EAB308',
  },
  {
    number: 9,
    title: 'Gravity Swirl',
    subtitle: 'Dynamic arrow paths with sharp turns',
    startLevel: 401,
    endLevel: 450,
    themeId: 'space',
    accentColor: '#3B82F6',
  },
  {
    number: 10,
    title: 'Brain Master',
    subtitle: 'The ultimate mid-journey cognitive challenge',
    startLevel: 451,
    endLevel: 500,
    themeId: 'crystal',
    accentColor: '#06B6D4',
  },
  {
    number: 11,
    title: 'Master Mind',
    subtitle: 'Deep branching puzzles for veteran thinkers',
    startLevel: 501,
    endLevel: 550,
    themeId: 'dark_neon',
    accentColor: '#A855F7',
  },
  {
    number: 12,
    title: 'Cosmic Arrows',
    subtitle: 'Celestial arrangements across expansive boards',
    startLevel: 551,
    endLevel: 600,
    themeId: 'space',
    accentColor: '#6366F1',
  },
  {
    number: 13,
    title: 'Midnight Maze',
    subtitle: 'Challenging corridors with limited openings',
    startLevel: 601,
    endLevel: 650,
    themeId: 'cyberpunk',
    accentColor: '#14B8A6',
  },
  {
    number: 14,
    title: 'Crystal Horizon',
    subtitle: 'Pristine logic and flawless execution',
    startLevel: 651,
    endLevel: 700,
    themeId: 'crystal',
    accentColor: '#38BDF8',
  },
  {
    number: 15,
    title: 'Quantum Flow',
    subtitle: 'High density arrow bottlenecks',
    startLevel: 701,
    endLevel: 750,
    themeId: 'dark_neon',
    accentColor: '#F472B6',
  },
  {
    number: 16,
    title: 'Emerald Forest',
    subtitle: 'Complex branches intertwining naturally',
    startLevel: 751,
    endLevel: 800,
    themeId: 'forest',
    accentColor: '#059669',
  },
  {
    number: 17,
    title: 'Cyber Citadel',
    subtitle: 'Multi-barrier defense logic',
    startLevel: 801,
    endLevel: 850,
    themeId: 'cyberpunk',
    accentColor: '#D946EF',
  },
  {
    number: 18,
    title: 'Golden Enigma',
    subtitle: 'Prestigious master puzzles',
    startLevel: 851,
    endLevel: 900,
    themeId: 'gold',
    accentColor: '#CA8A04',
  },
  {
    number: 19,
    title: 'Celestial Apex',
    subtitle: 'Legendary difficulty challenges',
    startLevel: 901,
    endLevel: 950,
    themeId: 'space',
    accentColor: '#4F46E5',
  },
  {
    number: 20,
    title: 'Endless Horizon',
    subtitle: 'The pinnacle of arrow mastery (Levels 951-1000)',
    startLevel: 951,
    endLevel: 1000,
    themeId: 'gold',
    accentColor: '#F59E0B',
  },
];

export class LevelManager {
  private static levelCache = new Map<number, LevelData>();

  /**
   * Retrieves chapter info for a given level number.
   */
  public static getChapterForLevel(levelNumber: number): ChapterInfo {
    const chapter = CHAPTERS.find(
      (c) => levelNumber >= c.startLevel && levelNumber <= c.endLevel
    );
    return chapter || CHAPTERS[CHAPTERS.length - 1];
  }

  /**
   * Retrieves level data for any level (1 through 1000+).
   */
  public static getLevel(levelNumber: number): LevelData {
    // 1. Handcrafted tutorial levels (1-20)
    if (levelNumber >= 1 && levelNumber <= TUTORIAL_LEVELS.length) {
      return TUTORIAL_LEVELS[levelNumber - 1];
    }

    // 2. Check memory cache
    if (this.levelCache.has(levelNumber)) {
      return this.levelCache.get(levelNumber)!;
    }

    // 3. Compute deterministic generation parameters
    const chapter = this.getChapterForLevel(levelNumber);
    const seed = levelNumber * 7919 + 1337;

    // Dimensions scale:
    // 21-100: 5x5
    // 101-250: 6x6
    // 251-450: 7x7
    // 451-650: 8x8
    // 651-850: 8x8 or 9x9
    // 851-1000: 9x9 or 10x10
    let width = 5;
    let height = 5;
    let targetArrows = 6;
    let difficulty: DifficultyLevel = 'easy';

    if (levelNumber <= 100) {
      width = 5;
      height = 5;
      targetArrows = 6 + Math.floor((levelNumber - 20) / 16);
      difficulty = 'easy';
    } else if (levelNumber <= 250) {
      width = 6;
      height = 6;
      targetArrows = 9 + Math.floor((levelNumber - 100) / 30);
      difficulty = 'normal';
    } else if (levelNumber <= 450) {
      width = 7;
      height = 7;
      targetArrows = 12 + Math.floor((levelNumber - 250) / 40);
      difficulty = 'medium';
    } else if (levelNumber <= 650) {
      width = 8;
      height = 8;
      targetArrows = 16 + Math.floor((levelNumber - 450) / 40);
      difficulty = 'hard';
    } else if (levelNumber <= 850) {
      width = 8;
      height = 8;
      targetArrows = 20 + Math.floor((levelNumber - 650) / 40);
      difficulty = 'expert';
    } else {
      width = 9;
      height = 9;
      targetArrows = 24 + Math.floor((levelNumber - 850) / 30);
      difficulty = 'master';
    }

    // Special mechanics per chapter
    const allowBent = levelNumber >= 50;
    const allowKeys = chapter.number >= 8 && levelNumber % 5 === 0;

    // Use board masks for Chapter 7 (Shape Odyssey)
    let boardMask = undefined;
    if (chapter.number === 7) {
      const maskKeys = Object.keys(BOARD_MASKS);
      const maskKey = maskKeys[(levelNumber - 301) % maskKeys.length];
      boardMask = BOARD_MASKS[maskKey];
      if (boardMask) {
        width = boardMask.width;
        height = boardMask.height;
      }
    }

    const generated = PuzzleGenerator.generate({
      seed,
      width,
      height,
      targetArrowCount: targetArrows,
      difficulty,
      boardMask,
      allowBent,
      allowKeys,
    });

    // Populate level metadata
    generated.metadata.id = `level_${levelNumber}`;
    generated.metadata.levelNumber = levelNumber;
    generated.metadata.chapterNumber = chapter.number;
    generated.metadata.title = `${chapter.title} ${levelNumber - chapter.startLevel + 1}`;

    this.levelCache.set(levelNumber, generated);
    return generated;
  }

  /**
   * Generates a deterministic daily challenge for a specific date (e.g. '2026-11-30').
   */
  public static getDailyChallenge(dateStr: string): LevelData {
    // Generate numeric seed from date string
    let seed = 0;
    for (let i = 0; i < dateStr.length; i++) {
      seed = (seed << 5) - seed + dateStr.charCodeAt(i);
      seed |= 0;
    }
    seed = Math.abs(seed);

    const generated = PuzzleGenerator.generate({
      seed,
      width: 7,
      height: 7,
      targetArrowCount: 14,
      allowBent: true,
      allowKeys: true,
    });

    generated.metadata.id = `daily_${dateStr}`;
    generated.metadata.title = `Daily Challenge (${dateStr})`;
    generated.metadata.mode = 'daily';

    return generated;
  }

  /**
   * Generates a deterministic puzzle for endless mode scaled by current streak.
   */
  public static getEndlessLevel(seed: number, streak: number): LevelData {
    const width = Math.min(9, 5 + Math.floor(streak / 5));
    const height = width;
    const targetArrows = Math.min(26, 6 + Math.floor(streak * 1.5));

    const generated = PuzzleGenerator.generate({
      seed,
      width,
      height,
      targetArrowCount: targetArrows,
      allowBent: streak >= 3,
      allowKeys: streak >= 7,
    });

    generated.metadata.id = `endless_${streak}_${seed}`;
    generated.metadata.title = `Endless Wave ${streak + 1}`;
    generated.metadata.mode = 'endless';

    return generated;
  }

  /**
   * Generates a puzzle for Shape Escape mode.
   */
  public static getShapeLevel(shapeName: string, seed: number = 42): LevelData {
    const mask = getBoardMask(shapeName) || BOARD_MASKS.heart;
    const generated = PuzzleGenerator.generate({
      seed,
      width: mask.width,
      height: mask.height,
      targetArrowCount: 10,
      boardMask: mask,
      allowBent: true,
    });

    generated.metadata.id = `shape_${shapeName}_${seed}`;
    generated.metadata.title = `${shapeName.charAt(0).toUpperCase() + shapeName.slice(1)} Escape`;
    generated.metadata.mode = 'shape';

    return generated;
  }
}

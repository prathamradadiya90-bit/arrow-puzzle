import { LevelData } from '../../types/game';
import { PuzzleGenerator } from '../generator/PuzzleGenerator';
import { MysteryArtworkService } from '../mystery/mysteryArtworks';

export interface DailyPackPuzzleItem {
  index: number;
  id: string;
  title: string;
  difficulty: 'easy' | 'normal' | 'hard' | 'mystery' | 'expert';
  rewardCoins: number;
  isMystery?: boolean;
}

export const DAILY_PACK_STRUCTURE: DailyPackPuzzleItem[] = [
  { index: 1, id: 'warmup', title: 'Morning Warm-up', difficulty: 'easy', rewardCoins: 30 },
  { index: 2, id: 'logic', title: 'Logic Maze', difficulty: 'normal', rewardCoins: 50 },
  { index: 3, id: 'hard', title: 'Brain Buster', difficulty: 'hard', rewardCoins: 75 },
  { index: 4, id: 'mystery', title: 'Picture Reveal', difficulty: 'mystery', rewardCoins: 100, isMystery: true },
  { index: 5, id: 'expert', title: 'Grandmaster Challenge', difficulty: 'expert', rewardCoins: 150 },
];

export class DailyPackManager {
  /**
   * Generates a deterministic daily puzzle item for a given date and puzzle index (1-5).
   */
  public static getDailyPackLevel(dateStr: string, puzzleIndex: number): LevelData {
    let dateSeed = 0;
    for (let i = 0; i < dateStr.length; i++) {
      dateSeed = (dateSeed << 5) - dateSeed + dateStr.charCodeAt(i);
      dateSeed |= 0;
    }
    dateSeed = Math.abs(dateSeed);
    const itemSeed = dateSeed * 10007 + puzzleIndex * 7919;

    const item = DAILY_PACK_STRUCTURE[puzzleIndex - 1] || DAILY_PACK_STRUCTURE[0];

    if (item.isMystery) {
      const artworks = MysteryArtworkService.getAllArtworks();
      const chosenArt = artworks[dateSeed % artworks.length];
      const mysteryPuzzle = MysteryArtworkService.generateMysteryPuzzle(chosenArt.id, itemSeed);
      mysteryPuzzle.metadata.title = `Daily Reveal: ${chosenArt.title}`;
      mysteryPuzzle.metadata.mode = 'daily_pack';
      return mysteryPuzzle;
    }

    let width = 5;
    let height = 5;
    let targetArrows = 6;

    if (item.difficulty === 'easy') {
      width = 5;
      height = 5;
      targetArrows = 6;
    } else if (item.difficulty === 'normal') {
      width = 6;
      height = 6;
      targetArrows = 10;
    } else if (item.difficulty === 'hard') {
      width = 7;
      height = 7;
      targetArrows = 15;
    } else if (item.difficulty === 'expert') {
      width = 8;
      height = 8;
      targetArrows = 20;
    }

    const level = PuzzleGenerator.generate({
      seed: itemSeed,
      width,
      height,
      targetArrowCount: targetArrows,
      allowBent: puzzleIndex >= 2,
      allowKeys: puzzleIndex >= 3,
    });

    level.metadata.id = `daily_pack_${dateStr}_p${puzzleIndex}`;
    level.metadata.title = `${item.title} (${dateStr})`;
    level.metadata.mode = 'daily_pack';

    return level;
  }
}

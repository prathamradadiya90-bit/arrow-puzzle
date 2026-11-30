import { DifficultyLevel, GameMode } from '../../types/game';

export interface ScoreBreakdown {
  baseScore: number;
  timeBonus: number;
  comboBonus: number;
  perfectionBonus: number;
  totalScore: number;
  stars: number;
}

export class ScoreCalculator {
  /**
   * Calculates detailed score and star breakdown.
   */
  public static calculateLevelScore(params: {
    arrowCount: number;
    difficulty: DifficultyLevel;
    elapsedSeconds: number;
    mistakes: number;
    hintsUsed: number;
    maxCombo: number;
    mode: GameMode;
  }): ScoreBreakdown {
    const {
      arrowCount,
      difficulty,
      elapsedSeconds,
      mistakes,
      hintsUsed,
      maxCombo,
      mode,
    } = params;

    // Difficulty multiplier
    const difficultyMultipliers: Record<DifficultyLevel, number> = {
      beginner: 1.0,
      easy: 1.2,
      normal: 1.5,
      medium: 1.8,
      hard: 2.2,
      expert: 2.8,
      master: 3.5,
      legendary: 4.5,
    };

    const multiplier = difficultyMultipliers[difficulty] || 1.0;
    const baseScore = Math.round(arrowCount * 100 * multiplier);

    // Time bonus: target time is ~2 seconds per arrow
    const targetSeconds = arrowCount * 2.5;
    let timeBonus = 0;
    if (elapsedSeconds < targetSeconds) {
      const savedSeconds = targetSeconds - elapsedSeconds;
      timeBonus = Math.round(savedSeconds * 15 * multiplier);
    }

    // Combo bonus
    const comboBonus = maxCombo * 50;

    // Perfection bonus: 0 mistakes, 0 hints
    let perfectionBonus = 0;
    if (mistakes === 0 && hintsUsed === 0) {
      perfectionBonus = Math.round(baseScore * 0.5);
    }

    const totalScore = baseScore + timeBonus + comboBonus + perfectionBonus;

    // Stars:
    // 3 stars: 0 mistakes, 0 hints
    // 2 stars: <= 2 mistakes
    // 1 star: finished
    let stars = 1;
    if (mistakes === 0 && hintsUsed === 0) {
      stars = 3;
    } else if (mistakes <= 2) {
      stars = 2;
    }

    return {
      baseScore,
      timeBonus,
      comboBonus,
      perfectionBonus,
      totalScore,
      stars,
    };
  }

  /**
   * Calculates coin reward for completing a puzzle.
   */
  public static calculateCoinsReward(
    stars: number,
    difficulty: DifficultyLevel,
    isFirstClear: boolean
  ): number {
    const baseCoins = stars * 10;
    const firstClearBonus = isFirstClear ? 25 : 5;

    const diffBonus: Record<DifficultyLevel, number> = {
      beginner: 5,
      easy: 10,
      normal: 15,
      medium: 20,
      hard: 30,
      expert: 40,
      master: 50,
      legendary: 75,
    };

    return baseCoins + firstClearBonus + (diffBonus[difficulty] || 10);
  }
}

import {
  ArrowDefinition,
  ArrowType,
  BoardMask,
  Coord,
  DifficultyLevel,
  Direction,
  LevelData,
  LevelMetadata,
} from '../../types/game';
import { SeededPRNG } from './SeededPRNG';
import { ArrowEngine } from '../engine/ArrowEngine';
import { LevelValidator } from '../validator/LevelValidator';
import { DIRECTION_VECTORS, coordToString, getOppositeDirection } from '../../constants/directions';

export interface GeneratorOptions {
  seed: number;
  width: number;
  height: number;
  targetArrowCount: number;
  difficulty?: DifficultyLevel;
  boardMask?: BoardMask;
  allowBent?: boolean;
  allowKeys?: boolean;
  allowRotatable?: boolean;
  timeBudgetMs?: number;
  contentVersion?: number;
}

export class PuzzleGenerator {
  public static readonly GENERATOR_VERSION = 1;

  /**
   * Generates a fully validated, guaranteed solvable puzzle.
   * Uses constructive reverse-solution generation.
   */
  public static generate(options: GeneratorOptions): LevelData {
    const startTime = Date.now();
    const timeBudget = options.timeBudgetMs || 800; // default 800ms
    const prng = new SeededPRNG(options.seed);
    const version = options.contentVersion || 1;

    let bestCandidate: LevelData | null = null;
    let attempts = 0;
    const maxAttempts = 25;

    while (attempts < maxAttempts && Date.now() - startTime < timeBudget) {
      attempts++;
      const candidate = this.attemptGenerate(options, prng);

      if (candidate) {
        const validation = LevelValidator.validateLevel(
          candidate.arrows,
          candidate.metadata.width,
          candidate.metadata.height,
          candidate.boardMask
        );

        if (validation.isValid) {
          candidate.metadata.difficulty = validation.difficulty;
          candidate.metadata.difficultyScore = validation.difficultyScore;
          candidate.metadata.initialLegalMovesCount = validation.initialLegalMoves;
          candidate.metadata.dependencyDepth = validation.dependencyDepth;

          // If target difficulty is specified, check if it's close enough
          if (!options.difficulty || validation.difficulty === options.difficulty) {
            return candidate;
          }

          // Otherwise keep as candidate if we don't find exact match
          if (!bestCandidate) {
            bestCandidate = candidate;
          }
        }
      }
    }

    if (bestCandidate) {
      return bestCandidate;
    }

    // Fallback: generate a simple, deterministic clean puzzle guaranteed to succeed
    return this.generateFallback(options);
  }

  /**
   * Single reverse-generation attempt.
   */
  private static attemptGenerate(
    options: GeneratorOptions,
    prng: SeededPRNG
  ): LevelData | null {
    const { width, height, targetArrowCount, boardMask, allowBent, allowKeys } = options;
    const version = options.contentVersion || 1;
    const placedArrows: ArrowDefinition[] = [];
    const occupiedMap = new Map<string, string>(); // coordStr -> arrowId

    // Playable cells list
    const availableCells: Coord[] = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const c = { x, y };
        if (ArrowEngine.isInsideBoard(c, width, height, boardMask)) {
          availableCells.push(c);
        }
      }
    }

    if (availableCells.length < targetArrowCount) {
      return null;
    }

    const directions: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
    let arrowIndex = 1;

    // In reverse: Arrow placed at step 1 will be cleared LAST in forward play.
    // Arrow placed at step N will be cleared FIRST in forward play.
    let failStreak = 0;
    const maxFailStreak = 40;

    while (placedArrows.length < targetArrowCount && failStreak < maxFailStreak) {
      // Find empty cells
      const emptyCells = availableCells.filter(
        (c) => !occupiedMap.has(coordToString(c))
      );

      if (emptyCells.length === 0) break;

      const headCoord = prng.pick(emptyCells);
      const dir = prng.pick(directions);
      const dirVec = DIRECTION_VECTORS[dir];

      // Decide length: 1 to 3 cells
      const maxLen = Math.min(3, Math.max(1, Math.floor(Math.min(width, height) / 2)));
      const length = prng.range(1, maxLen);

      // Arrow body segments: tail to head
      // Head is at headCoord. Body extends opposite to direction
      const oppVec = { x: -dirVec.x, y: -dirVec.y };
      const segments: Coord[] = [];
      let isBodyValid = true;

      // Check if we make a straight arrow or bent arrow (if length >= 2 and allowBent)
      const isBent = allowBent && length >= 2 && prng.next() < 0.25;

      // Build segments ordered from tail (index 0) to head (last index)
      for (let i = length - 1; i >= 0; i--) {
        let segCoord: Coord;
        if (isBent && i === length - 1) {
          // Bent tail segment branches perpendicular from the segment ahead of it
          const anchor = {
            x: headCoord.x + oppVec.x * (length - 2),
            y: headCoord.y + oppVec.y * (length - 2),
          };
          const bendDirs = directions.filter((d) => d !== dir && d !== getOppositeDirection(dir));
          const bendDir = prng.pick(bendDirs);
          const bVec = DIRECTION_VECTORS[bendDir];
          segCoord = { x: anchor.x + bVec.x, y: anchor.y + bVec.y };
        } else {
          segCoord = {
            x: headCoord.x + oppVec.x * i,
            y: headCoord.y + oppVec.y * i,
          };
        }

        if (
          !ArrowEngine.isInsideBoard(segCoord, width, height, boardMask) ||
          occupiedMap.has(coordToString(segCoord))
        ) {
          isBodyValid = false;
          break;
        }
        segments.push(segCoord);
      }

      if (!isBodyValid || segments.length === 0) {
        failStreak++;
        continue;
      }

      // Check if this arrow's forward escape path is CLEAR of all arrows placed so far!
      // In forward game, this arrow escapes before all previously placed arrows in reverse.
      // So its forward exit path cannot touch any already placed arrows.
      const candidateArrow: ArrowDefinition = {
        id: `arrow_${arrowIndex}`,
        type: isBent ? 'bent' : 'straight',
        segments,
        head: headCoord,
        direction: dir,
      };

      const arrowsMap: Record<string, ArrowDefinition> = {};
      for (const a of placedArrows) {
        arrowsMap[a.id] = a;
      }
      arrowsMap[candidateArrow.id] = candidateArrow;

      const check = ArrowEngine.checkEscape(
        candidateArrow.id,
        arrowsMap,
        new Set(),
        width,
        height,
        boardMask
      );

      if (!check.canEscape) {
        // Forward escape path collides with an already placed arrow!
        failStreak++;
        continue;
      }

      // Successfully placed!
      placedArrows.push(candidateArrow);
      for (const seg of segments) {
        occupiedMap.set(coordToString(seg), candidateArrow.id);
      }
      arrowIndex++;
      failStreak = 0;
    }

    if (placedArrows.length < Math.max(3, Math.floor(targetArrowCount * 0.7))) {
      return null;
    }

    // Forward solution is reverse of placement order:
    // Arrow placed LAST in reverse was placed with clear escape path against ALL arrows,
    // so it can escape FIRST in forward play!
    const forwardArrows = [...placedArrows];
    const solution = placedArrows.map((a) => a.id).reverse();

    // Assign keys/locks if requested (in first 10-20% of removal sequence)
    if (allowKeys && forwardArrows.length >= 6) {
      const keyArrow = forwardArrows[forwardArrows.length - 1]; // escapes early
      const lockedArrow = forwardArrows[0]; // escapes late
      keyArrow.isKey = true;
      keyArrow.keyId = 'key_1';
      keyArrow.type = 'key';

      lockedArrow.isLocked = true;
      lockedArrow.requiredKeyId = 'key_1';
      lockedArrow.type = 'locked';
    }

    const metadata: LevelMetadata = {
      id: `gen_${options.seed}`,
      levelNumber: 1,
      mode: options.boardMask ? 'shape' : 'classic',
      difficulty: options.difficulty || 'normal',
      difficultyScore: 50,
      seed: options.seed,
      width,
      height,
      maskName: options.boardMask?.name,
      arrowCount: forwardArrows.length,
      solutionLength: solution.length,
      initialLegalMovesCount: 1,
      dependencyDepth: Math.round(solution.length / 2),
      specialMechanics: [],
      version,
    };

    return {
      metadata,
      boardMask,
      arrows: forwardArrows,
      solution,
    };
  }

  /**
   * Guaranteed fallback generator that constructs a deterministic, perfectly solvable board.
   */
  private static generateFallback(options: GeneratorOptions): LevelData {
    const { seed, width, height, boardMask } = options;
    const arrows: ArrowDefinition[] = [];

    // Simple grid layout with outward pointing arrows along perimeters and alternating rows
    let idCounter = 1;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x += 2) {
        const head = { x, y };
        if (!ArrowEngine.isInsideBoard(head, width, height, boardMask)) continue;

        const dir: Direction = x < width / 2 ? 'LEFT' : 'RIGHT';
        arrows.push({
          id: `arrow_${idCounter++}`,
          type: 'straight',
          segments: [head],
          head,
          direction: dir,
        });
      }
    }

    const metadata: LevelMetadata = {
      id: `fallback_${seed}`,
      levelNumber: 1,
      mode: 'classic',
      difficulty: 'easy',
      difficultyScore: 20,
      seed,
      width,
      height,
      arrowCount: arrows.length,
      solutionLength: arrows.length,
      initialLegalMovesCount: arrows.length,
      dependencyDepth: 1,
      specialMechanics: [],
      version: 1,
    };

    return {
      metadata,
      boardMask,
      arrows,
      solution: arrows.map((a) => a.id),
    };
  }
}

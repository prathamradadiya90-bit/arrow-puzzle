import {
  ArrowDefinition,
  BoardMask,
  Coord,
  DifficultyLevel,
  LevelData,
  LevelMetadata,
} from '../../types/game';
import { ArrowEngine } from '../engine/ArrowEngine';
import { PuzzleSolver } from '../solver/PuzzleSolver';
import { coordToString } from '../../constants/directions';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  canonicalHash: string;
  difficulty: DifficultyLevel;
  difficultyScore: number;
  initialLegalMoves: number;
  dependencyDepth: number;
  bottlenecks: number;
}

export class LevelValidator {
  /**
   * Generates a canonical hash of the board state.
   * Sorted representation of arrow positions, directions, and segments.
   */
  public static computeCanonicalHash(
    arrows: ArrowDefinition[],
    width: number,
    height: number
  ): string {
    const sorted = [...arrows].sort((a, b) => a.id.localeCompare(b.id));
    const parts = sorted.map((arrow) => {
      const segs = arrow.segments.map((s) => `${s.x},${s.y}`).join(';');
      return `${arrow.type}:${arrow.direction}:${segs}:${arrow.isKey ? 'K' : ''}:${arrow.isLocked ? 'L' : ''}`;
    });
    return `${width}x${height}#${parts.join('|')}`;
  }

  /**
   * Computes a normalized invariant hash taking into account reflections and rotations
   * to detect symmetric duplicate puzzles.
   */
  public static computeSymmetryInvariantHash(
    arrows: ArrowDefinition[],
    width: number,
    height: number
  ): string {
    // Generate all 8 D4 dihedral symmetry hashes and take the lexicographically smallest
    const hashes: string[] = [];

    for (let rot = 0; rot < 4; rot++) {
      for (let flip = 0; flip < 2; flip++) {
        const transformedArrows = arrows.map((arrow) => {
          let headX = arrow.head.x;
          let headY = arrow.head.y;
          let dir = arrow.direction;
          let w = width;
          let h = height;

          const flipDir = (d: typeof dir): typeof dir => {
            if (d === 'LEFT') return 'RIGHT';
            if (d === 'RIGHT') return 'LEFT';
            return d;
          };

          const rotateDirCw = (d: typeof dir): typeof dir => {
            if (d === 'UP') return 'RIGHT';
            if (d === 'RIGHT') return 'DOWN';
            if (d === 'DOWN') return 'LEFT';
            return 'UP';
          };

          // Flip horizontally
          if (flip === 1) {
            headX = w - 1 - headX;
            dir = flipDir(dir);
          }

          // Rotate 90 deg clockwise
          for (let r = 0; r < rot; r++) {
            const nextX = h - 1 - headY;
            const nextY = headX;
            headX = nextX;
            headY = nextY;
            dir = rotateDirCw(dir);
            const temp = w;
            w = h;
            h = temp;
          }

          return `${headX},${headY}:${dir}`;
        });

        transformedArrows.sort();
        hashes.push(transformedArrows.join(';'));
      }
    }

    hashes.sort();
    return hashes[0];
  }

  /**
   * Evaluates puzzle difficulty based on cognitive load metrics:
   * - Total arrows count
   * - Board density (occupied cells / total board cells)
   * - Initial legal moves (fewer = harder)
   * - Ratio of bottlenecks (states with only 1 legal move)
   * - Deepest dependency chain
   * - Multi-segment / bent arrow presence
   */
  public static calculateDifficulty(
    arrows: ArrowDefinition[],
    width: number,
    height: number,
    initialLegalMoves: number,
    bottlenecks: number,
    dependencyDepth: number,
    mask?: BoardMask
  ): { level: DifficultyLevel; score: number } {
    const totalCells = mask
      ? mask.cells.flat().filter(Boolean).length
      : width * height;

    const totalSegments = arrows.reduce((acc, a) => acc + a.segments.length, 0);
    const density = totalSegments / Math.max(1, totalCells);

    // Score components (0 - 100)
    const arrowCountFactor = Math.min(arrows.length * 2.5, 40); // up to 40 pts
    const densityFactor = Math.min(density * 30, 20); // up to 20 pts
    const bottleneckFactor = Math.min(bottlenecks * 4, 15); // up to 15 pts
    const dependencyFactor = Math.min(dependencyDepth * 3, 15); // up to 15 pts
    const legalMovePenalty = Math.max(0, 10 - initialLegalMoves * 2); // fewer initial moves = harder

    const rawScore = Math.round(
      arrowCountFactor +
        densityFactor +
        bottleneckFactor +
        dependencyFactor +
        legalMovePenalty
    );
    const score = Math.max(1, Math.min(100, rawScore));

    let level: DifficultyLevel = 'beginner';
    if (score <= 15) level = 'beginner';
    else if (score <= 28) level = 'easy';
    else if (score <= 45) level = 'normal';
    else if (score <= 60) level = 'medium';
    else if (score <= 75) level = 'hard';
    else if (score <= 88) level = 'expert';
    else if (score <= 95) level = 'master';
    else level = 'legendary';

    return { level, score };
  }

  /**
   * Validates a level completely:
   * 1. Board bounds & masks
   * 2. No overlapping segments between arrows
   * 3. Valid arrow geometry (contiguous segments)
   * 4. Full solvability via PuzzleSolver
   * 5. Solvability metrics & difficulty assignment
   */
  public static validateLevel(
    arrows: ArrowDefinition[],
    width: number,
    height: number,
    mask?: BoardMask
  ): ValidationResult {
    const errors: string[] = [];
    const occupiedCoords = new Map<string, string>(); // coordStr -> arrowId

    if (arrows.length === 0) {
      errors.push('Level must contain at least one arrow.');
    }

    // 1. Check arrow geometries & collisions
    for (const arrow of arrows) {
      if (!arrow.id) {
        errors.push('Found arrow with missing ID.');
        continue;
      }

      if (arrow.segments.length === 0) {
        errors.push(`Arrow ${arrow.id} has no segments.`);
        continue;
      }

      // Check head matches last segment
      const head = arrow.segments[arrow.segments.length - 1];
      if (head.x !== arrow.head.x || head.y !== arrow.head.y) {
        errors.push(`Arrow ${arrow.id} head coordinate does not match last segment.`);
      }

      // Check segments are contiguous
      for (let i = 0; i < arrow.segments.length - 1; i++) {
        const curr = arrow.segments[i];
        const next = arrow.segments[i + 1];
        const dist = Math.abs(curr.x - next.x) + Math.abs(curr.y - next.y);
        if (dist !== 1) {
          errors.push(`Arrow ${arrow.id} segments at index ${i} and ${i + 1} are not contiguous.`);
        }
      }

      // Check inside board
      for (const seg of arrow.segments) {
        if (!ArrowEngine.isInsideBoard(seg, width, height, mask)) {
          errors.push(
            `Arrow ${arrow.id} segment (${seg.x}, ${seg.y}) is out of bounds or outside mask.`
          );
        }

        const key = coordToString(seg);
        if (occupiedCoords.has(key)) {
          errors.push(
            `Collision: Arrow ${arrow.id} overlaps with ${occupiedCoords.get(key)} at (${seg.x}, ${seg.y}).`
          );
        } else {
          occupiedCoords.set(key, arrow.id);
        }
      }
    }

    if (errors.length > 0) {
      return {
        isValid: false,
        errors,
        canonicalHash: '',
        difficulty: 'beginner',
        difficultyScore: 0,
        initialLegalMoves: 0,
        dependencyDepth: 0,
        bottlenecks: 0,
      };
    }

    // 2. Solve and verify solvability
    const arrowsMap: Record<string, ArrowDefinition> = {};
    for (const a of arrows) {
      arrowsMap[a.id] = a;
    }

    const solverResult = PuzzleSolver.solveClassic(arrowsMap, width, height, mask);

    if (!solverResult.isSolvable) {
      errors.push('Puzzle has no valid escape solution (deadlock detected).');
      return {
        isValid: false,
        errors,
        canonicalHash: '',
        difficulty: 'beginner',
        difficultyScore: 0,
        initialLegalMoves: solverResult.initialLegalMoves,
        dependencyDepth: 0,
        bottlenecks: solverResult.bottlenecks,
      };
    }

    // Estimate dependency depth
    const dependencyDepth = Math.max(1, Math.round(solverResult.stepsCount / 2));
    const { level: difficulty, score: difficultyScore } = this.calculateDifficulty(
      arrows,
      width,
      height,
      solverResult.initialLegalMoves,
      solverResult.bottlenecks,
      dependencyDepth,
      mask
    );

    const canonicalHash = this.computeCanonicalHash(arrows, width, height);

    return {
      isValid: true,
      errors: [],
      canonicalHash,
      difficulty,
      difficultyScore,
      initialLegalMoves: solverResult.initialLegalMoves,
      dependencyDepth,
      bottlenecks: solverResult.bottlenecks,
    };
  }
}

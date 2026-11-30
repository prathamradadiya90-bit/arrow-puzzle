import { PuzzleGenerator } from '../src/game/generator/PuzzleGenerator';
import { PuzzleSolver } from '../src/game/solver/PuzzleSolver';
import { LevelValidator } from '../src/game/validator/LevelValidator';
import { BOARD_MASKS } from '../src/game/shapes/boardMasks';

describe('Puzzle Generator & Solver Systems', () => {
  test('Reverse generator produces 100% solvable puzzles deterministically', () => {
    const seed = 12345;
    const levelData1 = PuzzleGenerator.generate({
      seed,
      width: 6,
      height: 6,
      targetArrowCount: 8,
    });

    const levelData2 = PuzzleGenerator.generate({
      seed,
      width: 6,
      height: 6,
      targetArrowCount: 8,
    });

    // Identical seeds produce identical puzzles
    expect(levelData1.arrows.length).toBe(levelData2.arrows.length);
    expect(levelData1.solution).toEqual(levelData2.solution);

    // Validate level
    const validation = LevelValidator.validateLevel(
      levelData1.arrows,
      levelData1.metadata.width,
      levelData1.metadata.height
    );

    expect(validation.isValid).toBe(true);
    expect(validation.errors.length).toBe(0);
  });

  test('Solver correctly clears solvable puzzle', () => {
    const levelData = PuzzleGenerator.generate({
      seed: 99999,
      width: 7,
      height: 7,
      targetArrowCount: 10,
    });

    const arrowsMap: Record<string, any> = {};
    for (const a of levelData.arrows) {
      arrowsMap[a.id] = a;
    }

    const solverResult = PuzzleSolver.solveClassic(
      arrowsMap,
      levelData.metadata.width,
      levelData.metadata.height
    );

    expect(solverResult.isSolvable).toBe(true);
    expect(solverResult.solution.length).toBe(levelData.arrows.length);
  });

  test('Generator works on custom board silhouettes (e.g. Heart)', () => {
    const heartMask = BOARD_MASKS.heart;
    expect(heartMask).toBeDefined();

    const levelData = PuzzleGenerator.generate({
      seed: 42,
      width: heartMask.width,
      height: heartMask.height,
      targetArrowCount: 7,
      boardMask: heartMask,
    });

    expect(levelData.arrows.length).toBeGreaterThan(0);

    const validation = LevelValidator.validateLevel(
      levelData.arrows,
      levelData.metadata.width,
      levelData.metadata.height,
      heartMask
    );

    expect(validation.isValid).toBe(true);
  });
});

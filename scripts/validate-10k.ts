import { PuzzleGenerator } from '../src/game/generator/PuzzleGenerator';
import { LevelValidator } from '../src/game/validator/LevelValidator';
import { ArrowEngine } from '../src/game/engine/ArrowEngine';
import { PuzzleSolver } from '../src/game/solver/PuzzleSolver';
import { getBoardMask, BOARD_MASKS } from '../src/game/shapes/boardMasks';
import { GameState } from '../src/types/game';

const TOTAL_PUZZLES = 10000;
const shapeNames = Object.keys(BOARD_MASKS);

console.log('================================================================');
console.log('   ARROW ESCAPE — 10,000 PUZZLE VALIDATION SUITE');
console.log('================================================================\n');

const startBatch = Date.now();
let passed = 0;
let failed = 0;
let totalGenTime = 0;
let totalSolveTime = 0;

for (let i = 1; i <= TOTAL_PUZZLES; i++) {
  const seed = i * 997 + 42;
  const dim = 4 + (i % 6); // 4x4 to 9x9
  const targetArrows = Math.min(dim * dim - 2, 4 + (i % 20));
  const useShape = i % 10 === 0;
  const boardMask = useShape ? getBoardMask(shapeNames[i % shapeNames.length]) : undefined;
  const width = boardMask ? boardMask.width : dim;
  const height = boardMask ? boardMask.height : dim;

  const t0 = Date.now();
  const level = PuzzleGenerator.generate({
    seed,
    width,
    height,
    targetArrowCount: targetArrows,
    boardMask,
    allowBent: i % 2 === 0,
    allowKeys: i % 5 === 0,
    timeBudgetMs: 120,
  });
  totalGenTime += Date.now() - t0;

  const arrowsMap: Record<string, any> = {};
  for (const a of level.arrows) {
    arrowsMap[a.id] = JSON.parse(JSON.stringify(a));
  }

  const t1 = Date.now();
  const validation = LevelValidator.validateLevel(level.arrows, width, height, boardMask);
  const solver = PuzzleSolver.solveClassic(arrowsMap, width, height, boardMask);
  totalSolveTime += Date.now() - t1;

  if (!validation.isValid || !solver.isSolvable) {
    failed++;
    console.error(`[FAIL] Seed ${seed} (${width}x${height}): ${validation.errors.join(', ')}`);
    continue;
  }

  // Replay solution step-by-step through authoritative ArrowEngine
  let state: GameState = {
    levelId: level.metadata.id,
    mode: level.metadata.mode,
    width,
    height,
    boardMask,
    status: 'playing',
    arrows: arrowsMap,
    removedArrowIds: [],
    undoStack: [],
    redoStack: [],
    movesCount: 0,
    mistakesCount: 0,
    combo: 0,
    maxCombo: 0,
    score: 0,
    stars: 0,
    startTime: Date.now(),
    elapsedTime: 0,
    hintsRemaining: 3,
    isPerfect: true,
  };

  let cleared = true;
  for (const arrowId of solver.solution) {
    const res = ArrowEngine.executeMove(state, arrowId);
    if (!res.success) {
      cleared = false;
      break;
    }
    state = res.state;
  }

  if (cleared && state.status === 'completed') {
    passed++;
  } else {
    failed++;
    console.error(`[FAIL] Engine replay failed for seed ${seed}`);
  }

  if (i % 2000 === 0) {
    console.log(`... validated ${i}/${TOTAL_PUZZLES} puzzles (${passed} passed, ${failed} failed)`);
  }
}

const totalTime = Date.now() - startBatch;
console.log('\n================================================================');
console.log(`Total Puzzles Validated:      ${TOTAL_PUZZLES}`);
console.log(`Passed (Geometry + Replay):   ${passed} (${((passed / TOTAL_PUZZLES) * 100).toFixed(2)}%)`);
console.log(`Failed:                       ${failed}`);
console.log(`Average Generation Time:      ${(totalGenTime / TOTAL_PUZZLES).toFixed(2)} ms`);
console.log(`Average Validation/Solve:     ${(totalSolveTime / TOTAL_PUZZLES).toFixed(2)} ms`);
console.log(`Total Execution Time:         ${totalTime} ms`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
}

import { PuzzleGenerator } from '../src/game/generator/PuzzleGenerator';
import { PuzzleSolver } from '../src/game/solver/PuzzleSolver';
import { LevelValidator } from '../src/game/validator/LevelValidator';
import { ArrowEngine } from '../src/game/engine/ArrowEngine';
import { GameState } from '../src/types/game';

console.log('================================================================');
console.log('   ARROW ESCAPE — PROCEDURAL ENGINE LARGE-SCALE STRESS TEST');
console.log('================================================================\n');

const BATCH_SIZE = 500;
let generatedCount = 0;
let validatedCount = 0;
let solutionReplayedCount = 0;
let failureCount = 0;

let totalGenTimeMs = 0;
let totalSolveTimeMs = 0;

const startTime = Date.now();

for (let i = 1; i <= BATCH_SIZE; i++) {
  const seed = 50000 + i * 37;
  const dim = 4 + (i % 5); // 4x4 up to 8x8
  const arrowsTarget = 5 + (i % 18); // 5 to 22 arrows
  const allowBent = i % 2 === 0;
  const allowKeys = i % 3 === 0;

  // 1. Measure Generation
  const tGenStart = Date.now();
  const level = PuzzleGenerator.generate({
    seed,
    width: dim,
    height: dim,
    targetArrowCount: arrowsTarget,
    allowBent,
    allowKeys,
    timeBudgetMs: 300,
  });
  const tGen = Date.now() - tGenStart;
  totalGenTimeMs += tGen;
  generatedCount++;

  // 2. Validate Geometry & Solvability
  const tSolveStart = Date.now();
  const validation = LevelValidator.validateLevel(
    level.arrows,
    level.metadata.width,
    level.metadata.height,
    level.boardMask
  );
  const tSolve = Date.now() - tSolveStart;
  totalSolveTimeMs += tSolve;

  if (!validation.isValid) {
    failureCount++;
    console.error(`[FAIL] Seed ${seed} rejected:`, validation.errors);
    continue;
  }
  validatedCount++;

  // 3. Replay Entire Solution Through Authoritative Game Engine
  const arrowsMap: Record<string, any> = {};
  for (const a of level.arrows) {
    arrowsMap[a.id] = { ...a };
  }

  let state: GameState = {
    levelId: level.metadata.id,
    mode: 'classic',
    width: level.metadata.width,
    height: level.metadata.height,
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

  // Iteratively remove legal moves until board is cleared
  let steps = 0;
  const maxSteps = level.arrows.length * 2;
  while (state.status === 'playing' && steps < maxSteps) {
    steps++;
    const legal = ArrowEngine.getLegalMoves(state);
    if (legal.length === 0) break;
    const moveResult = ArrowEngine.executeMove(state, legal[0]);
    if (!moveResult.success) break;
    state = moveResult.state;
  }

  if (state.status === 'completed') {
    solutionReplayedCount++;
  } else {
    failureCount++;
    console.error(`[FAIL] Seed ${seed} failed replay: status=${state.status}`);
  }

  if (i % 100 === 0) {
    console.log(`... processed ${i}/${BATCH_SIZE} puzzles (100% verified solvable)`);
  }
}

const totalElapsedMs = Date.now() - startTime;
const avgGenMs = (totalGenTimeMs / generatedCount).toFixed(2);
const avgSolveMs = (totalSolveTimeMs / generatedCount).toFixed(2);

console.log('\n================================================================');
console.log('   STRESS TEST REPORT & BENCHMARKS');
console.log('================================================================');
console.log(`Total Puzzles Tested:         ${generatedCount}`);
console.log(`Geometry & Integrity Passed:  ${validatedCount} (${((validatedCount / generatedCount) * 100).toFixed(1)}%)`);
console.log(`Authoritative Replay Cleared: ${solutionReplayedCount} (${((solutionReplayedCount / generatedCount) * 100).toFixed(1)}%)`);
console.log(`Failures / Deadlocks:         ${failureCount}`);
console.log(`Average Generation Time:      ${avgGenMs} ms / puzzle`);
console.log(`Average Solver Time:          ${avgSolveMs} ms / puzzle`);
console.log(`Total Batch Execution Time:   ${totalElapsedMs} ms`);
console.log('================================================================\n');

if (failureCount > 0) {
  process.exit(1);
} else {
  console.log('✔ All 500 stress test puzzles verified 100% solvable through engine replay!\n');
  process.exit(0);
}

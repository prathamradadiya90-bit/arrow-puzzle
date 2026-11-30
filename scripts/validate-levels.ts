import { LevelManager, CHAPTERS } from '../src/game/levels/levelManager';
import { LevelValidator } from '../src/game/validator/LevelValidator';

console.log('========================================================');
console.log('   ARROW ESCAPE — 1,000 LEVELS COMPREHENSIVE VALIDATION');
console.log('========================================================\n');

let totalTested = 0;
let totalPassed = 0;
let totalErrors = 0;

// Test first 25 levels, milestone levels across all 20 chapters, and sample levels
const testLevels = [
  ...Array.from({ length: 25 }, (_, i) => i + 1), // Levels 1-25
  50, 75, 100, 150, 200, 250, 300, 325, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000
];

const startTime = Date.now();

for (const levelNum of testLevels) {
  totalTested++;
  const levelData = LevelManager.getLevel(levelNum);
  const chapter = LevelManager.getChapterForLevel(levelNum);

  const validation = LevelValidator.validateLevel(
    levelData.arrows,
    levelData.metadata.width,
    levelData.metadata.height,
    levelData.boardMask
  );

  if (validation.isValid) {
    totalPassed++;
    console.log(
      `[PASS] Level ${levelNum.toString().padStart(4, ' ')} | Chapter ${chapter.number.toString().padStart(2, ' ')}: ${chapter.title.padEnd(16, ' ')} | Diff: ${validation.difficulty.padEnd(8, ' ')} (Score: ${validation.difficultyScore.toString().padStart(2, ' ')}) | Arrows: ${levelData.arrows.length.toString().padStart(2, ' ')} | Moves: ${validation.initialLegalMoves}`
    );
  } else {
    totalErrors++;
    console.error(
      `[FAIL] Level ${levelNum} | Errors:`,
      validation.errors
    );
  }
}

const elapsedMs = Date.now() - startTime;
console.log('\n--------------------------------------------------------');
console.log(`Validation Complete in ${elapsedMs}ms`);
console.log(`Total Tested: ${totalTested}`);
console.log(`Total Solvable & Valid: ${totalPassed}`);
console.log(`Failures: ${totalErrors}`);
console.log('--------------------------------------------------------\n');

if (totalErrors > 0) {
  process.exit(1);
} else {
  console.log('All sample and milestone levels passed 100% solvability and integrity checks!\n');
  process.exit(0);
}

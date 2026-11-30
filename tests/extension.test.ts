import { ArrowEngine } from '../src/game/engine/ArrowEngine';
import { PuzzleSolver } from '../src/game/solver/PuzzleSolver';
import { MysteryArtworkService } from '../src/game/mystery/mysteryArtworks';
import { RescueService } from '../src/game/rescue/rescueScenarios';
import { BossService } from '../src/game/boss/bossConfigs';
import { ComboManager } from '../src/game/combo/ComboManager';
import { BackupService } from '../src/services/backup/BackupService';
import { ArrowDefinition, GameState } from '../src/types/game';

describe('Advanced Extensions QA Suite', () => {
  test('Mystery Reveal Mode tracks revealed grid cells', () => {
    const artwork = MysteryArtworkService.getArtwork('art_kitten');
    expect(artwork).toBeDefined();

    const puzzle = MysteryArtworkService.generateMysteryPuzzle('art_kitten', 42);
    expect(puzzle.mysteryArtwork).toBeDefined();

    const arrowsMap: Record<string, any> = {};
    for (const a of puzzle.arrows) {
      arrowsMap[a.id] = a;
    }

    const state: GameState = {
      levelId: puzzle.metadata.id,
      mode: 'mystery',
      width: puzzle.metadata.width,
      height: puzzle.metadata.height,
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
      mysteryArtwork: artwork,
      revealedCells: [],
    };

    const legalMoves = ArrowEngine.getLegalMoves(state);
    expect(legalMoves.length).toBeGreaterThan(0);

    const firstMove = ArrowEngine.executeMove(state, legalMoves[0]);
    expect(firstMove.success).toBe(true);
    expect(firstMove.state.revealedCells?.length).toBeGreaterThan(0);
  });

  test('Rescue Escape Mode verifies safe escape for trapped character', () => {
    const scenario = RescueService.getScenario('rescue_kitten');
    expect(scenario).toBeDefined();

    const puzzle = RescueService.generateRescuePuzzle('rescue_kitten', 101);
    expect(puzzle.rescueObjective).toBeDefined();

    const arrowsMap: Record<string, any> = {};
    for (const a of puzzle.arrows) {
      arrowsMap[a.id] = a;
    }

    const solverResult = PuzzleSolver.solveRescue(
      arrowsMap,
      puzzle.metadata.width,
      puzzle.metadata.height,
      puzzle.rescueObjective!
    );

    expect(solverResult.isSolvable).toBe(true);
    expect(solverResult.rescueStep).toBeGreaterThanOrEqual(0);
  });

  test('Boss Battle reduces health and completes victory', () => {
    const boss = BossService.getAllBosses()[0]; // Gorgon Golem
    const bossLevel = BossService.generateBossLevel(boss);

    expect(bossLevel.bossConfig).toBeDefined();
    expect(bossLevel.bossConfig?.currentHealth).toBe(boss.maxHealth);

    const arrowsMap: Record<string, any> = {};
    for (const a of bossLevel.arrows) {
      arrowsMap[a.id] = a;
    }

    const state: GameState = {
      levelId: bossLevel.metadata.id,
      mode: 'boss',
      width: bossLevel.metadata.width,
      height: bossLevel.metadata.height,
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
      bossConfig: bossLevel.bossConfig,
    };

    const legal = ArrowEngine.getLegalMoves(state);
    expect(legal.length).toBeGreaterThan(0);

    const move = ArrowEngine.executeMove(state, legal[0]);
    expect(move.success).toBe(true);
    expect(move.state.bossConfig?.currentHealth).toBe(boss.maxHealth - 1);
  });

  test('Satisfying Combo System evaluates milestone tiers correctly', () => {
    const eval3 = ComboManager.evaluateCombo(3);
    expect(eval3.isMilestone).toBe(true);
    expect(eval3.tierInfo?.tier).toBe('nice');

    const eval5 = ComboManager.evaluateCombo(5);
    expect(eval5.isMilestone).toBe(true);
    expect(eval5.tierInfo?.tier).toBe('great');

    const eval10 = ComboManager.evaluateCombo(10);
    expect(eval10.isMilestone).toBe(true);
    expect(eval10.tierInfo?.tier).toBe('amazing');

    const eval15 = ComboManager.evaluateCombo(15);
    expect(eval15.isMilestone).toBe(true);
    expect(eval15.tierInfo?.tier).toBe('masterful');

    const eval25 = ComboManager.evaluateCombo(25);
    expect(eval25.isMilestone).toBe(true);
    expect(eval25.tierInfo?.tier).toBe('legendary');
  });

  test('Switch arrow rotates linked arrows upon activation', () => {
    const switchArrow: ArrowDefinition = {
      id: 'switch_1',
      type: 'switch',
      head: { x: 0, y: 1 },
      segments: [{ x: 0, y: 1 }],
      direction: 'LEFT',
      isSwitch: true,
      switchId: 'sw_gate',
    };

    const linkedArrow: ArrowDefinition = {
      id: 'linked_1',
      type: 'straight',
      head: { x: 2, y: 2 },
      segments: [{ x: 2, y: 2 }],
      direction: 'UP',
      switchId: 'sw_gate',
    };

    const state: GameState = {
      levelId: 'test_sw',
      mode: 'classic',
      width: 5,
      height: 5,
      status: 'playing',
      arrows: { switch_1: switchArrow, linked_1: linkedArrow },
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

    const move = ArrowEngine.executeMove(state, 'switch_1');
    expect(move.success).toBe(true);
    // Linked arrow should have rotated clockwise from UP to RIGHT
    expect(move.state.arrows['linked_1'].direction).toBe('RIGHT');
  });

  test('Smart Hint System provides multi-level assistance', () => {
    const a1: ArrowDefinition = {
      id: 'a1',
      type: 'straight',
      head: { x: 0, y: 0 },
      segments: [{ x: 0, y: 0 }],
      direction: 'UP',
    };
    const a2: ArrowDefinition = {
      id: 'a2',
      type: 'straight',
      head: { x: 1, y: 0 },
      segments: [{ x: 1, y: 0 }],
      direction: 'LEFT', // blocked by a1
    };

    const state: GameState = {
      levelId: 'test_hint',
      mode: 'classic',
      width: 4,
      height: 4,
      status: 'playing',
      arrows: { a1, a2 },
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

    // Level 1: Region hint
    const hintL1 = ArrowEngine.generateSmartHint(state, 1);
    expect(hintL1?.level).toBe(1);
    expect(hintL1?.region).toBeDefined();

    // Level 2: Exact arrow
    const hintL2 = ArrowEngine.generateSmartHint(state, 2);
    expect(hintL2?.level).toBe(2);
    expect(hintL2?.arrowId).toBe('a1');

    // Level 3: Blocker diagnostic on a2
    const hintL3 = ArrowEngine.generateSmartHint(state, 3, 'a2');
    expect(hintL3?.level).toBe(3);
    expect(hintL3?.blockerIds).toContain('a1');

    // Level 4: Sequence
    const hintL4 = ArrowEngine.generateSmartHint(state, 4);
    expect(hintL4?.level).toBe(4);
    expect(hintL4?.sequence?.length).toBeGreaterThan(0);
  });

  test('Frustration Detector flags repeated blocked taps and restarts', () => {
    const frustratedTaps = ArrowEngine.detectFrustration({
      blockedTapsCount: 4,
      restartsCount: 0,
      inactiveSeconds: 5,
    });
    expect(frustratedTaps.isFrustrated).toBe(true);

    const frustratedRestarts = ArrowEngine.detectFrustration({
      blockedTapsCount: 0,
      restartsCount: 3,
      inactiveSeconds: 5,
    });
    expect(frustratedRestarts.isFrustrated).toBe(true);

    const calmPlayer = ArrowEngine.detectFrustration({
      blockedTapsCount: 1,
      restartsCount: 0,
      inactiveSeconds: 10,
    });
    expect(calmPlayer.isFrustrated).toBe(false);
  });

  test('Backup Service exports snapshot and validates checksum on import', async () => {
    const backupJson = await BackupService.exportBackup();
    expect(typeof backupJson).toBe('string');
    expect(backupJson.length).toBeGreaterThan(0);

    const importResult = await BackupService.importBackup(backupJson);
    expect(importResult.success).toBe(true);

    // Corrupted checksum should fail safely
    const corrupted = backupJson.replace('"version":1', '"version":2');
    const failResult = await BackupService.importBackup(corrupted);
    expect(failResult.success).toBe(false);
  });
});

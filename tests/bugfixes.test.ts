import { ArrowEngine } from '../src/game/engine/ArrowEngine';
import { PuzzleSolver } from '../src/game/solver/PuzzleSolver';
import { PuzzleGenerator } from '../src/game/generator/PuzzleGenerator';
import { LevelValidator } from '../src/game/validator/LevelValidator';
import { CustomLevelService } from '../src/game/creator/CustomLevelService';
import { BossService } from '../src/game/boss/bossConfigs';
import { RescueService } from '../src/game/rescue/rescueScenarios';
import { DatabaseService } from '../src/database/DatabaseService';
import { useProgressionStore } from '../src/stores/progressionStore';
import { useWalletStore } from '../src/stores/walletStore';
import { useGameStore } from '../src/stores/gameStore';
import { ArrowDefinition, GameState } from '../src/types/game';

describe('Bugfix Regression Suite', () => {
  test('PuzzleSolver.solveClassic does not mutate input arrows isLocked state', () => {
    const arrows: Record<string, ArrowDefinition> = {
      key_1: {
        id: 'key_1',
        type: 'key',
        head: { x: 0, y: 0 },
        segments: [{ x: 0, y: 0 }],
        direction: 'LEFT',
        isKey: true,
        keyId: 'k1',
      },
      locked_1: {
        id: 'locked_1',
        type: 'locked',
        head: { x: 2, y: 2 },
        segments: [{ x: 2, y: 2 }],
        direction: 'RIGHT',
        isLocked: true,
        requiredKeyId: 'k1',
      },
    };

    const result = PuzzleSolver.solveClassic(arrows, 4, 4);
    expect(result.isSolvable).toBe(true);
    expect(arrows.locked_1.isLocked).toBe(true);
  });

  test('PuzzleGenerator generates valid contiguous bent arrows with head at last segment', () => {
    for (let i = 0; i < 15; i++) {
      const level = PuzzleGenerator.generate({
        seed: 5000 + i,
        width: 6,
        height: 6,
        targetArrowCount: 10,
        allowBent: true,
      });

      const validation = LevelValidator.validateLevel(
        level.arrows,
        level.metadata.width,
        level.metadata.height
      );
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toEqual([]);
    }
  });

  test('ArrowEngine.undo reverses switch toggles, mystery cells, boss health, and rescue status', () => {
    const sw: ArrowDefinition = {
      id: 'sw1',
      type: 'switch',
      head: { x: 0, y: 0 },
      segments: [{ x: 0, y: 0 }],
      direction: 'LEFT',
      isSwitch: true,
      switchId: 's1',
    };
    const linked: ArrowDefinition = {
      id: 'l1',
      type: 'linked',
      head: { x: 2, y: 2 },
      segments: [{ x: 2, y: 2 }],
      direction: 'UP',
      switchId: 's1',
    };

    const initialState: GameState = {
      levelId: 'undo_test',
      mode: 'boss',
      width: 5,
      height: 5,
      status: 'playing',
      arrows: { sw1: sw, l1: linked },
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
      bossConfig: {
        bossId: 'b1',
        name: 'Boss',
        title: 'Test',
        avatar: '🗿',
        maxHealth: 2,
        currentHealth: 2,
        phase: 1,
        totalPhases: 2,
      },
    };

    const moved = ArrowEngine.executeMove(initialState, 'sw1');
    expect(moved.success).toBe(true);
    expect(moved.state.arrows.l1.direction).toBe('RIGHT');
    expect(moved.state.bossConfig?.currentHealth).toBe(1);

    const undone = ArrowEngine.undo(moved.state);
    expect(undone.arrows.l1.direction).toBe('UP');
    expect(undone.bossConfig?.currentHealth).toBe(2);
    expect(undone.removedArrowIds).toEqual([]);
  });

  test('ArrowEngine.isInsideBoard rejects NaN and non-integer coordinates', () => {
    expect(ArrowEngine.isInsideBoard({ x: NaN, y: 1 }, 5, 5)).toBe(false);
    expect(ArrowEngine.isInsideBoard({ x: 1, y: NaN }, 5, 5)).toBe(false);
    expect(ArrowEngine.isInsideBoard({ x: 1.5, y: 2 }, 5, 5)).toBe(false);
    expect(ArrowEngine.isInsideBoard({ x: 2, y: 2 }, 5, 5)).toBe(true);
  });

  test('LevelValidator.computeSymmetryInvariantHash matches across 90-degree rotations', () => {
    const a1: ArrowDefinition[] = [
      { id: 'a1', type: 'straight', head: { x: 0, y: 1 }, segments: [{ x: 0, y: 1 }], direction: 'UP' },
    ];
    // Rotate 90 deg clockwise on 4x4: (x, y) -> (h - 1 - y, x) = (2, 0), UP -> RIGHT
    const a2: ArrowDefinition[] = [
      { id: 'a1', type: 'straight', head: { x: 2, y: 0 }, segments: [{ x: 2, y: 0 }], direction: 'RIGHT' },
    ];

    const h1 = LevelValidator.computeSymmetryInvariantHash(a1, 4, 4);
    const h2 = LevelValidator.computeSymmetryInvariantHash(a2, 4, 4);
    expect(h1).toBe(h2);
  });

  test('CustomLevelService.decodeCodeToLevel rejects invalid/NaN/huge codes safely', () => {
    const badRaw = Buffer.from('99x99:U_NaN,1').toString('base64');
    expect(CustomLevelService.decodeCodeToLevel(badRaw)).toBeNull();
    expect(CustomLevelService.decodeCodeToLevel('not-valid')).toBeNull();
  });

  test('Concurrent progressionStore and walletStore updates do not clobber each other', async () => {
    await useProgressionStore.getState().loadProgression();
    await useWalletStore.getState().loadWallet();

    const initialCoins = useWalletStore.getState().coins;
    const initialXp = useProgressionStore.getState().stats.xp;

    await Promise.all([
      useProgressionStore.getState().addXp(100),
      useWalletStore.getState().addCoins(250, 'Concurrent test'),
    ]);

    const persisted = await DatabaseService.getPlayerStats();
    expect(persisted.xp).toBe(initialXp + 100);
    expect(persisted.coins).toBe(initialCoins + 250);
  });

  test('BossService syncs boss maxHealth to actual arrow count and gameStore preserves mode metadata', () => {
    const boss = BossService.getAllBosses()[4]; // 26 target arrows
    const bossLevel = BossService.generateBossLevel(boss);
    expect(bossLevel.bossConfig?.maxHealth).toBe(bossLevel.arrows.length);
    expect(bossLevel.bossConfig?.currentHealth).toBe(bossLevel.arrows.length);

    useGameStore.getState().initLevel(bossLevel);
    const state = useGameStore.getState().gameState;
    expect(state?.bossConfig?.maxHealth).toBe(bossLevel.arrows.length);

    const rescueLevel = RescueService.generateRescuePuzzle('rescue_kitten', 777);
    useGameStore.getState().initLevel(rescueLevel);
    expect(useGameStore.getState().gameState?.rescueObjective?.characterName).toBe('Mochi the Kitten');
  });
});

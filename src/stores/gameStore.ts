import { create } from 'zustand';
import {
  Coord,
  GameState,
  HintResult,
  LevelData,
} from '../types/game';
import { ArrowEngine } from '../game/engine/ArrowEngine';
import { useWalletStore } from './walletStore';
import { useProgressionStore } from './progressionStore';
import { ScoreCalculator } from '../game/scoring/ScoreCalculator';
import { DatabaseService } from '../database/DatabaseService';

interface GameStoreState {
  levelData: LevelData | null;
  gameState: GameState | null;
  blockerHighlights: { arrowIds: string[]; coords: Coord[] };
  hintHighlight: HintResult | null;
  pathPreview: Coord[] | null;
  isAnimating: boolean;
  activeEscapingArrowId: string | null;
  escapingSweptPath: Coord[] | null;

  initLevel: (levelData: LevelData) => void;
  resumeSavedGame: () => Promise<boolean>;
  tapArrow: (arrowId: string) => {
    success: boolean;
    escaped: boolean;
    sweptPath: Coord[];
    blockers: string[];
  };
  finishEscapeAnimation: (arrowId: string) => void;
  rotateArrow: (arrowId: string) => boolean;
  reviveSurvival: () => void;
  undo: () => void;
  redo: () => void;
  restart: () => void;
  triggerHint: () => HintResult | null;
  togglePathPreview: (arrowId?: string) => void;
  clearHighlights: () => void;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  levelData: null,
  gameState: null,
  blockerHighlights: { arrowIds: [], coords: [] },
  hintHighlight: null,
  pathPreview: null,
  isAnimating: false,
  activeEscapingArrowId: null,
  escapingSweptPath: null,

  initLevel: (levelData: LevelData) => {
    const arrowsMap: Record<string, any> = {};
    for (const a of levelData.arrows) {
      // Clone arrow
      arrowsMap[a.id] = JSON.parse(JSON.stringify(a));
    }

    const state: GameState = {
      levelId: levelData.metadata.id,
      mode: levelData.metadata.mode,
      width: levelData.metadata.width,
      height: levelData.metadata.height,
      boardMask: levelData.boardMask,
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
      lives: levelData.metadata.mode === 'survival' ? 3 : undefined,
      rescueObjective: levelData.rescueObjective ? { ...levelData.rescueObjective } : undefined,
      mysteryArtwork: levelData.mysteryArtwork,
      revealedCells: levelData.mysteryArtwork ? [] : undefined,
      bossConfig: levelData.bossConfig ? { ...levelData.bossConfig } : undefined,
    };

    set({
      levelData,
      gameState: state,
      blockerHighlights: { arrowIds: [], coords: [] },
      hintHighlight: null,
      pathPreview: null,
      isAnimating: false,
      activeEscapingArrowId: null,
      escapingSweptPath: null,
    });
    DatabaseService.saveActiveGame({ levelData, gameState: state });
  },

  resumeSavedGame: async () => {
    const saved = await DatabaseService.loadActiveGame();
    if (!saved || !saved.levelData || !saved.gameState) return false;
    if (saved.gameState.status !== 'playing') return false;
    set({
      levelData: saved.levelData,
      gameState: saved.gameState,
      blockerHighlights: { arrowIds: [], coords: [] },
      hintHighlight: null,
      pathPreview: null,
      isAnimating: false,
      activeEscapingArrowId: null,
      escapingSweptPath: null,
    });
    return true;
  },

  tapArrow: (arrowId: string) => {
    const { gameState, isAnimating, levelData } = get();
    if (!gameState || gameState.status !== 'playing' || isAnimating) {
      return { success: false, escaped: false, sweptPath: [], blockers: [] };
    }

    // Clear previous hints
    set({ hintHighlight: null, pathPreview: null });

    const moveResult = ArrowEngine.executeMove(gameState, arrowId);

    if (!moveResult.success) {
      // Show blockers highlight & shake
      set({
        gameState: moveResult.state,
        blockerHighlights: {
          arrowIds: moveResult.blockerIds,
          coords: moveResult.blockerCoords,
        },
      });

      return {
        success: false,
        escaped: false,
        sweptPath: moveResult.sweptPath,
        blockers: moveResult.blockerIds,
      };
    }

    // Succeeded! Trigger smooth escape visual
    set({
      gameState: moveResult.state,
      blockerHighlights: { arrowIds: [], coords: [] },
      activeEscapingArrowId: arrowId,
      escapingSweptPath: moveResult.sweptPath,
      isAnimating: true,
    });

    // Check if level finished
    if (moveResult.state.status === 'completed' && levelData) {
      const elapsedSeconds = Math.max(1, Math.round((Date.now() - moveResult.state.startTime) / 1000));
      const scoreBreakdown = ScoreCalculator.calculateLevelScore({
        arrowCount: levelData.arrows.length,
        difficulty: levelData.metadata.difficulty,
        elapsedSeconds,
        mistakes: moveResult.state.mistakesCount,
        hintsUsed: 3 - moveResult.state.hintsRemaining,
        maxCombo: moveResult.state.maxCombo,
        mode: levelData.metadata.mode,
      });

      // Record in progression store
      useProgressionStore.getState().recordLevelClear({
        levelId: levelData.metadata.id,
        stars: scoreBreakdown.stars,
        bestTime: elapsedSeconds,
        mistakes: moveResult.state.mistakesCount,
        score: scoreBreakdown.totalScore,
        completedAt: Date.now(),
      });

      // Award coins
      const coinsEarned = ScoreCalculator.calculateCoinsReward(
        scoreBreakdown.stars,
        levelData.metadata.difficulty,
        true
      );
      useWalletStore
        .getState()
        .addCoins(coinsEarned, `Completed ${levelData.metadata.title || levelData.metadata.id}`);
      DatabaseService.clearActiveGame();
    } else {
      DatabaseService.saveActiveGame({ levelData, gameState: moveResult.state });
    }

    return {
      success: true,
      escaped: true,
      sweptPath: moveResult.sweptPath,
      blockers: [],
    };
  },

  finishEscapeAnimation: (arrowId: string) => {
    if (get().activeEscapingArrowId === arrowId) {
      set({
        isAnimating: false,
        activeEscapingArrowId: null,
        escapingSweptPath: null,
      });
    }
  },

  rotateArrow: (arrowId: string) => {
    const { gameState, isAnimating } = get();
    if (!gameState || gameState.status !== 'playing' || isAnimating) return false;
    const res = ArrowEngine.rotateArrow(gameState, arrowId, true);
    if (res.success) {
      set({
        gameState: res.state,
        blockerHighlights: { arrowIds: [], coords: [] },
        hintHighlight: null,
        pathPreview: null,
      });
      return true;
    }
    return false;
  },

  reviveSurvival: () => {
    const { gameState } = get();
    if (!gameState || gameState.status !== 'failed') return;
    set({
      gameState: {
        ...gameState,
        status: 'playing',
        lives: 1,
      },
      blockerHighlights: { arrowIds: [], coords: [] },
    });
  },

  undo: () => {
    const { gameState, isAnimating } = get();
    if (!gameState || isAnimating) return;

    const reverted = ArrowEngine.undo(gameState);
    set({
      gameState: reverted,
      blockerHighlights: { arrowIds: [], coords: [] },
      hintHighlight: null,
      pathPreview: null,
    });
    const ld = get().levelData;
    if (ld) DatabaseService.saveActiveGame({ levelData: ld, gameState: reverted });
  },

  redo: () => {
    const { gameState, isAnimating } = get();
    if (!gameState || isAnimating) return;

    const redone = ArrowEngine.redo(gameState);
    set({
      gameState: redone,
      blockerHighlights: { arrowIds: [], coords: [] },
      hintHighlight: null,
      pathPreview: null,
    });
    const ld = get().levelData;
    if (ld) DatabaseService.saveActiveGame({ levelData: ld, gameState: redone });
  },

  restart: () => {
    const { levelData } = get();
    if (!levelData) return;
    get().initLevel(levelData);
  },

  triggerHint: () => {
    const { gameState } = get();
    if (!gameState || gameState.status !== 'playing') return null;

    const hint = ArrowEngine.generateHint(gameState);
    if (hint) {
      set({
        hintHighlight: hint,
        pathPreview: hint.sweptPath,
        blockerHighlights: { arrowIds: [], coords: [] },
      });
    }
    return hint;
  },

  togglePathPreview: (arrowId?: string) => {
    const { gameState, pathPreview } = get();
    if (!gameState) return;

    if (pathPreview) {
      set({ pathPreview: null });
      return;
    }

    const targetId = arrowId || ArrowEngine.getLegalMoves(gameState)[0];
    if (targetId) {
      const check = ArrowEngine.checkEscape(
        targetId,
        gameState.arrows,
        new Set(gameState.removedArrowIds),
        gameState.width,
        gameState.height,
        gameState.boardMask
      );
      set({ pathPreview: check.sweptPath });
    }
  },

  clearHighlights: () => {
    set({
      blockerHighlights: { arrowIds: [], coords: [] },
      hintHighlight: null,
      pathPreview: null,
    });
  },
}));

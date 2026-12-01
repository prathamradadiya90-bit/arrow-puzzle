import {
  ArrowDefinition,
  BoardMask,
  Coord,
  Direction,
  EscapeCheckResult,
  GameMoveRecord,
  GameState,
  GameStatus,
  HintResult,
  RescueObjective,
  SmartHintLevel,
  SmartHintResult,
  COMBO_TIERS,
} from '../../types/game';
import {
  DIRECTION_VECTORS,
  coordInList,
  coordsEqual,
  coordToString,
  rotateDirection,
  stringToCoord,
} from '../../constants/directions';

export class ArrowEngine {
  /**
   * Builds a fast lookup map of active board cells to arrow IDs.
   */
  public static buildOccupiedCellsMap(
    arrows: Record<string, ArrowDefinition>,
    removedIds: Set<string>
  ): Map<string, string> {
    const occupied = new Map<string, string>();
    for (const arrow of Object.values(arrows)) {
      if (removedIds.has(arrow.id)) continue;
      for (const segment of arrow.segments) {
        occupied.set(coordToString(segment), arrow.id);
      }
    }
    return occupied;
  }

  /**
   * Checks whether a coordinate is within the board bounds and board mask.
   */
  public static isInsideBoard(
    coord: Coord,
    width: number,
    height: number,
    mask?: BoardMask
  ): boolean {
    if (!Number.isInteger(coord.x) || !Number.isInteger(coord.y)) {
      return false;
    }
    if (coord.x < 0 || coord.x >= width || coord.y < 0 || coord.y >= height) {
      return false;
    }
    if (mask && mask.cells[coord.y] && !mask.cells[coord.y][coord.x]) {
      return false; // Cell is masked out (void/hole in board)
    }
    return true;
  }

  /**
   * Rigorous swept-path simulation for an arrow attempting to exit.
   * Simulates the arrow advancing head-first step-by-step,
   * checking collisions with other arrows and board obstacles.
   */
  public static checkEscape(
    arrowId: string,
    arrows: Record<string, ArrowDefinition>,
    removedIds: Set<string>,
    width: number,
    height: number,
    mask?: BoardMask
  ): EscapeCheckResult {
    const arrow = arrows[arrowId];
    if (!arrow || removedIds.has(arrowId)) {
      return {
        canEscape: false,
        sweptPath: [],
        blockerIds: [],
        blockerCoords: [],
      };
    }

    if (arrow.isLocked) {
      return {
        canEscape: false,
        sweptPath: [],
        blockerIds: ['LOCKED'],
        blockerCoords: [arrow.head],
      };
    }

    const dirVector = DIRECTION_VECTORS[arrow.direction];
    const occupiedMap = this.buildOccupiedCellsMap(arrows, removedIds);

    // Current simulated positions of arrow segments: tail = index 0, head = last index
    let currentSegments: Coord[] = arrow.segments.map((s) => ({ ...s }));
    const sweptPath: Coord[] = [];
    const blockerIdsSet = new Set<string>();
    const blockerCoords: Coord[] = [];

    // Max steps safety limit to prevent infinite loops (max dimension * 2)
    const maxSteps = Math.max(width, height) * 3 + currentSegments.length;
    let step = 0;

    while (step < maxSteps) {
      step++;
      const currentHead = currentSegments[currentSegments.length - 1];
      const nextHead: Coord = {
        x: currentHead.x + dirVector.x,
        y: currentHead.y + dirVector.y,
      };

      // Add next head coordinate to swept path if it was inside board
      if (this.isInsideBoard(nextHead, width, height, mask)) {
        sweptPath.push(nextHead);
      }

      // Check collision: is nextHead occupied by ANOTHER arrow?
      const nextHeadKey = coordToString(nextHead);
      const occupyingArrowId = occupiedMap.get(nextHeadKey);

      if (occupyingArrowId && occupyingArrowId !== arrow.id) {
        // Collision with another arrow!
        blockerIdsSet.add(occupyingArrowId);
        blockerCoords.push(nextHead);
        return {
          canEscape: false,
          sweptPath,
          blockerIds: Array.from(blockerIdsSet),
          blockerCoords,
        };
      }

      // Advance arrow segments: snake-like head-first movement
      // New segments array:
      const newSegments: Coord[] = [];
      for (let i = 1; i < currentSegments.length; i++) {
        newSegments.push(currentSegments[i]);
      }
      newSegments.push(nextHead);

      currentSegments = newSegments;

      // Check if ALL segments of the arrow have exited the active board area
      const anySegmentInside = currentSegments.some((seg) =>
        this.isInsideBoard(seg, width, height, mask)
      );

      if (!anySegmentInside) {
        // Successfully exited the board completely without any collisions!
        return {
          canEscape: true,
          sweptPath,
          blockerIds: [],
          blockerCoords: [],
        };
      }
    }

    // If max steps reached without fully exiting, consider blocked
    return {
      canEscape: false,
      sweptPath,
      blockerIds: Array.from(blockerIdsSet),
      blockerCoords,
    };
  }

  /**
   * Returns all arrow IDs that can legally escape in the current state.
   */
  public static getLegalMoves(state: GameState): string[] {
    const removedSet = new Set(state.removedArrowIds);
    const legal: string[] = [];

    for (const arrow of Object.values(state.arrows)) {
      if (removedSet.has(arrow.id)) continue;
      if (arrow.isLocked) continue;

      // Mode-specific checks (e.g. Color Escape order)
      if (state.mode === 'color' && arrow.orderIndex !== undefined) {
        // Check if there is any remaining arrow with a lower orderIndex
        const hasLowerOrderRemaining = Object.values(state.arrows).some(
          (other) =>
            !removedSet.has(other.id) &&
            other.orderIndex !== undefined &&
            other.orderIndex < arrow.orderIndex!
        );
        if (hasLowerOrderRemaining) continue;
      }

      const check = this.checkEscape(
        arrow.id,
        state.arrows,
        removedSet,
        state.width,
        state.height,
        state.boardMask
      );

      if (check.canEscape) {
        legal.push(arrow.id);
      }
    }

    return legal;
  }

  /**
   * Executes a move atomically, returning updated state and metadata.
   */
  public static executeMove(
    state: GameState,
    arrowId: string
  ): {
    success: boolean;
    state: GameState;
    sweptPath: Coord[];
    blockerIds: string[];
    blockerCoords: Coord[];
    unlockedArrowIds?: string[];
  } {
    const arrow = state.arrows[arrowId];
    if (!arrow || state.removedArrowIds.includes(arrowId) || state.status !== 'playing') {
      return {
        success: false,
        state,
        sweptPath: [],
        blockerIds: [],
        blockerCoords: [],
      };
    }

    const removedSet = new Set(state.removedArrowIds);

    // Color mode rule check
    if (state.mode === 'color' && arrow.orderIndex !== undefined) {
      const hasLowerOrder = Object.values(state.arrows).some(
        (other) =>
          !removedSet.has(other.id) &&
          other.orderIndex !== undefined &&
          other.orderIndex < arrow.orderIndex!
      );
      if (hasLowerOrder) {
        return {
          success: false,
          state: {
            ...state,
            mistakesCount: state.mistakesCount + 1,
            combo: 0,
            isPerfect: false,
          },
          sweptPath: [],
          blockerIds: ['WRONG_COLOR_ORDER'],
          blockerCoords: [arrow.head],
        };
      }
    }

    const escapeResult = this.checkEscape(
      arrowId,
      state.arrows,
      removedSet,
      state.width,
      state.height,
      state.boardMask
    );

    if (!escapeResult.canEscape) {
      // Move failed: player tapped a blocked arrow
      const newMistakes = state.mistakesCount + 1;
      let newLives = state.lives;
      let newStatus: GameStatus = state.status;

      if (state.mode === 'survival' && newLives !== undefined) {
        newLives -= 1;
        if (newLives <= 0) {
          newStatus = 'failed';
        }
      }

      const updatedState: GameState = {
        ...state,
        mistakesCount: newMistakes,
        combo: 0,
        isPerfect: false,
        lives: newLives,
        status: newStatus,
      };

      return {
        success: false,
        state: updatedState,
        sweptPath: escapeResult.sweptPath,
        blockerIds: escapeResult.blockerIds,
        blockerCoords: escapeResult.blockerCoords,
      };
    }

    // Move succeeded!
    const newRemovedIds = [...state.removedArrowIds, arrowId];
    const newCombo = state.combo + 1;
    const newMaxCombo = Math.max(state.maxCombo, newCombo);
    const comboMultiplier = Math.min(newCombo, 5);
    const moveScore = 100 * comboMultiplier;

    // Check combo tier
    const matchingTier = COMBO_TIERS.slice()
      .reverse()
      .find((t) => newCombo >= t.threshold);
    const activeComboTier = matchingTier ? matchingTier.label : undefined;

    // Check if arrow unlocks any locked arrows (if arrow is a key)
    const unlockedArrowIds: string[] = [];
    const toggledSwitches: string[] = [];
    const updatedArrows = { ...state.arrows };

    if (arrow.isKey && arrow.keyId) {
      for (const target of Object.values(updatedArrows)) {
        if (target.isLocked && target.requiredKeyId === arrow.keyId) {
          updatedArrows[target.id] = {
            ...target,
            isLocked: false,
          };
          unlockedArrowIds.push(target.id);
        }
      }
    }

    // Check if arrow is a switch (rotates / toggles linked arrows)
    if (arrow.isSwitch && arrow.switchId) {
      toggledSwitches.push(arrow.switchId);
      for (const target of Object.values(updatedArrows)) {
        if (target.switchId === arrow.switchId && target.id !== arrow.id) {
          updatedArrows[target.id] = {
            ...target,
            direction: rotateDirection(target.direction, true),
          };
        }
      }
    }

    // Mystery mode: track revealed grid cells beneath removed arrow
    const newlyRevealedCoords = arrow.segments.map((s) => coordToString(s));
    const updatedRevealedCells = Array.from(
      new Set([...(state.revealedCells || []), ...newlyRevealedCoords])
    );

    // Boss mode: track health reduction and phase progression
    const updatedBossConfig = state.bossConfig
      ? (() => {
          const nextHealth = Math.max(0, state.bossConfig.currentHealth - 1);
          const ratio = state.bossConfig.maxHealth > 0 ? nextHealth / state.bossConfig.maxHealth : 0;
          const nextPhase = Math.min(
            state.bossConfig.totalPhases,
            Math.max(1, Math.ceil((1 - ratio) * state.bossConfig.totalPhases) || 1)
          );
          return {
            ...state.bossConfig,
            currentHealth: nextHealth,
            phase: nextPhase,
          };
        })()
      : undefined;

    const totalActiveArrows = Object.keys(state.arrows).length;
    let isCompleted = newRemovedIds.length >= totalActiveArrows;

    // Rescue mode check: if rescue objective is now clear to exit
    let updatedRescueObjective = state.rescueObjective
      ? { ...state.rescueObjective }
      : undefined;
    let triggeredRescue = false;

    if (updatedRescueObjective && !updatedRescueObjective.isRescued) {
      const rescueCheck = this.checkRescueEscape({
        ...state,
        arrows: updatedArrows,
        removedArrowIds: newRemovedIds,
      });

      if (rescueCheck.canEscape) {
        updatedRescueObjective.isRescued = true;
        updatedRescueObjective.sweptPath = rescueCheck.sweptPath;
        isCompleted = true; // Rescue achieved!
        triggeredRescue = true;
      }
    }

    const moveRecord: GameMoveRecord = {
      arrowId,
      arrow,
      moveIndex: state.movesCount,
      timestamp: Date.now(),
      escaped: true,
      unlockedArrows: unlockedArrowIds.length > 0 ? unlockedArrowIds : undefined,
      toggledSwitches: toggledSwitches.length > 0 ? toggledSwitches : undefined,
      isRescueEscape: triggeredRescue || undefined,
    };

    // Star calculation:
    // 3 stars: 0 mistakes, 0 hints used
    // 2 stars: <= 2 mistakes
    // 1 star: completed
    let stars = 1;
    if (state.mistakesCount === 0 && state.isPerfect) {
      stars = 3;
    } else if (state.mistakesCount <= 2) {
      stars = 2;
    }

    const nextState: GameState = {
      ...state,
      arrows: updatedArrows,
      removedArrowIds: newRemovedIds,
      undoStack: [...state.undoStack, moveRecord],
      redoStack: [],
      movesCount: state.movesCount + 1,
      combo: newCombo,
      maxCombo: newMaxCombo,
      score: state.score + moveScore,
      stars: isCompleted ? stars : state.stars,
      status: isCompleted ? 'completed' : 'playing',
      revealedCells: updatedRevealedCells,
      bossConfig: updatedBossConfig,
      rescueObjective: updatedRescueObjective,
      activeComboTier,
    };

    return {
      success: true,
      state: nextState,
      sweptPath: escapeResult.sweptPath,
      blockerIds: [],
      blockerCoords: [],
      unlockedArrowIds,
    };
  }

  /**
   * Reverts the most recent move.
   */
  public static undo(state: GameState): GameState {
    if (state.undoStack.length === 0) {
      return state;
    }

    const lastMove = state.undoStack[state.undoStack.length - 1];
    const newUndoStack = state.undoStack.slice(0, -1);
    const newRemovedIds = state.removedArrowIds.filter((id) => id !== lastMove.arrowId);

    // Re-lock arrows that were unlocked by this move
    const updatedArrows = { ...state.arrows };
    if (lastMove.unlockedArrows) {
      for (const unlockedId of lastMove.unlockedArrows) {
        if (updatedArrows[unlockedId]) {
          updatedArrows[unlockedId] = {
            ...updatedArrows[unlockedId],
            isLocked: true,
          };
        }
      }
    }

    // Reverse switch toggles (rotate linked arrows counter-clockwise)
    if (lastMove.toggledSwitches) {
      for (const switchId of lastMove.toggledSwitches) {
        for (const target of Object.values(updatedArrows)) {
          if (target.switchId === switchId && target.id !== lastMove.arrowId) {
            updatedArrows[target.id] = {
              ...target,
              direction: rotateDirection(target.direction, false),
            };
          }
        }
      }
    }

    // Recompute revealedCells for Mystery mode
    const updatedRevealedCells = state.mysteryArtwork
      ? Array.from(
          new Set(
            newRemovedIds.flatMap((id) =>
              (updatedArrows[id]?.segments || []).map((s) => coordToString(s))
            )
          )
        )
      : state.revealedCells;

    // Restore boss health if in Boss mode
    const updatedBossConfig = state.bossConfig
      ? {
          ...state.bossConfig,
          currentHealth: Math.min(state.bossConfig.maxHealth, state.bossConfig.currentHealth + 1),
        }
      : undefined;

    // Revert rescue status if this move triggered the rescue
    const updatedRescueObjective = state.rescueObjective
      ? {
          ...state.rescueObjective,
          isRescued: lastMove.isRescueEscape ? false : state.rescueObjective.isRescued,
          sweptPath: lastMove.isRescueEscape ? undefined : state.rescueObjective.sweptPath,
        }
      : undefined;

    return {
      ...state,
      status: 'playing',
      arrows: updatedArrows,
      removedArrowIds: newRemovedIds,
      undoStack: newUndoStack,
      redoStack: [...state.redoStack, lastMove],
      movesCount: Math.max(0, state.movesCount - 1),
      combo: 0,
      isPerfect: false,
      revealedCells: updatedRevealedCells,
      bossConfig: updatedBossConfig,
      rescueObjective: updatedRescueObjective,
    };
  }

  /**
   * Re-applies a previously undone move.
   */
  public static redo(state: GameState): GameState {
    if (state.redoStack.length === 0) {
      return state;
    }

    const nextMove = state.redoStack[state.redoStack.length - 1];
    const newRedoStack = state.redoStack.slice(0, -1);

    const result = this.executeMove(state, nextMove.arrowId);
    if (!result.success) {
      return state;
    }

    return {
      ...result.state,
      redoStack: newRedoStack,
    };
  }

  /**
   * Resets the level to initial state.
   */
  public static restart(initialState: GameState): GameState {
    return {
      ...initialState,
      status: 'playing',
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
      isPerfect: true,
      hintsRemaining: initialState.hintsRemaining,
      revealedCells: initialState.mysteryArtwork ? [] : undefined,
      rescueObjective: initialState.rescueObjective
        ? { ...initialState.rescueObjective, isRescued: false, sweptPath: undefined }
        : undefined,
      bossConfig: initialState.bossConfig
        ? { ...initialState.bossConfig, currentHealth: initialState.bossConfig.maxHealth, phase: 1 }
        : undefined,
    };
  }

  /**
   * Rotates a designated rotatable arrow 90 degrees clockwise.
   */
  public static rotateArrow(
    state: GameState,
    arrowId: string,
    clockwise: boolean = true
  ): { success: boolean; state: GameState; reason?: string } {
    const arrow = state.arrows[arrowId];
    if (!arrow || !arrow.canRotate || state.removedArrowIds.includes(arrowId)) {
      return { success: false, state, reason: 'Arrow cannot be rotated' };
    }

    // Determine new direction
    const order: Direction[] = ['UP', 'RIGHT', 'DOWN', 'LEFT'];
    const currentIdx = order.indexOf(arrow.direction);
    const delta = clockwise ? 1 : -1;
    const newDirection = order[(currentIdx + delta + 4) % 4];

    // For straight arrows, rotating around head:
    // Tail is recalculated based on length
    const dirVector = DIRECTION_VECTORS[newDirection];
    const length = arrow.segments.length;
    const newSegments: Coord[] = [];

    for (let i = length - 1; i >= 0; i--) {
      newSegments.unshift({
        x: arrow.head.x - dirVector.x * (length - 1 - i),
        y: arrow.head.y - dirVector.y * (length - 1 - i),
      });
    }

    // Validate that new coordinates do not overlap another active arrow or go out of bounds
    const occupiedMap = this.buildOccupiedCellsMap(
      state.arrows,
      new Set(state.removedArrowIds)
    );

    for (const seg of newSegments) {
      if (!this.isInsideBoard(seg, state.width, state.height, state.boardMask)) {
        return { success: false, state, reason: 'Rotation would push arrow outside board' };
      }
      const occId = occupiedMap.get(coordToString(seg));
      if (occId && occId !== arrow.id) {
        return { success: false, state, reason: 'Rotation blocked by another arrow' };
      }
    }

    const updatedArrow: ArrowDefinition = {
      ...arrow,
      direction: newDirection,
      segments: newSegments,
      rotationSteps: ((arrow.rotationSteps || 0) + (clockwise ? 1 : 3)) % 4,
    };

    return {
      success: true,
      state: {
        ...state,
        arrows: {
          ...state.arrows,
          [arrowId]: updatedArrow,
        },
        movesCount: state.movesCount + 1,
      },
    };
  }

  /**
   * Generates a hint recommending the next best legal move.
   */
  public static generateHint(state: GameState): HintResult | null {
    const legalMoves = this.getLegalMoves(state);
    if (legalMoves.length === 0) {
      return null;
    }

    // Prioritize keys if any key is removable
    const keyMove = legalMoves.find((id) => state.arrows[id].isKey);
    const chosenArrowId = keyMove || legalMoves[0];
    const arrow = state.arrows[chosenArrowId];

    const check = this.checkEscape(
      chosenArrowId,
      state.arrows,
      new Set(state.removedArrowIds),
      state.width,
      state.height,
      state.boardMask
    );

    let explanation = `Arrow ${chosenArrowId} has a clear path to escape!`;
    if (arrow.isKey) {
      explanation = `Arrow ${chosenArrowId} is a Key! Removing it will unlock blocked arrows.`;
    }

    return {
      arrowId: chosenArrowId,
      arrow,
      sweptPath: check.sweptPath,
      explanation,
    };
  }

  /**
   * Verifies if rescue target character has an unobstructed escape path to perimeter.
   */
  public static checkRescueEscape(state: GameState): {
    canEscape: boolean;
    sweptPath: Coord[];
    blockerIds: string[];
  } {
    if (!state.rescueObjective) {
      return { canEscape: false, sweptPath: [], blockerIds: [] };
    }

    const { targetCoord, exitDirection } = state.rescueObjective;
    const occupied = this.buildOccupiedCellsMap(
      state.arrows,
      new Set(state.removedArrowIds)
    );
    const dirVec = DIRECTION_VECTORS[exitDirection];
    const sweptPath: Coord[] = [];
    const blockerIdsSet = new Set<string>();

    let current: Coord = { ...targetCoord };
    const maxSteps = Math.max(state.width, state.height) * 2;
    let step = 0;

    while (step < maxSteps) {
      step++;
      const nextCoord: Coord = {
        x: current.x + dirVec.x,
        y: current.y + dirVec.y,
      };

      if (!this.isInsideBoard(nextCoord, state.width, state.height, state.boardMask)) {
        // Exited perimeter safely!
        return {
          canEscape: blockerIdsSet.size === 0,
          sweptPath,
          blockerIds: Array.from(blockerIdsSet),
        };
      }

      sweptPath.push(nextCoord);
      const blockerId = occupied.get(coordToString(nextCoord));
      if (blockerId) {
        blockerIdsSet.add(blockerId);
        return {
          canEscape: false,
          sweptPath,
          blockerIds: Array.from(blockerIdsSet),
        };
      }

      current = nextCoord;
    }

    return {
      canEscape: false,
      sweptPath,
      blockerIds: Array.from(blockerIdsSet),
    };
  }

  /**
   * 5-Level Smart Hint System (Section 74):
   * Level 1: Region hint
   * Level 2: Exact arrow highlight
   * Level 3: Blocker diagnostic
   * Level 4: 2-3 step move sequence
   * Level 5: Guided auto-step
   */
  public static generateSmartHint(
    state: GameState,
    level: SmartHintLevel = 2,
    targetArrowId?: string
  ): SmartHintResult | null {
    const legalMoves = this.getLegalMoves(state);
    if (legalMoves.length === 0) {
      return null;
    }

    const chosenArrowId = legalMoves.find((id) => state.arrows[id].isKey) || legalMoves[0];
    const chosenArrow = state.arrows[chosenArrowId];
    const escapeCheck = this.checkEscape(
      chosenArrowId,
      state.arrows,
      new Set(state.removedArrowIds),
      state.width,
      state.height,
      state.boardMask
    );

    if (level === 1) {
      // Region hint: sector of board containing a legal move
      const minX = Math.max(0, chosenArrow.head.x - 1);
      const maxX = Math.min(state.width - 1, chosenArrow.head.x + 1);
      const minY = Math.max(0, chosenArrow.head.y - 1);
      const maxY = Math.min(state.height - 1, chosenArrow.head.y + 1);
      const sectorName =
        chosenArrow.head.y < state.height / 2
          ? chosenArrow.head.x < state.width / 2 ? 'top-left' : 'top-right'
          : chosenArrow.head.x < state.width / 2 ? 'bottom-left' : 'bottom-right';

      return {
        level: 1,
        region: { minX, maxX, minY, maxY },
        explanation: `Look closely around the ${sectorName} sector of the board!`,
      };
    }

    if (level === 3 && targetArrowId) {
      // Blocker diagnostic for a user-tapped blocked arrow
      const blockedCheck = this.checkEscape(
        targetArrowId,
        state.arrows,
        new Set(state.removedArrowIds),
        state.width,
        state.height,
        state.boardMask
      );
      return {
        level: 3,
        arrowId: targetArrowId,
        blockerIds: blockedCheck.blockerIds,
        explanation: `Arrow ${targetArrowId} is blocked by ${blockedCheck.blockerIds.join(', ')}. Free them first!`,
        sweptPath: blockedCheck.sweptPath,
      };
    }

    if (level === 4) {
      // Sequence hint: next 2-3 legal moves
      const sequence = legalMoves.slice(0, 3);
      return {
        level: 4,
        sequence,
        explanation: `Recommended sequence: ${sequence.join(' ➔ ')}`,
      };
    }

    // Default Level 2 (or Level 5): Exact arrow highlight
    return {
      level,
      arrowId: chosenArrowId,
      arrow: chosenArrow,
      sweptPath: escapeCheck.sweptPath,
      explanation: chosenArrow.isKey
        ? `Arrow ${chosenArrowId} is a Key! Removing it will unlock blocked paths.`
        : `Arrow ${chosenArrowId} has a clean, open exit corridor!`,
    };
  }

  /**
   * Player Frustration Detector (Section 75):
   * Detects repeated blocked taps, multiple restarts, or inactivity.
   */
  public static detectFrustration(params: {
    blockedTapsCount: number;
    restartsCount: number;
    inactiveSeconds: number;
  }): { isFrustrated: boolean; suggestion?: string } {
    if (params.blockedTapsCount >= 4) {
      return {
        isFrustrated: true,
        suggestion: 'Arrows only escape when their path is completely clear. Try tapping an unobstructed perimeter arrow!',
      };
    }
    if (params.restartsCount >= 3) {
      return {
        isFrustrated: true,
        suggestion: 'Puzzles can be tricky! Would you like a free Smart Hint to guide your next move?',
      };
    }
    if (params.inactiveSeconds >= 35) {
      return {
        isFrustrated: true,
        suggestion: 'Take your time, or tap Path Preview to inspect escape routes!',
      };
    }
    return { isFrustrated: false };
  }
}

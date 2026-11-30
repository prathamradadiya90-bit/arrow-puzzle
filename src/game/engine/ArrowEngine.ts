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
} from '../../types/game';
import {
  DIRECTION_VECTORS,
  coordInList,
  coordsEqual,
  coordToString,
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

    // Check if arrow unlocks any locked arrows (if arrow is a key)
    const unlockedArrowIds: string[] = [];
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

    const moveRecord: GameMoveRecord = {
      arrowId,
      arrow,
      moveIndex: state.movesCount,
      timestamp: Date.now(),
      escaped: true,
      unlockedArrows: unlockedArrowIds.length > 0 ? unlockedArrowIds : undefined,
    };

    const totalActiveArrows = Object.keys(state.arrows).length;
    const isCompleted = newRemovedIds.length >= totalActiveArrows;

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
}

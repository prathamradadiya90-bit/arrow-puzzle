import { ArrowEngine } from '../src/game/engine/ArrowEngine';
import { ArrowDefinition, GameState } from '../src/types/game';

describe('ArrowEngine Core Mechanics', () => {
  const createTestState = (arrows: ArrowDefinition[], width = 5, height = 5): GameState => {
    const arrowsMap: Record<string, ArrowDefinition> = {};
    for (const a of arrows) {
      arrowsMap[a.id] = a;
    }
    return {
      levelId: 'test_1',
      mode: 'classic',
      width,
      height,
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
  };

  test('Unblocked straight arrow can escape successfully', () => {
    // Arrow pointing RIGHT at (2, 2)
    const arrow: ArrowDefinition = {
      id: 'a1',
      type: 'straight',
      head: { x: 2, y: 2 },
      segments: [
        { x: 1, y: 2 },
        { x: 2, y: 2 },
      ],
      direction: 'RIGHT',
    };

    const state = createTestState([arrow]);
    const check = ArrowEngine.checkEscape(
      'a1',
      state.arrows,
      new Set(),
      state.width,
      state.height
    );

    expect(check.canEscape).toBe(true);
    expect(check.blockerIds.length).toBe(0);
  });

  test('Arrow blocked by another arrow cannot escape', () => {
    // Arrow a1 pointing RIGHT at (1, 2)
    const a1: ArrowDefinition = {
      id: 'a1',
      type: 'straight',
      head: { x: 1, y: 2 },
      segments: [{ x: 1, y: 2 }],
      direction: 'RIGHT',
    };

    // Arrow a2 sitting at (3, 2) directly in a1's path
    const a2: ArrowDefinition = {
      id: 'a2',
      type: 'straight',
      head: { x: 3, y: 2 },
      segments: [{ x: 3, y: 2 }],
      direction: 'UP',
    };

    const state = createTestState([a1, a2]);
    const checkA1 = ArrowEngine.checkEscape(
      'a1',
      state.arrows,
      new Set(),
      state.width,
      state.height
    );

    expect(checkA1.canEscape).toBe(false);
    expect(checkA1.blockerIds).toContain('a2');

    // But a2 pointing UP is unblocked!
    const checkA2 = ArrowEngine.checkEscape(
      'a2',
      state.arrows,
      new Set(),
      state.width,
      state.height
    );
    expect(checkA2.canEscape).toBe(true);
  });

  test('Multi-segment bent arrow path simulation', () => {
    // L-shaped arrow: tail at (1, 3), elbow at (1, 2), head at (2, 2) pointing RIGHT
    const bentArrow: ArrowDefinition = {
      id: 'bent1',
      type: 'bent',
      head: { x: 2, y: 2 },
      segments: [
        { x: 1, y: 3 },
        { x: 1, y: 2 },
        { x: 2, y: 2 },
      ],
      direction: 'RIGHT',
    };

    const state = createTestState([bentArrow]);
    const check = ArrowEngine.checkEscape(
      'bent1',
      state.arrows,
      new Set(),
      state.width,
      state.height
    );

    expect(check.canEscape).toBe(true);
  });

  test('ExecuteMove, Undo, and Redo flow', () => {
    const a1: ArrowDefinition = {
      id: 'a1',
      type: 'straight',
      head: { x: 2, y: 0 },
      segments: [{ x: 2, y: 0 }],
      direction: 'UP',
    };

    const state = createTestState([a1]);

    // 1. Execute move
    const result = ArrowEngine.executeMove(state, 'a1');
    expect(result.success).toBe(true);
    expect(result.state.removedArrowIds).toContain('a1');
    expect(result.state.status).toBe('completed');
    expect(result.state.undoStack.length).toBe(1);

    // 2. Undo move
    const undoneState = ArrowEngine.undo(result.state);
    expect(undoneState.removedArrowIds.length).toBe(0);
    expect(undoneState.undoStack.length).toBe(0);
    expect(undoneState.redoStack.length).toBe(1);

    // 3. Redo move
    const redoneState = ArrowEngine.redo(undoneState);
    expect(redoneState.removedArrowIds).toContain('a1');
    expect(redoneState.redoStack.length).toBe(0);
  });

  test('Hint generation returns available legal move', () => {
    const a1: ArrowDefinition = {
      id: 'a1',
      type: 'straight',
      head: { x: 0, y: 2 },
      segments: [{ x: 0, y: 2 }],
      direction: 'LEFT',
    };

    const a2: ArrowDefinition = {
      id: 'a2',
      type: 'straight',
      head: { x: 1, y: 2 },
      segments: [{ x: 1, y: 2 }],
      direction: 'LEFT', // blocked by a1
    };

    const state = createTestState([a1, a2]);
    const hint = ArrowEngine.generateHint(state);

    expect(hint).not.toBeNull();
    expect(hint?.arrowId).toBe('a1');
  });
});

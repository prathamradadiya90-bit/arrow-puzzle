import { ArrowDefinition, BoardMask, GameState, RescueObjective } from '../../types/game';
import { ArrowEngine } from '../engine/ArrowEngine';

export interface SolverResult {
  isSolvable: boolean;
  solution: string[]; // Sequence of arrow IDs in order of removal
  stepsCount: number;
  dependencyGraph: Map<string, string[]>; // ArrowId -> ArrowIds that block it
  bottlenecks: number;
  initialLegalMoves: number;
  branchingFactors: number[];
}

export class PuzzleSolver {
  /**
   * Builds the dependency graph of the board:
   * Map from arrowId -> list of arrow IDs directly blocking its escape.
   */
  public static buildDependencyGraph(
    arrows: Record<string, ArrowDefinition>,
    removedIds: Set<string>,
    width: number,
    height: number,
    mask?: BoardMask
  ): Map<string, string[]> {
    const graph = new Map<string, string[]>();

    for (const arrow of Object.values(arrows)) {
      if (removedIds.has(arrow.id)) continue;
      const check = ArrowEngine.checkEscape(
        arrow.id,
        arrows,
        removedIds,
        width,
        height,
        mask
      );
      graph.set(arrow.id, check.blockerIds.filter((b) => b !== 'LOCKED'));
    }

    return graph;
  }

  /**
   * Fast monotonic solver for classic / standard removal puzzles.
   * In classic mode, removing an arrow NEVER blocks another arrow, only frees blockers.
   * Therefore, any order of removing zero-blocker arrows is valid.
   */
  public static solveClassic(
    arrows: Record<string, ArrowDefinition>,
    width: number,
    height: number,
    mask?: BoardMask
  ): SolverResult {
    const removedIds = new Set<string>();
    const unlockedIds = new Set<string>();
    const totalArrows = Object.keys(arrows).length;
    const solution: string[] = [];
    const branchingFactors: number[] = [];
    let bottlenecks = 0;

    let initialLegalCount = 0;
    const initialGraph = this.buildDependencyGraph(arrows, removedIds, width, height, mask);

    // Iteratively find zero-blocker arrows
    while (removedIds.size < totalArrows) {
      // Find all currently unblocked arrows
      const available: string[] = [];
      for (const arrow of Object.values(arrows)) {
        if (removedIds.has(arrow.id)) continue;
        if (arrow.isLocked && !unlockedIds.has(arrow.id)) continue;

        const simArrows = unlockedIds.size > 0
          ? { ...arrows, [arrow.id]: { ...arrow, isLocked: false } }
          : arrows;

        const check = ArrowEngine.checkEscape(
          arrow.id,
          simArrows,
          removedIds,
          width,
          height,
          mask
        );
        if (check.canEscape) {
          available.push(arrow.id);
        }
      }

      if (removedIds.size === 0) {
        initialLegalCount = available.length;
      }

      branchingFactors.push(available.length);

      if (available.length === 0) {
        // Deadlock! Board cannot be solved
        return {
          isSolvable: false,
          solution,
          stepsCount: solution.length,
          dependencyGraph: initialGraph,
          bottlenecks,
          initialLegalMoves: initialLegalCount,
          branchingFactors,
        };
      }

      if (available.length === 1) {
        bottlenecks++;
      }

      // Pick an arrow: pick key first if any, or first available
      const chosen = available.find((id) => arrows[id].isKey) || available[0];
      removedIds.add(chosen);
      solution.push(chosen);

      // If key, track unlocked locks locally without mutating input arrows
      if (arrows[chosen].isKey && arrows[chosen].keyId) {
        for (const target of Object.values(arrows)) {
          if (target.isLocked && target.requiredKeyId === arrows[chosen].keyId) {
            unlockedIds.add(target.id);
          }
        }
      }
    }

    return {
      isSolvable: true,
      solution,
      stepsCount: solution.length,
      dependencyGraph: initialGraph,
      bottlenecks,
      initialLegalMoves: initialLegalCount,
      branchingFactors,
    };
  }

  /**
   * State-space BFS solver for puzzles with reversible actions (e.g. rotation or complex keys).
   * Bounded by maxStates to prevent infinite search.
   */
  public static solveWithSearch(
    initialState: GameState,
    maxStates: number = 5000
  ): SolverResult {
    // If classic mode, monotonic solver is faster and complete
    if (initialState.mode === 'classic' || initialState.mode === 'zen') {
      return this.solveClassic(
        initialState.arrows,
        initialState.width,
        initialState.height,
        initialState.boardMask
      );
    }

    interface QueueNode {
      state: GameState;
      path: string[];
    }

    const queue: QueueNode[] = [{ state: initialState, path: [] }];
    const visited = new Set<string>();

    const stateToKey = (s: GameState): string => {
      const removedSorted = [...s.removedArrowIds].sort().join(',');
      const rotations = Object.values(s.arrows)
        .map((a) => `${a.id}:${a.direction}`)
        .sort()
        .join('|');
      return `${removedSorted}#${rotations}`;
    };

    let evaluatedStates = 0;

    while (queue.length > 0 && evaluatedStates < maxStates) {
      evaluatedStates++;
      const current = queue.shift()!;

      if (current.state.removedArrowIds.length >= Object.keys(current.state.arrows).length) {
        return {
          isSolvable: true,
          solution: current.path,
          stepsCount: current.path.length,
          dependencyGraph: new Map(),
          bottlenecks: 0,
          initialLegalMoves: 1,
          branchingFactors: [1],
        };
      }

      const key = stateToKey(current.state);
      if (visited.has(key)) continue;
      visited.add(key);

      const legalMoves = ArrowEngine.getLegalMoves(current.state);
      for (const arrowId of legalMoves) {
        const next = ArrowEngine.executeMove(current.state, arrowId);
        if (next.success) {
          queue.push({
            state: next.state,
            path: [...current.path, arrowId],
          });
        }
      }

      // If rotation mode, try rotating rotatable arrows
      if (current.state.mode === 'rotation') {
        for (const arrow of Object.values(current.state.arrows)) {
          if (arrow.canRotate && !current.state.removedArrowIds.includes(arrow.id)) {
            const rotated = ArrowEngine.rotateArrow(current.state, arrow.id, true);
            if (rotated.success) {
              queue.push({
                state: rotated.state,
                path: [...current.path, `ROTATE_${arrow.id}`],
              });
            }
          }
        }
      }
    }

    return {
      isSolvable: false,
      solution: [],
      stepsCount: 0,
      dependencyGraph: new Map(),
      bottlenecks: 0,
      initialLegalMoves: 0,
      branchingFactors: [],
    };
  }

  /**
   * Validates solvability of Rescue Escape mode puzzles (Section 65).
   * Finds sequence of arrow removals that clears the escape path for the rescue target.
   */
  public static solveRescue(
    arrows: Record<string, ArrowDefinition>,
    width: number,
    height: number,
    rescueObjective: RescueObjective,
    mask?: BoardMask
  ): SolverResult & { rescueStep: number } {
    const removedIds = new Set<string>();
    const totalArrows = Object.keys(arrows).length;
    const solution: string[] = [];
    const branchingFactors: number[] = [];
    let bottlenecks = 0;
    let initialLegalCount = 0;
    const initialGraph = this.buildDependencyGraph(arrows, removedIds, width, height, mask);

    const mockState: any = {
      arrows,
      width,
      height,
      boardMask: mask,
      removedArrowIds: [],
      rescueObjective,
    };

    let rescueStep = -1;

    while (removedIds.size < totalArrows) {
      mockState.removedArrowIds = Array.from(removedIds);
      const rescueCheck = ArrowEngine.checkRescueEscape(mockState);
      if (rescueCheck.canEscape) {
        rescueStep = solution.length;
        return {
          isSolvable: true,
          solution,
          stepsCount: solution.length,
          dependencyGraph: initialGraph,
          bottlenecks,
          initialLegalMoves: initialLegalCount,
          branchingFactors,
          rescueStep,
        };
      }

      const available: string[] = [];
      for (const arrow of Object.values(arrows)) {
        if (removedIds.has(arrow.id)) continue;
        if (arrow.isLocked) continue;

        const check = ArrowEngine.checkEscape(
          arrow.id,
          arrows,
          removedIds,
          width,
          height,
          mask
        );
        if (check.canEscape) {
          available.push(arrow.id);
        }
      }

      if (removedIds.size === 0) {
        initialLegalCount = available.length;
      }
      branchingFactors.push(available.length);

      if (available.length === 0) {
        return {
          isSolvable: false,
          solution,
          stepsCount: solution.length,
          dependencyGraph: initialGraph,
          bottlenecks,
          initialLegalMoves: initialLegalCount,
          branchingFactors,
          rescueStep: -1,
        };
      }

      const chosen = available[0];
      removedIds.add(chosen);
      solution.push(chosen);
    }

    mockState.removedArrowIds = Array.from(removedIds);
    const finalRescueCheck = ArrowEngine.checkRescueEscape(mockState);
    const isSolvable = finalRescueCheck.canEscape;

    return {
      isSolvable,
      solution,
      stepsCount: solution.length,
      dependencyGraph: initialGraph,
      bottlenecks,
      initialLegalMoves: initialLegalCount,
      branchingFactors,
      rescueStep: isSolvable ? solution.length : -1,
    };
  }
}

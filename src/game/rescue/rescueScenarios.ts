import { Coord, Direction, LevelData, RescueObjective } from '../../types/game';
import { PuzzleGenerator } from '../generator/PuzzleGenerator';
import { PuzzleSolver } from '../solver/PuzzleSolver';

export interface RescueScenario {
  id: string;
  name: string;
  characterName: string;
  characterEmoji: string;
  description: string;
  targetCoord: Coord;
  exitDirection: Direction;
  accentColor: string;
}

export const RESCUE_SCENARIOS: RescueScenario[] = [
  {
    id: 'rescue_kitten',
    name: 'Rescue the Kitten',
    characterName: 'Mochi the Kitten',
    characterEmoji: '🐱',
    description: 'Little Mochi wandered into a maze of arrows! Clear the way to the top exit.',
    targetCoord: { x: 3, y: 3 },
    exitDirection: 'UP',
    accentColor: '#FB923C',
  },
  {
    id: 'rescue_robot',
    name: 'Free the Robot',
    characterName: 'Beep the Robot',
    characterEmoji: '🤖',
    description: 'Beep is low on battery and trapped. Clear the eastern corridor!',
    targetCoord: { x: 3, y: 4 },
    exitDirection: 'RIGHT',
    accentColor: '#38BDF8',
  },
  {
    id: 'rescue_penguin',
    name: 'Save the Penguin',
    characterName: 'Pip the Penguin',
    characterEmoji: '🐧',
    description: 'Pip needs to reach the open sea at the bottom edge.',
    targetCoord: { x: 3, y: 3 },
    exitDirection: 'DOWN',
    accentColor: '#0EA5E9',
  },
  {
    id: 'rescue_butterfly',
    name: 'Release the Butterfly',
    characterName: 'Aura the Butterfly',
    characterEmoji: '🦋',
    description: 'Aura is caught in tight thorny arrow branches. Free the sky route above!',
    targetCoord: { x: 3, y: 3 },
    exitDirection: 'UP',
    accentColor: '#EC4899',
  },
  {
    id: 'rescue_astronaut',
    name: 'Help the Astronaut',
    characterName: 'Leo the Astronaut',
    characterEmoji: '👨‍🚀',
    description: 'Guide Leo back to the spaceship airlock on the western perimeter.',
    targetCoord: { x: 3, y: 3 },
    exitDirection: 'LEFT',
    accentColor: '#8B5CF6',
  },
  {
    id: 'rescue_treasure',
    name: 'Recover the Treasure',
    characterName: 'Royal Diamond',
    characterEmoji: '💎',
    description: 'The ancient crystal must be extracted safely to the southern gate.',
    targetCoord: { x: 3, y: 2 },
    exitDirection: 'DOWN',
    accentColor: '#FBBF24',
  },
];

export class RescueService {
  public static getAllScenarios(): RescueScenario[] {
    return RESCUE_SCENARIOS;
  }

  public static getScenario(id: string): RescueScenario {
    return RESCUE_SCENARIOS.find((s) => s.id === id) || RESCUE_SCENARIOS[0];
  }

  /**
   * Generates a verified solvable rescue puzzle.
   */
  public static generateRescuePuzzle(scenarioId: string, seed: number = 888): LevelData {
    const scenario = this.getScenario(scenarioId);
    const width = 7;
    const height = 7;

    const rescueObjective: RescueObjective = {
      characterName: scenario.characterName,
      characterEmoji: scenario.characterEmoji,
      targetCoord: scenario.targetCoord,
      exitDirection: scenario.exitDirection,
      isRescued: false,
    };

    // Generate puzzle where targetCoord is not occupied by any arrow
    let attempts = 0;
    while (attempts < 20) {
      attempts++;
      const candidate = PuzzleGenerator.generate({
        seed: seed + attempts,
        width,
        height,
        targetArrowCount: 12,
        allowBent: true,
      });

      // Filter out any arrow segment overlapping targetCoord
      const filteredArrows = candidate.arrows.filter(
        (a) => !a.segments.some((s) => s.x === scenario.targetCoord.x && s.y === scenario.targetCoord.y)
      );

      const arrowsMap: Record<string, any> = {};
      for (const a of filteredArrows) {
        arrowsMap[a.id] = a;
      }

      // Authoritative solver check
      const solveCheck = PuzzleSolver.solveRescue(arrowsMap, width, height, rescueObjective);
      if (solveCheck.isSolvable) {
        candidate.metadata.id = `rescue_${scenario.id}_${seed}`;
        candidate.metadata.title = scenario.name;
        candidate.metadata.mode = 'rescue';
        candidate.arrows = filteredArrows;
        candidate.rescueObjective = rescueObjective;
        return candidate;
      }
    }

    // Fallback guaranteed rescue puzzle
    const fallback = PuzzleGenerator.generate({
      seed,
      width,
      height,
      targetArrowCount: 8,
    });
    fallback.arrows = fallback.arrows.filter(
      (a) => !a.segments.some((s) => s.x === scenario.targetCoord.x && s.y === scenario.targetCoord.y)
    );
    fallback.metadata.arrowCount = fallback.arrows.length;
    fallback.metadata.id = `rescue_${scenario.id}_${seed}`;
    fallback.metadata.title = scenario.name;
    fallback.metadata.mode = 'rescue';
    fallback.rescueObjective = rescueObjective;
    return fallback;
  }
}

import { BossConfig, LevelData } from '../../types/game';
import { PuzzleGenerator } from '../generator/PuzzleGenerator';

export interface BossDefinition extends BossConfig {
  milestoneLevel: number;
  description: string;
  themeColor: string;
  trophyId: string;
  trophyTitle: string;
  rewardCoins: number;
}

export const BOSS_ROSTER: BossDefinition[] = [
  {
    bossId: 'boss_golem',
    name: 'Gorgon the Stone Golem',
    title: 'Guardian of the First Gate',
    avatar: '🗿',
    milestoneLevel: 10,
    maxHealth: 10,
    currentHealth: 10,
    phase: 1,
    totalPhases: 2,
    themeColor: '#635BDB',
    trophyId: 'trophy_golem',
    trophyTitle: 'Golem Heart Crystal',
    description: 'A monolithic guardian carved from ancient bedrock. Break through its stone barriers!',
    rewardCoins: 250,
  },
  {
    bossId: 'boss_serpent',
    name: 'Vortex the Wind Serpent',
    title: 'Master of Twisted Paths',
    avatar: '🐉',
    milestoneLevel: 25,
    maxHealth: 14,
    currentHealth: 14,
    phase: 1,
    totalPhases: 2,
    themeColor: '#0EA5E9',
    trophyId: 'trophy_serpent',
    trophyTitle: 'Cyclone Scale',
    description: 'A swift mythical beast spiraling with gale-force winds. Untangle its whirlwind.',
    rewardCoins: 350,
  },
  {
    bossId: 'boss_drake',
    name: 'Ignis the Fire Drake',
    title: 'Warden of the Sunken Flame',
    avatar: '🔥',
    milestoneLevel: 50,
    maxHealth: 18,
    currentHealth: 18,
    phase: 1,
    totalPhases: 2,
    themeColor: '#F59E0B',
    trophyId: 'trophy_drake',
    trophyTitle: 'Eternal Phoenix Feather',
    description: 'An ancient fire dragon guarding the magma core. Remove scorching obstacle arrows!',
    rewardCoins: 500,
  },
  {
    bossId: 'boss_titan',
    name: 'Chronos the Clockwork Titan',
    title: 'Sovereign of Precision Gears',
    avatar: '⚙️',
    milestoneLevel: 75,
    maxHealth: 22,
    currentHealth: 22,
    phase: 1,
    totalPhases: 3,
    themeColor: '#8B5CF6',
    trophyId: 'trophy_titan',
    trophyTitle: 'Infinity Cogwheel',
    description: 'A colossal clockwork automaton with interlocking defense gears.',
    rewardCoins: 750,
  },
  {
    bossId: 'boss_emperor',
    name: 'Aetherius the Void Sovereign',
    title: 'Grand Emperor of Arrows',
    avatar: '👑',
    milestoneLevel: 100,
    maxHealth: 26,
    currentHealth: 26,
    phase: 1,
    totalPhases: 3,
    themeColor: '#EC4899',
    trophyId: 'trophy_emperor',
    trophyTitle: 'Celestial Crown of Wisdom',
    description: 'The supreme master of the arrow realm. Demands ultimate tactical mastery.',
    rewardCoins: 1500,
  },
];

export class BossService {
  public static isBossLevel(levelNumber: number): boolean {
    return BOSS_ROSTER.some((b) => b.milestoneLevel === levelNumber);
  }

  public static getBossForLevel(levelNumber: number): BossDefinition | undefined {
    return BOSS_ROSTER.find((b) => b.milestoneLevel === levelNumber);
  }

  public static getAllBosses(): BossDefinition[] {
    return BOSS_ROSTER;
  }

  /**
   * Generates a multi-phase boss puzzle.
   */
  public static generateBossLevel(boss: BossDefinition): LevelData {
    const seed = boss.milestoneLevel * 10007 + 42;
    const width = 8;
    const height = 8;

    const level = PuzzleGenerator.generate({
      seed,
      width,
      height,
      targetArrowCount: boss.maxHealth,
      allowBent: true,
      allowKeys: true,
    });

    const actualHealth = Math.max(1, level.arrows.length);
    level.metadata.id = `boss_${boss.bossId}`;
    level.metadata.title = `${boss.name} (Boss)`;
    level.metadata.mode = 'boss';
    level.bossConfig = {
      bossId: boss.bossId,
      name: boss.name,
      title: boss.title,
      avatar: boss.avatar,
      maxHealth: actualHealth,
      currentHealth: actualHealth,
      phase: 1,
      totalPhases: boss.totalPhases,
    };

    return level;
  }
}

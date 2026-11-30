export interface JourneyWorld {
  worldNumber: number;
  name: string;
  subtitle: string;
  description: string;
  accentColor: string;
  themeId: string;
  startLevel: number;
  endLevel: number;
  bossLevel: number;
  bossName: string;
  bossAvatar: string;
  badgeEmoji: string;
}

export const JOURNEY_WORLDS: JourneyWorld[] = [
  {
    worldNumber: 1,
    name: 'Arrow Forest',
    subtitle: 'Whispering pine groves',
    description: 'Begin your voyage beneath ancient canopy trees. Learn to untangle simple wood arrows.',
    accentColor: '#10B981',
    themeId: 'theme_forest',
    startLevel: 1,
    endLevel: 10,
    bossLevel: 10,
    bossName: 'Gorgon Golem',
    bossAvatar: '🗿',
    badgeEmoji: '🌲',
  },
  {
    worldNumber: 2,
    name: 'Crystal Mountain',
    subtitle: 'Glacial diamond spires',
    description: 'Sharp crystalline crags and prism reflections. Master corner turns and multi-step arrows.',
    accentColor: '#38BDF8',
    themeId: 'theme_crystal',
    startLevel: 11,
    endLevel: 25,
    bossLevel: 25,
    bossName: 'Wind Serpent',
    bossAvatar: '🐉',
    badgeEmoji: '💎',
  },
  {
    worldNumber: 3,
    name: 'Ocean Escape',
    subtitle: 'Abyssal aquamarine depths',
    description: 'Submerged ruins with flowing currents. Decipher complex geometric blocking patterns.',
    accentColor: '#0EA5E9',
    themeId: 'theme_ocean',
    startLevel: 26,
    endLevel: 50,
    bossLevel: 50,
    bossName: 'Ignis Drake',
    bossAvatar: '🔥',
    badgeEmoji: '🌊',
  },
  {
    worldNumber: 4,
    name: 'Candy Kingdom',
    subtitle: 'Sweet confectionery labyrinths',
    description: 'Bright bubblegum corridors and sugar drops. High density arrow bottlenecks.',
    accentColor: '#EC4899',
    themeId: 'theme_candy',
    startLevel: 51,
    endLevel: 75,
    bossLevel: 75,
    bossName: 'Clockwork Titan',
    bossAvatar: '⚙️',
    badgeEmoji: '🍭',
  },
  {
    worldNumber: 5,
    name: 'Ancient Temple',
    subtitle: 'Sanctuary of the elders',
    description: 'Golden hieroglyphs and sacred corridors. The decisive test of mid-journey mastery.',
    accentColor: '#F59E0B',
    themeId: 'theme_gold',
    startLevel: 76,
    endLevel: 100,
    bossLevel: 100,
    bossName: 'Void Sovereign',
    bossAvatar: '👑',
    badgeEmoji: '🏛️',
  },
  {
    worldNumber: 6,
    name: 'Neon City',
    subtitle: 'Cyberpunk metropolis',
    description: 'Luminous laser boulevards and high-tech circuit grids.',
    accentColor: '#00F0FF',
    themeId: 'theme_neon',
    startLevel: 101,
    endLevel: 150,
    bossLevel: 150,
    bossName: 'Cyber Sentinel',
    bossAvatar: '🤖',
    badgeEmoji: '⚡',
  },
  {
    worldNumber: 7,
    name: 'Space Adventure',
    subtitle: 'Stellar constellation void',
    description: 'Expansive zero-gravity orbits with deep branching dependencies.',
    accentColor: '#6366F1',
    themeId: 'theme_space',
    startLevel: 151,
    endLevel: 200,
    bossLevel: 200,
    bossName: 'Solar Phoenix',
    bossAvatar: '🦅',
    badgeEmoji: '🚀',
  },
  {
    worldNumber: 8,
    name: 'Frozen Valley',
    subtitle: 'Arctic blizzards and frost',
    description: 'Chilled ice slides and frozen keys. Maximum tactical precision required.',
    accentColor: '#94A3B8',
    themeId: 'theme_snow',
    startLevel: 201,
    endLevel: 250,
    bossLevel: 250,
    bossName: 'Frost Behemoth',
    bossAvatar: '❄️',
    badgeEmoji: '🏔️',
  },
  {
    worldNumber: 9,
    name: 'Golden Desert',
    subtitle: 'Sun-drenched pyramids',
    description: 'Shifting sands hiding elusive secret exits and multi-lock chambers.',
    accentColor: '#EAB308',
    themeId: 'theme_gold',
    startLevel: 251,
    endLevel: 300,
    bossLevel: 300,
    bossName: 'Sphinx Arbiter',
    bossAvatar: '🦁',
    badgeEmoji: '🏜️',
  },
  {
    worldNumber: 10,
    name: 'Dream World',
    subtitle: 'Ethereal surreal horizons',
    description: 'The celestial summit of puzzle mastery. Only true grandmasters prevail.',
    accentColor: '#C084FC',
    themeId: 'theme_pastel',
    startLevel: 301,
    endLevel: 350,
    bossLevel: 350,
    bossName: 'Astral Demiurge',
    bossAvatar: '✨',
    badgeEmoji: '🌌',
  },
];

export class JourneyService {
  public static getAllWorlds(): JourneyWorld[] {
    return JOURNEY_WORLDS;
  }

  public static getWorldForLevel(levelNumber: number): JourneyWorld {
    const found = JOURNEY_WORLDS.find(
      (w) => levelNumber >= w.startLevel && levelNumber <= w.endLevel
    );
    return found || JOURNEY_WORLDS[JOURNEY_WORLDS.length - 1];
  }
}

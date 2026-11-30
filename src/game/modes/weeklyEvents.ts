export interface WeeklyEvent {
  id: string;
  title: string;
  themeName: string;
  description: string;
  accentColor: string;
  totalPuzzles: number;
  rewardThemeId: string;
  rewardCoins: number;
}

export const WEEKLY_EVENTS: WeeklyEvent[] = [
  {
    id: 'event_neon_week',
    title: 'Neon Odyssey',
    themeName: 'Dark Neon',
    description: 'Navigate radiant cyber routes and earn the Dark Neon theme pack!',
    accentColor: '#00F0FF',
    totalPuzzles: 10,
    rewardThemeId: 'theme_neon',
    rewardCoins: 500,
  },
  {
    id: 'event_ocean_escape',
    title: 'Ocean Deep',
    themeName: 'Ocean Blue',
    description: 'Dive into aquatic mazes and unlock the Ocean Blue theme!',
    accentColor: '#0EA5E9',
    totalPuzzles: 10,
    rewardThemeId: 'theme_ocean',
    rewardCoins: 500,
  },
  {
    id: 'event_sakura_festival',
    title: 'Sakura Blossoms',
    themeName: 'Sakura Blossom',
    description: 'Gentle floral puzzles celebrating springtime serenity.',
    accentColor: '#FB7185',
    totalPuzzles: 10,
    rewardThemeId: 'theme_sakura',
    rewardCoins: 500,
  },
  {
    id: 'event_golden_master',
    title: 'Golden Crown Challenge',
    themeName: 'Black & Gold',
    description: 'Prestigious master puzzles for legendary thinkers.',
    accentColor: '#EAB308',
    totalPuzzles: 10,
    rewardThemeId: 'theme_gold',
    rewardCoins: 1000,
  },
];

export function getCurrentWeeklyEvent(): WeeklyEvent {
  const weekNumber = Math.floor(Date.now() / (7 * 86400000));
  return WEEKLY_EVENTS[weekNumber % WEEKLY_EVENTS.length];
}

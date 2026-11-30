import { GameMode } from '../../types/game';

export interface ModeCardInfo {
  id: GameMode;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  badge?: string;
  accentColor: string;
  unlockLevel: number; // Level in classic mode required to unlock
  isTimerBased?: boolean;
  hasLives?: boolean;
}

export const GAME_MODES: ModeCardInfo[] = [
  {
    id: 'classic',
    title: 'Classic Adventure',
    subtitle: '1,000 Levels across 20 Chapters',
    description: 'The definitive journey. Progressive difficulty, chapters, stars and rewards.',
    icon: 'MapPin',
    accentColor: '#635BDB',
    unlockLevel: 1,
  },
  {
    id: 'daily',
    title: 'Daily Challenge',
    subtitle: 'One shared puzzle every 24 hours',
    description: 'Solve the UTC global daily puzzle. Build your streak and earn trophy crowns.',
    icon: 'Calendar',
    badge: 'DAILY',
    accentColor: '#0EA5E9',
    unlockLevel: 3,
  },
  {
    id: 'endless',
    title: 'Endless Mode',
    subtitle: 'Unlimited procedural puzzle waves',
    description: 'Puzzles scale continuously. How far can your puzzle streak go?',
    icon: 'Infinity',
    accentColor: '#10B981',
    unlockLevel: 5,
  },
  {
    id: 'zen',
    title: 'Zen Mode',
    subtitle: 'Pure relaxation, zero stress',
    description: 'No timer, no mistakes, unlimited undo, calm visual themes and gentle sounds.',
    icon: 'Feather',
    accentColor: '#14B8A6',
    unlockLevel: 5,
  },
  {
    id: 'time_attack',
    title: 'Time Attack',
    subtitle: 'Fast-paced speed challenges',
    description: 'Beat the clock! Complete puzzles before time runs out to earn speed combos.',
    icon: 'Timer',
    accentColor: '#F59E0B',
    unlockLevel: 10,
    isTimerBased: true,
  },
  {
    id: 'survival',
    title: 'Survival',
    subtitle: '3 Lives. No room for mistakes',
    description: 'Solve consecutive puzzles with only 3 hearts. Test your precision.',
    icon: 'Heart',
    accentColor: '#EF4444',
    unlockLevel: 15,
    hasLives: true,
  },
  {
    id: 'shape',
    title: 'Shape Escape',
    subtitle: '16 Creative board silhouettes',
    description: 'Hearts, Stars, Butterflies, Cats, Rockets, Diamonds and artistic masks.',
    icon: 'Shapes',
    badge: 'CREATIVE',
    accentColor: '#EC4899',
    unlockLevel: 8,
  },
  {
    id: 'locked',
    title: 'Locked Arrows',
    subtitle: 'Keys & Lock dependencies',
    description: 'Unlock trapped arrows by freeing key arrows first. Deep strategy required.',
    icon: 'Key',
    accentColor: '#EAB308',
    unlockLevel: 15,
  },
  {
    id: 'rotation',
    title: 'Rotation Puzzle',
    subtitle: 'Pivot arrows to create exits',
    description: 'Rotate designated arrows 90 degrees to clear blockers and open escape paths.',
    icon: 'RotateCw',
    accentColor: '#8B5CF6',
    unlockLevel: 20,
  },
  {
    id: 'color',
    title: 'Color Escape',
    subtitle: 'Order-based color sequences',
    description: 'Clear arrows in designated color sequences to solve advanced matrix puzzles.',
    icon: 'Palette',
    accentColor: '#D946EF',
    unlockLevel: 25,
  },
  {
    id: 'expert',
    title: 'Expert Challenge',
    subtitle: 'Dense boards & deep bottlenecks',
    description: 'Designed exclusively for puzzle grandmasters. Intricate dependencies.',
    icon: 'Award',
    badge: 'HARDCORE',
    accentColor: '#DC2626',
    unlockLevel: 30,
  },
  {
    id: 'weekly_event',
    title: 'Weekly Events',
    subtitle: 'Rotating themed packs',
    description: 'Special weekly limited packs with exclusive theme and cosmetic badge rewards.',
    icon: 'Sparkles',
    badge: 'EVENT',
    accentColor: '#F97316',
    unlockLevel: 5,
  },
  {
    id: 'custom',
    title: 'Level Creator',
    subtitle: 'Build & share your own puzzles',
    description: 'Design custom arrow boards, verify solvability with the engine, and share codes.',
    icon: 'PenTool',
    accentColor: '#38BDF8',
    unlockLevel: 10,
  },
];

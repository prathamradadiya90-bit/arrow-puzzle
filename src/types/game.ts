export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Coord {
  x: number;
  y: number;
}

export type ArrowType =
  | 'classic'
  | 'straight'
  | 'bent'
  | 'curved'
  | 'key'
  | 'locked'
  | 'rotatable'
  | 'color_coded'
  | 'switch'
  | 'linked'
  | 'rescue_target'
  | 'obstacle';

export interface ArrowDefinition {
  id: string;
  type: ArrowType;
  /** Ordered coordinates from tail (index 0) to head (last index) */
  segments: Coord[];
  /** Head position is the last segment */
  head: Coord;
  /** Direction the head points and moves towards */
  direction: Direction;
  color?: string;
  colorGroup?: string;
  isLocked?: boolean;
  requiredKeyId?: string;
  isKey?: boolean;
  keyId?: string;
  canRotate?: boolean;
  rotationSteps?: number; // 0=0deg, 1=90deg, 2=180deg, 3=270deg
  orderIndex?: number;
  isSwitch?: boolean;
  switchId?: string;
  switchActive?: boolean;
  linkedArrowIds?: string[];
}

export type BoardCellType = 'empty' | 'wall' | 'obstacle' | 'void';

export interface BoardMask {
  width: number;
  height: number;
  /** cells[y][x]: true if cell is playable, false if void/outside board */
  cells: boolean[][];
  name?: string;
}

export type GameMode =
  | 'classic'
  | 'daily'
  | 'endless'
  | 'zen'
  | 'time_attack'
  | 'survival'
  | 'expert'
  | 'shape'
  | 'rotation'
  | 'locked'
  | 'color'
  | 'weekly_event'
  | 'custom'
  | 'mystery'
  | 'rescue'
  | 'boss'
  | 'daily_pack'
  | 'ghost_race'
  | 'journey';

export type GameStatus = 'idle' | 'playing' | 'paused' | 'completed' | 'failed';

export interface EscapeCheckResult {
  canEscape: boolean;
  sweptPath: Coord[];
  blockerIds: string[];
  blockerCoords: Coord[];
}

export interface GameMoveRecord {
  arrowId: string;
  arrow: ArrowDefinition;
  moveIndex: number;
  timestamp: number;
  escaped: boolean;
  unlockedArrows?: string[];
  toggledSwitches?: string[];
  isRescueEscape?: boolean;
}

export interface RescueObjective {
  characterName: string;
  characterEmoji: string;
  targetCoord: Coord;
  exitDirection: Direction;
  isRescued: boolean;
  sweptPath?: Coord[];
}

export interface MysteryArtwork {
  id: string;
  title: string;
  category: 'animals' | 'nature' | 'space' | 'cute' | 'fantasy';
  gridColors: string[][];
  themeAccent?: string;
}

export interface BossConfig {
  bossId: string;
  name: string;
  title: string;
  avatar: string;
  maxHealth: number;
  currentHealth: number;
  phase: number;
  totalPhases: number;
}

export interface GhostMoveRecord {
  arrowId: string;
  timestampMs: number;
}

export interface GhostReplayData {
  levelId: string;
  totalTimeMs: number;
  moves: GhostMoveRecord[];
}

export type ComboTier = 'nice' | 'great' | 'amazing' | 'masterful' | 'legendary';

export interface ComboTierInfo {
  tier: ComboTier;
  threshold: number;
  label: string;
  color: string;
  multiplier: number;
}

export const COMBO_TIERS: ComboTierInfo[] = [
  { tier: 'nice', threshold: 3, label: 'Nice!', color: '#38BDF8', multiplier: 1.5 },
  { tier: 'great', threshold: 5, label: 'Great!', color: '#22C55E', multiplier: 2.0 },
  { tier: 'amazing', threshold: 10, label: 'Amazing!', color: '#F59E0B', multiplier: 3.0 },
  { tier: 'masterful', threshold: 15, label: 'Masterful!', color: '#8B5CF6', multiplier: 4.0 },
  { tier: 'legendary', threshold: 25, label: 'Legendary!', color: '#EC4899', multiplier: 5.0 },
];

export interface GameState {
  levelId: string;
  mode: GameMode;
  width: number;
  height: number;
  boardMask?: BoardMask;
  status: GameStatus;
  arrows: Record<string, ArrowDefinition>;
  removedArrowIds: string[];
  undoStack: GameMoveRecord[];
  redoStack: GameMoveRecord[];
  movesCount: number;
  mistakesCount: number;
  maxMistakesAllowed?: number;
  combo: number;
  maxCombo: number;
  score: number;
  stars: number;
  startTime: number;
  elapsedTime: number;
  remainingTime?: number; // For time attack
  lives?: number; // For survival
  hintsRemaining: number;
  isPerfect: boolean;
  rescueObjective?: RescueObjective;
  mysteryArtwork?: MysteryArtwork;
  revealedCells?: string[]; // coord strings 'x,y' revealed in mystery mode
  bossConfig?: BossConfig;
  ghostReplay?: GhostReplayData;
  ghostPlaybackTimeMs?: number;
  activeComboTier?: string;
}

export type DifficultyLevel =
  | 'beginner'
  | 'easy'
  | 'normal'
  | 'medium'
  | 'hard'
  | 'expert'
  | 'master'
  | 'legendary';

export interface LevelMetadata {
  id: string;
  levelNumber: number;
  title?: string;
  chapterNumber?: number;
  worldNumber?: number;
  mode: GameMode;
  difficulty: DifficultyLevel;
  difficultyScore: number;
  seed: number;
  width: number;
  height: number;
  maskName?: string;
  arrowCount: number;
  solutionLength: number;
  initialLegalMovesCount: number;
  dependencyDepth: number;
  specialMechanics: string[];
  version: number;
}

export interface LevelData {
  metadata: LevelMetadata;
  boardMask?: BoardMask;
  arrows: ArrowDefinition[];
  solution?: string[]; // IDs in removal order
  rescueObjective?: RescueObjective;
  mysteryArtwork?: MysteryArtwork;
  bossConfig?: BossConfig;
}

export type SmartHintLevel = 1 | 2 | 3 | 4 | 5;

export interface SmartHintResult {
  level: SmartHintLevel;
  arrowId?: string;
  arrow?: ArrowDefinition;
  region?: { minX: number; maxX: number; minY: number; maxY: number };
  sequence?: string[];
  explanation: string;
  sweptPath?: Coord[];
  blockerIds?: string[];
}

export interface HintResult {
  arrowId: string;
  arrow: ArrowDefinition;
  sweptPath: Coord[];
  explanation: string;
}

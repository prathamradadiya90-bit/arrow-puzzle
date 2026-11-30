export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Coord {
  x: number;
  y: number;
}

export type ArrowType =
  | 'classic'
  | 'straight'
  | 'bent'
  | 'key'
  | 'locked'
  | 'rotatable'
  | 'color_coded'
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
  | 'custom';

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
}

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
}

export interface HintResult {
  arrowId: string;
  arrow: ArrowDefinition;
  sweptPath: Coord[];
  explanation: string;
}

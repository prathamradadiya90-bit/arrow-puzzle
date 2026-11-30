import { Coord, Direction } from '../types/game';

export const DIRECTION_VECTORS: Record<Direction, Coord> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

export const ROTATION_ORDER: Direction[] = ['UP', 'RIGHT', 'DOWN', 'LEFT'];

export function rotateDirection(dir: Direction, clockwise: boolean = true): Direction {
  const currentIndex = ROTATION_ORDER.indexOf(dir);
  const delta = clockwise ? 1 : -1;
  const newIndex = (currentIndex + delta + 4) % 4;
  return ROTATION_ORDER[newIndex];
}

export function getOppositeDirection(dir: Direction): Direction {
  switch (dir) {
    case 'UP':
      return 'DOWN';
    case 'DOWN':
      return 'UP';
    case 'LEFT':
      return 'RIGHT';
    case 'RIGHT':
      return 'LEFT';
  }
}

export function coordsEqual(a: Coord, b: Coord): boolean {
  return a.x === b.x && a.y === b.y;
}

export function coordInList(coord: Coord, list: Coord[]): boolean {
  return list.some((c) => coordsEqual(c, coord));
}

export function coordToString(coord: Coord): string {
  return `${coord.x},${coord.y}`;
}

export function stringToCoord(str: string): Coord {
  const [x, y] = str.split(',').map(Number);
  return { x, y };
}

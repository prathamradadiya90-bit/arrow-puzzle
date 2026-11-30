import { BoardMask } from '../../types/game';

/**
 * Creates a BoardMask from a visual ASCII pattern.
 * '#' or 'X' represents playable cell.
 * '.' or ' ' represents void/outside.
 */
function createMaskFromAscii(name: string, ascii: string[]): BoardMask {
  const height = ascii.length;
  const width = Math.max(...ascii.map((row) => row.length));
  const cells: boolean[][] = [];

  for (let y = 0; y < height; y++) {
    const row: boolean[] = [];
    const rowStr = ascii[y] || '';
    for (let x = 0; x < width; x++) {
      const char = rowStr[x] || ' ';
      row.push(char === '#' || char === 'X' || char === '1');
    }
    cells.push(row);
  }

  return { name, width, height, cells };
}

export const BOARD_MASKS: Record<string, BoardMask> = {
  // 1. Heart (8x8)
  heart: createMaskFromAscii('heart', [
    '.##..##.',
    '########',
    '########',
    '########',
    '.######.',
    '..####..',
    '...##...',
    '........',
  ]),

  // 2. Star (9x9)
  star: createMaskFromAscii('star', [
    '....#....',
    '....#....',
    '..#####..',
    '#########',
    '.#######.',
    '..#####..',
    '.##...##.',
    '##.....##',
    '.........',
  ]),

  // 3. Butterfly (9x9)
  butterfly: createMaskFromAscii('butterfly', [
    '##.....##',
    '###...###',
    '####.####',
    '.#######.',
    '..#####..',
    '.#######.',
    '####.####',
    '###...###',
    '##.....##',
  ]),

  // 4. Cat (8x8)
  cat: createMaskFromAscii('cat', [
    '#......#',
    '##....##',
    '########',
    '########',
    '########',
    '.######.',
    '..####..',
    '...##...',
  ]),

  // 5. Dog (8x8)
  dog: createMaskFromAscii('dog', [
    '..####..',
    '.######.',
    '########',
    '########',
    '########',
    '.##..##.',
    '###..###',
    '........',
  ]),

  // 6. Rocket (7x9)
  rocket: createMaskFromAscii('rocket', [
    '...#...',
    '..###..',
    '..###..',
    '.#####.',
    '.#####.',
    '#######',
    '#######',
    '#..#..#',
    '#.....#',
  ]),

  // 7. Tree (8x9)
  tree: createMaskFromAscii('tree', [
    '...##...',
    '..####..',
    '.######.',
    '..####..',
    '.######.',
    '########',
    '...##...',
    '...##...',
    '...##...',
  ]),

  // 8. Diamond (9x9)
  diamond: createMaskFromAscii('diamond', [
    '....#....',
    '...###...',
    '..#####..',
    '.#######.',
    '#########',
    '.#######.',
    '..#####..',
    '...###...',
    '....#....',
  ]),

  // 9. Crown (9x7)
  crown: createMaskFromAscii('crown', [
    '#...#...#',
    '##.###.##',
    '#########',
    '#########',
    '.#######.',
    '.#######.',
    '.........',
  ]),

  // 10. Flower (9x9)
  flower: createMaskFromAscii('flower', [
    '...###...',
    '.#######.',
    '..#####..',
    '####.####',
    '####.####',
    '..#####..',
    '.#######.',
    '...###...',
    '.........',
  ]),

  // 11. Fish (9x7)
  fish: createMaskFromAscii('fish', [
    '...#####.',
    '..#######',
    '########.',
    '#########',
    '########.',
    '..#######',
    '...#####.',
  ]),

  // 12. Bird (9x7)
  bird: createMaskFromAscii('bird', [
    '..#......',
    '.###...#.',
    '#####.###',
    '#########',
    '.#######.',
    '..#####..',
    '...###...',
  ]),

  // 13. Cross (7x7)
  cross: createMaskFromAscii('cross', [
    '..###..',
    '..###..',
    '#######',
    '#######',
    '#######',
    '..###..',
    '..###..',
  ]),

  // 14. Ring / Donut (8x8)
  ring: createMaskFromAscii('ring', [
    '.######.',
    '########',
    '##....##',
    '##....##',
    '##....##',
    '##....##',
    '########',
    '.######.',
  ]),

  // 15. Hourglass (7x7)
  hourglass: createMaskFromAscii('hourglass', [
    '#######',
    '.#####.',
    '..###..',
    '...#...',
    '..###..',
    '.#####.',
    '#######',
  ]),

  // 16. Spiral (7x7)
  spiral: createMaskFromAscii('spiral', [
    '#######',
    '#.....#',
    '#.###.#',
    '#.#.#.#',
    '#.#...#',
    '#.#####',
    '.......',
  ]),
};

export function getBoardMask(name?: string): BoardMask | undefined {
  if (!name) return undefined;
  return BOARD_MASKS[name.toLowerCase()];
}

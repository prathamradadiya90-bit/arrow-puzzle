import { CustomLevelService } from '../src/game/creator/CustomLevelService';
import { ArrowDefinition } from '../src/types/game';

describe('Custom Level Service & Code Sharing', () => {
  test('Encodes and decodes custom level correctly', () => {
    const arrows: ArrowDefinition[] = [
      {
        id: 'c1',
        type: 'straight',
        head: { x: 1, y: 1 },
        segments: [{ x: 1, y: 1 }],
        direction: 'UP',
      },
      {
        id: 'c2',
        type: 'straight',
        head: { x: 2, y: 1 },
        segments: [{ x: 2, y: 1 }],
        direction: 'RIGHT',
      },
    ];

    const code = CustomLevelService.encodeLevelToCode({
      width: 4,
      height: 4,
      arrows,
    });

    expect(typeof code).toBe('string');
    expect(code.length).toBeGreaterThan(0);

    const decoded = CustomLevelService.decodeCodeToLevel(code);
    expect(decoded).not.toBeNull();
    expect(decoded?.arrows.length).toBe(2);
    expect(decoded?.metadata.width).toBe(4);
    expect(decoded?.metadata.height).toBe(4);
  });
});

import { describe, expect, it } from 'vitest';
import { GROUND_DECALS, RIVER_POINTS, SCENERY_PROPS } from '../src/data/scenery';
import { WORLD_HEIGHT, WORLD_WIDTH, ZONES } from '../src/data/world';
import {
  chromaKeyImageData,
  getGroundKeyForZone,
  GROUND_PATHS,
} from '../src/engine/assetLoader';

describe('AI sprite chroma-keying and 5-zone scenery', () => {
  it('removes outer magenta border and enclosed neon-magenta pockets while preserving character colors', () => {
    // 5x5 synthetic sprite: magenta border (255,0,255), white interior robe (240,240,240),
    // and an enclosed neon-magenta arm-gap pocket at (2,2)
    const w = 5;
    const h = 5;
    const data = new Uint8ClampedArray(w * h * 4);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 4;
        const isBorder = x === 0 || y === 0 || x === w - 1 || y === h - 1;
        if (isBorder || (x === 2 && y === 2)) {
          data[o] = 255;
          data[o + 1] = 0;
          data[o + 2] = 255;
          data[o + 3] = 255;
        } else {
          data[o] = 240;
          data[o + 1] = 240;
          data[o + 2] = 240;
          data[o + 3] = 255;
        }
      }
    }

    const res = chromaKeyImageData(data, w, h);

    // Outer border and enclosed neon-magenta pocket cleared
    expect(data[3]).toBe(0);
    expect(data[(2 * w + 2) * 4 + 3]).toBe(0);
    // White robe ring preserved
    expect(data[(1 * w + 1) * 4 + 3]).toBeGreaterThan(0);
    // Tight crop bounds match inner 3x3 character
    expect(res.minX).toBe(1);
    expect(res.minY).toBe(1);
    expect(res.maxX).toBe(3);
    expect(res.maxY).toBe(3);
  });

  it('provides rich scenery props and decals across all 5 world zones within bounds', () => {
    for (const z of ZONES) {
      const zoneProps = SCENERY_PROPS.filter((p) => p.zoneId === z.id);
      expect(zoneProps.length).toBeGreaterThanOrEqual(8);
    }

    for (const prop of SCENERY_PROPS) {
      expect(prop.x).toBeGreaterThanOrEqual(0);
      expect(prop.x).toBeLessThanOrEqual(WORLD_WIDTH);
      expect(prop.y).toBeGreaterThanOrEqual(0);
      expect(prop.y).toBeLessThanOrEqual(WORLD_HEIGHT);
    }

    expect(RIVER_POINTS.length).toBeGreaterThanOrEqual(5);
    expect(GROUND_DECALS.length).toBeGreaterThanOrEqual(8);
  });

  it('maps every world zone to a dedicated AI ground texture path across all 8 maps', () => {
    expect(ZONES.length).toBe(8);
    expect(WORLD_WIDTH).toBe(3600);
    expect(WORLD_HEIGHT).toBe(3600);
    const keys = ZONES.map((z) => getGroundKeyForZone(z.id));
    expect(new Set(keys).size).toBe(8);
    for (const k of keys) {
      expect(GROUND_PATHS[k]).toMatch(/^\.\/assets\/bg_.*\.jpg$/);
    }
  });
});

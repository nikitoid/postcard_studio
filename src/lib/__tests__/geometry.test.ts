import { describe, it, expect } from 'vitest';
import {
  DEFAULT_POSITION,
  getOrientation,
  clampPosition,
  getPresetCoordinates,
} from '../geometry';
import { FONTS, COLOR_SWATCHES } from '../../data/fonts';
import type { PresetPosition } from '../../types/postcard';

describe('geometry calculations', () => {
  describe('DEFAULT_POSITION', () => {
    it('defines a safe bottom default signature position within 80% maxWidth', () => {
      expect(DEFAULT_POSITION).toEqual({ xPct: 10, yPct: 76 });
    });
  });

  describe('getOrientation', () => {
    it('returns "landscape" when width > height', () => {
      expect(getOrientation(1920, 1080)).toBe('landscape');
      expect(getOrientation(800, 600)).toBe('landscape');
    });

    it('returns "portrait" when width < height', () => {
      expect(getOrientation(1080, 1920)).toBe('portrait');
      expect(getOrientation(600, 800)).toBe('portrait');
    });

    it('returns "square" when width === height', () => {
      expect(getOrientation(1000, 1000)).toBe('square');
      expect(getOrientation(500, 500)).toBe('square');
    });
  });

  describe('clampPosition', () => {
    const stageWidth = 1000;
    const stageHeight = 1000;
    const blockWidth = 200; // 20%
    const blockHeight = 100; // 10%

    it('keeps coordinates inside valid bounds', () => {
      const pos = { xPct: 30, yPct: 40 };
      expect(clampPosition(pos, blockWidth, blockHeight, stageWidth, stageHeight)).toEqual({
        xPct: 30,
        yPct: 40,
      });
    });

    it('prevents signature from going into negative coordinates', () => {
      const pos = { xPct: -15, yPct: -5 };
      expect(clampPosition(pos, blockWidth, blockHeight, stageWidth, stageHeight)).toEqual({
        xPct: 0,
        yPct: 0,
      });
    });

    it('prevents block right and bottom edges from overflowing stage boundaries', () => {
      // With blockWidth=200 and stageWidth=1000, maxXPct is 80 (80% + 20% = 100%)
      // With blockHeight=100 and stageHeight=1000, maxYPct is 90 (90% + 10% = 100%)
      const overflowingPos = { xPct: 95, yPct: 98 };
      expect(clampPosition(overflowingPos, blockWidth, blockHeight, stageWidth, stageHeight)).toEqual({
        xPct: 80,
        yPct: 90,
      });
    });

    it('clamps to 0 when block is larger than or equal to stage', () => {
      expect(clampPosition({ xPct: 50, yPct: 50 }, 1200, 1500, 1000, 1000)).toEqual({
        xPct: 0,
        yPct: 0,
      });
    });

    it('gracefully handles 0 or negative stage dimensions by clamping to 0..100', () => {
      expect(clampPosition({ xPct: -10, yPct: 150 }, 100, 50, 0, 0)).toEqual({
        xPct: 0,
        yPct: 100,
      });
      expect(clampPosition({ xPct: 45, yPct: 75 }, 100, 50, -500, -500)).toEqual({
        xPct: 45,
        yPct: 75,
      });
    });
  });

  describe('getPresetCoordinates', () => {
    const stageWidth = 1000;
    const stageHeight = 1000;
    const blockWidth = 200; // 20%
    const blockHeight = 100; // 10%
    const padding = 6; // 6%

    // Expected coordinates:
    // Left: 6%
    // Center X: 50% - 20%/2 = 40%
    // Right: 100% - 6% - 20% = 74%
    // Top: 6%
    // Center Y: 50% - 10%/2 = 45%
    // Bottom: 100% - 6% - 10% = 84%

    const testCases: Array<{ preset: PresetPosition; expected: { xPct: number; yPct: number } }> = [
      { preset: 'top-left', expected: { xPct: 6, yPct: 6 } },
      { preset: 'top-center', expected: { xPct: 40, yPct: 6 } },
      { preset: 'top-right', expected: { xPct: 74, yPct: 6 } },
      { preset: 'center-left', expected: { xPct: 6, yPct: 45 } },
      { preset: 'center', expected: { xPct: 40, yPct: 45 } },
      { preset: 'center-right', expected: { xPct: 74, yPct: 45 } },
      { preset: 'bottom-left', expected: { xPct: 6, yPct: 84 } },
      { preset: 'bottom-center', expected: { xPct: 40, yPct: 84 } },
      { preset: 'bottom-right', expected: { xPct: 74, yPct: 84 } },
    ];

    testCases.forEach(({ preset, expected }) => {
      it(`calculates correct coordinates for preset "${preset}"`, () => {
        const coords = getPresetCoordinates(preset, blockWidth, blockHeight, stageWidth, stageHeight, padding);
        expect(coords.xPct).toBeCloseTo(expected.xPct, 5);
        expect(coords.yPct).toBeCloseTo(expected.yPct, 5);
      });
    });

    it('respects custom padding percentage', () => {
      const customPadding = 10;
      const topLeft = getPresetCoordinates('top-left', blockWidth, blockHeight, stageWidth, stageHeight, customPadding);
      expect(topLeft).toEqual({ xPct: 10, yPct: 10 });

      const bottomRight = getPresetCoordinates('bottom-right', blockWidth, blockHeight, stageWidth, stageHeight, customPadding);
      // 100 - 10 - 20 = 70; 100 - 10 - 10 = 80
      expect(bottomRight).toEqual({ xPct: 70, yPct: 80 });
    });
  });
});

describe('typography and colors configuration', () => {
  it('contains at least 8 Cyrillic-supported fonts in FONTS', () => {
    expect(FONTS.length).toBeGreaterThanOrEqual(8);

    const fontIds = FONTS.map((f) => f.id);
    const requiredFontIds = [
      'inter',
      'montserrat',
      'playfair-display',
      'cormorant-garamond',
      'caveat',
      'marck-script',
      'bad-script',
      'neucha',
    ];

    requiredFontIds.forEach((id) => {
      expect(fontIds).toContain(id);
    });

    FONTS.forEach((font) => {
      expect(font.id).toBeTruthy();
      expect(font.name).toBeTruthy();
      expect(font.fontFamily).toBeTruthy();
      expect(['sans', 'serif', 'script', 'display']).toContain(font.category);
    });
  });

  it('contains color swatches with required archival editorial palette', () => {
    expect(COLOR_SWATCHES.length).toBeGreaterThanOrEqual(6);
    const swatchMap = new Map(COLOR_SWATCHES.map((s) => [s.id, s.value]));

    expect(swatchMap.get('pine')).toBe('#1F4D34');
    expect(swatchMap.get('white')).toBe('#FFFFFF');
    expect(swatchMap.get('archival-red')).toBe('#B42C23');
    expect(swatchMap.get('gold')).toBe('#8C6A2B');
    expect(swatchMap.get('graphite')).toBe('#1F1B16');
    expect(swatchMap.get('slate')).toBe('#3F5C7A');
  });
});

import type { CardOrientation, Position, PresetPosition } from '../types/postcard';

export const DEFAULT_POSITION: Position = {
  xPct: 55,
  yPct: 78,
};

/**
 * Determines card orientation based on its dimensions.
 */
export function getOrientation(width: number, height: number): CardOrientation {
  if (width === height) {
    return 'square';
  }
  return width > height ? 'landscape' : 'portrait';
}

/**
 * Clamps coordinates so that the signature block never exceeds the card boundary.
 * 0 <= xPct <= maxXPct, where maxXPct = Math.max(0, 100 - (blockWidthPx / stageWidthPx) * 100).
 * If stage dimensions are 0 or negative, clamps to 0..100.
 */
export function clampPosition(
  pos: Position,
  blockWidthPx: number,
  blockHeightPx: number,
  stageWidthPx: number,
  stageHeightPx: number,
): Position {
  if (stageWidthPx <= 0 || stageHeightPx <= 0) {
    return {
      xPct: Math.min(100, Math.max(0, pos.xPct)),
      yPct: Math.min(100, Math.max(0, pos.yPct)),
    };
  }

  const blockWidthPct = (blockWidthPx / stageWidthPx) * 100;
  const blockHeightPct = (blockHeightPx / stageHeightPx) * 100;

  const maxXPct = Math.max(0, 100 - blockWidthPct);
  const maxYPct = Math.max(0, 100 - blockHeightPct);

  return {
    xPct: Math.min(maxXPct, Math.max(0, pos.xPct)),
    yPct: Math.min(maxYPct, Math.max(0, pos.yPct)),
  };
}

/**
 * Calculates exact xPct and yPct for a 3x3 preset grid,
 * taking block dimensions into account so that centered blocks are truly centered,
 * and boundary blocks respect the paddingPct margin.
 */
export function getPresetCoordinates(
  preset: PresetPosition,
  blockWidthPx: number,
  blockHeightPx: number,
  stageWidthPx: number,
  stageHeightPx: number,
  paddingPct = 6,
): Position {
  const blockWidthPct = stageWidthPx > 0 ? (blockWidthPx / stageWidthPx) * 100 : 0;
  const blockHeightPct = stageHeightPx > 0 ? (blockHeightPx / stageHeightPx) * 100 : 0;

  let rawXPct: number;
  let rawYPct: number;

  // Horizontal calculation
  if (preset.endsWith('-left')) {
    rawXPct = paddingPct;
  } else if (preset.endsWith('-right')) {
    rawXPct = 100 - paddingPct - blockWidthPct;
  } else {
    // center horizontally: top-center, center, bottom-center
    rawXPct = 50 - blockWidthPct / 2;
  }

  // Vertical calculation
  if (preset.startsWith('top-')) {
    rawYPct = paddingPct;
  } else if (preset.startsWith('bottom-')) {
    rawYPct = 100 - paddingPct - blockHeightPct;
  } else {
    // center vertically: center-left, center, center-right
    rawYPct = 50 - blockHeightPct / 2;
  }

  return clampPosition(
    { xPct: rawXPct, yPct: rawYPct },
    blockWidthPx,
    blockHeightPx,
    stageWidthPx,
    stageHeightPx,
  );
}

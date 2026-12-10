export const DEFAULT_FOCAL = { x: 50, y: 50 };
export const DEFAULT_IMAGE_POSITION = "50% 50%";

const LEGACY_POSITIONS: Record<string, { x: number; y: number }> = {
  "left top": { x: 0, y: 0 },
  "center top": { x: 50, y: 0 },
  "right top": { x: 100, y: 0 },
  "left center": { x: 0, y: 50 },
  "center center": { x: 50, y: 50 },
  "right center": { x: 100, y: 50 },
  "left bottom": { x: 0, y: 100 },
  "center bottom": { x: 50, y: 100 },
  "right bottom": { x: 100, y: 100 },
};

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value));
}

export function parseImagePosition(value?: string | null) {
  if (!value) return DEFAULT_FOCAL;

  const trimmed = value.trim().toLowerCase();
  if (LEGACY_POSITIONS[trimmed]) {
    return LEGACY_POSITIONS[trimmed];
  }

  const percentMatch = trimmed.match(/^(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/);
  if (percentMatch) {
    return {
      x: clampPercent(parseFloat(percentMatch[1])),
      y: clampPercent(parseFloat(percentMatch[2])),
    };
  }

  const numericMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)$/);
  if (numericMatch) {
    return {
      x: clampPercent(parseFloat(numericMatch[1])),
      y: clampPercent(parseFloat(numericMatch[2])),
    };
  }

  return DEFAULT_FOCAL;
}

export function formatImagePosition(x: number, y: number) {
  const round = (n: number) => Math.round(clampPercent(n) * 10) / 10;
  return `${round(x)}% ${round(y)}%`;
}

export function imagePositionStyle(value?: string | null) {
  const { x, y } = parseImagePosition(value);
  return { objectPosition: `${x}% ${y}%` };
}

export function imagePositionWithYOffset(value?: string | null, yOffset = 0) {
  const { x, y } = parseImagePosition(value);
  return formatImagePosition(x, y + yOffset);
}

/** @deprecated Use parseImagePosition — kept for any legacy imports */
export function normalizeImagePosition(value?: string | null) {
  const { x, y } = parseImagePosition(value);
  if (x === 0 && y === 0) return "left top";
  if (x === 50 && y === 0) return "center top";
  if (x === 100 && y === 0) return "right top";
  if (x === 0 && y === 50) return "left center";
  if (x === 50 && y === 50) return "center center";
  if (x === 100 && y === 50) return "right center";
  if (x === 0 && y === 100) return "left bottom";
  if (x === 50 && y === 100) return "center bottom";
  if (x === 100 && y === 100) return "right bottom";
  return formatImagePosition(x, y);
}

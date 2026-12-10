export interface HeadingRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ProximityTargetResult {
  active: boolean;
  localX: number;
  localY: number;
  distance: number;
}

export interface ProximityStepResult {
  x: number;
  y: number;
  settled: boolean;
}

export const PROXIMITY_RADIUS_PX = 80;
export const PROXIMITY_ACTIVATION_DISTANCE_PX = 84;
export const PROXIMITY_LERP_RATE = 14;
export const PROXIMITY_SETTLE_EPSILON_PX = 0.25;
export const PROXIMITY_FADE_TRANSITION =
  'opacity 450ms cubic-bezier(0.22, 1, 0.36, 1)';
export const PROXIMITY_HIGHLIGHT_COLOR = '#E8B9C8';
export const PROXIMITY_HIGHLIGHT_MID_COLOR = '#DDA3B6';
export const PROXIMITY_HIGHLIGHT_GRADIENT = `radial-gradient(${PROXIMITY_RADIUS_PX}px circle at var(--hl-x, -240px) var(--hl-y, -240px), var(--color-selected, ${PROXIMITY_HIGHLIGHT_COLOR}) 0%, var(--color-brand-secondary-hover, ${PROXIMITY_HIGHLIGHT_MID_COLOR}) 44%, rgba(232, 185, 200, 0.36) 72%, rgba(232, 185, 200, 0) 100%)`;

/**
 * Shortest Euclidean distance in CSS pixels from pointer (x, y)
 * to the axis-aligned bounding box of a heading.
 * Returns 0 when the pointer is directly over the heading box.
 */
export function computeDistanceToRect(
  cursorX: number,
  cursorY: number,
  rect: HeadingRect
): number {
  if (
    !Number.isFinite(cursorX) ||
    !Number.isFinite(cursorY) ||
    !Number.isFinite(rect.left) ||
    !Number.isFinite(rect.top) ||
    !Number.isFinite(rect.width) ||
    !Number.isFinite(rect.height) ||
    rect.width <= 0 ||
    rect.height <= 0
  ) {
    return Number.POSITIVE_INFINITY;
  }

  const right = rect.left + rect.width;
  const bottom = rect.top + rect.height;

  const dx =
    cursorX < rect.left
      ? rect.left - cursorX
      : cursorX > right
      ? cursorX - right
      : 0;
  const dy =
    cursorY < rect.top
      ? rect.top - cursorY
      : cursorY > bottom
      ? cursorY - bottom
      : 0;

  return Math.hypot(dx, dy);
}

/**
 * Determines whether the pointer is near or over the heading and returns
 * cursor coordinates in the heading's local coordinate space.
 */
export function computeProximityTarget(
  cursorX: number,
  cursorY: number,
  rect: HeadingRect,
  maxDistance: number = PROXIMITY_ACTIVATION_DISTANCE_PX
): ProximityTargetResult {
  const distance = computeDistanceToRect(cursorX, cursorY, rect);
  const localX = Number.isFinite(cursorX) && Number.isFinite(rect.left) ? cursorX - rect.left : 0;
  const localY = Number.isFinite(cursorY) && Number.isFinite(rect.top) ? cursorY - rect.top : 0;

  return {
    active: distance <= maxDistance,
    localX,
    localY,
    distance,
  };
}

/**
 * Frame-rate independent exponential lerp step for silky cursor-tracking highlight.
 */
export function stepProximityPosition(
  currentX: number,
  currentY: number,
  targetX: number,
  targetY: number,
  dtSeconds: number,
  snap: boolean = false,
  lerpRate: number = PROXIMITY_LERP_RATE
): ProximityStepResult {
  if (snap || !Number.isFinite(currentX) || !Number.isFinite(currentY)) {
    return { x: targetX, y: targetY, settled: true };
  }

  const clampedDt = Math.min(0.06, Math.max(0.001, dtSeconds));
  const alpha = 1 - Math.exp(-lerpRate * clampedDt);

  const nextX = currentX + (targetX - currentX) * alpha;
  const nextY = currentY + (targetY - currentY) * alpha;

  const dx = Math.abs(targetX - nextX);
  const dy = Math.abs(targetY - nextY);
  if (dx < PROXIMITY_SETTLE_EPSILON_PX && dy < PROXIMITY_SETTLE_EPSILON_PX) {
    return { x: targetX, y: targetY, settled: true };
  }

  return { x: nextX, y: nextY, settled: false };
}

import {
  evaluateCubicBezier,
  getRectCenter,
  type FlyBezierCurve,
  type FlyFrameSample,
  type Point2D,
  type RectBox,
} from './fly-to-cart';

export const FLY_TO_BIN_DURATION_MS = 740;
export const FLY_TO_BIN_DETACH_END_RATIO = 100 / FLY_TO_BIN_DURATION_MS; // ~0.135
export const FLY_TO_BIN_ARRIVAL_START_RATIO = 580 / FLY_TO_BIN_DURATION_MS; // ~0.784

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

export function getBagItemVariantKey(
  productId: string,
  color: string,
  size: string
): string {
  return `${productId}::${color.trim().toLowerCase()}::${size.trim().toLowerCase()}`;
}

export function canTriggerDeleteFlight(
  activeKeys: ReadonlySet<string>,
  itemKey: string
): boolean {
  return !activeKeys.has(itemKey);
}

/**
 * Provides a safe viewport target coordinate when the Order Summary delete bin
 * is temporarily scrolled out of view or unmeasurable, guaranteeing the flight
 * always completes cleanly.
 */
export function resolveFallbackBinTarget(
  viewportWidth: number,
  viewportHeight: number,
  isRtl = false
): RectBox {
  const safeW = Math.max(320, viewportWidth);
  const safeH = Math.max(480, viewportHeight);
  const isDesktop = safeW >= 1024;
  const centerX = isDesktop
    ? isRtl
      ? safeW * 0.28
      : safeW * 0.72
    : safeW * 0.5;
  const centerY = clamp(safeH - 132, 160, safeH - 88);

  return {
    left: centerX - 22,
    top: centerY - 22,
    width: 44,
    height: 44,
  };
}

/**
 * Computes a smooth cubic Bézier arc from the clicked bag card's portrait thumbnail
 * down/across into the centered Burgundy Delete Bin below the Order Summary.
 */
export function computeFlyToBinCurve(
  source: RectBox,
  target: RectBox,
  viewportWidth = 1440,
  viewportHeight = 900
): FlyBezierCurve {
  const p0 = getRectCenter(source);
  const p3 = getRectCenter(target);

  const dx = p3.x - p0.x;
  const dy = p3.y - p0.y;
  const dist = Math.hypot(dx, dy);

  // Elegant upward/outward arc before descending cleanly into the bin
  const arcLift = clamp(dist * 0.24 + 44, 52, 150);
  const lateralSweep =
    Math.abs(dx) > 40
      ? Math.sign(dx) * Math.min(72, Math.abs(dx) * 0.16)
      : (p0.x > viewportWidth * 0.5 ? -1 : 1) * 68;

  const p1: Point2D = {
    x: clamp(p0.x + dx * 0.34 + lateralSweep * 0.55, 24, Math.max(24, viewportWidth - 24)),
    y: clamp(p0.y - arcLift, 24, Math.max(24, viewportHeight - 24)),
  };

  const p2: Point2D = {
    x: clamp(p0.x + dx * 0.84 + lateralSweep * 0.25, 24, Math.max(24, viewportWidth - 24)),
    y: clamp(
      Math.min(p3.y - 36, p0.y + dy * 0.45 - arcLift * 0.28),
      24,
      Math.max(24, viewportHeight - 24)
    ),
  };

  return { p0, p1, p2, p3 };
}

/**
 * Evaluates the 3-phase "Fly Into the Bin" trajectory:
 *  1) 0–100ms   : gentle detach lift (scale 1.0 -> 1.04)
 *  2) 100–580ms : curved cubic Bézier arc toward the Burgundy bin (scale 1.04 -> 0.22)
 *  3) 580–740ms : graceful entry into bin (scale 0.22 -> 0.08, opacity -> 0)
 */
export function sampleFlyToBinFrame(
  curve: FlyBezierCurve,
  rawProgress: number
): FlyFrameSample {
  const p = clamp(rawProgress, 0, 1);
  const dx = curve.p3.x - curve.p0.x;
  const tiltDir = Math.abs(dx) > 10 ? Math.sign(dx) : 1;

  if (p < FLY_TO_BIN_DETACH_END_RATIO) {
    const localT = easeOutCubic(p / FLY_TO_BIN_DETACH_END_RATIO);
    return {
      x: curve.p0.x,
      y: curve.p0.y - 8 * localT,
      scale: 1 + 0.04 * localT,
      rotateDeg: tiltDir * 2 * localT,
      opacity: 1,
      shadowOpacity: 0.14 + 0.12 * localT,
      hasArrived: false,
    };
  }

  if (p < FLY_TO_BIN_ARRIVAL_START_RATIO) {
    const flightLinear =
      (p - FLY_TO_BIN_DETACH_END_RATIO) /
      (FLY_TO_BIN_ARRIVAL_START_RATIO - FLY_TO_BIN_DETACH_END_RATIO);
    const flightEased = easeInOutQuart(flightLinear);
    const pos = evaluateCubicBezier(curve, flightEased);

    const carryLift = (1 - easeOutCubic(Math.min(1, flightLinear * 2.4))) * -8;
    const scale = 1.04 - (1.04 - 0.22) * easeOutCubic(flightLinear);
    const arcTilt = Math.sin(flightLinear * Math.PI) * 11 * tiltDir;

    return {
      x: pos.x,
      y: pos.y + carryLift,
      scale,
      rotateDeg: arcTilt,
      opacity: flightLinear > 0.85 ? clamp(1 - (flightLinear - 0.85) * 1.4, 0.78, 1) : 1,
      shadowOpacity: 0.26 * (1 - flightLinear * 0.55),
      hasArrived: false,
    };
  }

  const arriveLinear =
    (p - FLY_TO_BIN_ARRIVAL_START_RATIO) / (1 - FLY_TO_BIN_ARRIVAL_START_RATIO);
  const arriveEased = easeInCubic(arriveLinear);

  return {
    x: curve.p3.x,
    y: curve.p3.y + 2 * arriveEased,
    scale: 0.22 - (0.22 - 0.07) * arriveEased,
    rotateDeg: tiltDir * 4 * (1 - arriveEased),
    opacity: clamp(0.78 * (1 - arriveEased), 0, 1),
    shadowOpacity: 0.08 * (1 - arriveEased),
    hasArrived: true,
  };
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FlyBezierCurve {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
}

export interface FlyFrameSample {
  x: number;
  y: number;
  scale: number;
  rotateDeg: number;
  opacity: number;
  shadowOpacity: number;
  hasArrived: boolean;
}

export const FLY_TOTAL_DURATION_MS = 850;
export const FLY_PICKUP_END_RATIO = 120 / FLY_TOTAL_DURATION_MS; // ~0.141
export const FLY_ARRIVAL_START_RATIO = 700 / FLY_TOTAL_DURATION_MS; // ~0.824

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

export function getRectCenter(rect: RectBox): Point2D {
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

/**
 * Computes a smooth cubic Bézier trajectory between any source product image
 * and the fixed bottom navigation shopping cart icon, dynamically curving
 * regardless of viewport size, scroll position, or RTL/LTR direction.
 */
export function computeDynamicFlyCurve(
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

  // Upward lift scales cleanly with travel distance while staying inside viewport
  const liftY = clamp(dist * 0.28 + 56, 68, 175);

  // If product is nearly aligned vertically with the cart (e.g. center column),
  // introduce a graceful lateral arc so trajectory is always visibly curved.
  const lateralOffset =
    Math.abs(dx) > 48
      ? -Math.sign(dx) * Math.min(96, Math.abs(dx) * 0.22)
      : (p0.x > viewportWidth * 0.5 ? -1 : 1) * 76;

  const p1: Point2D = {
    x: clamp(p0.x + dx * 0.22 + lateralOffset, 28, Math.max(28, viewportWidth - 28)),
    y: clamp(p0.y - liftY, 24, Math.max(24, viewportHeight - 24)),
  };

  const p2: Point2D = {
    x: clamp(p0.x + dx * 0.78 + lateralOffset * 0.32, 28, Math.max(28, viewportWidth - 28)),
    y: clamp(
      Math.min(p3.y - 34, p0.y + dy * 0.52 - liftY * 0.35),
      24,
      Math.max(24, viewportHeight - 24)
    ),
  };

  return { p0, p1, p2, p3 };
}

/**
 * Evaluates P(t) = (1-t)^3 P0 + 3(1-t)^2 t P1 + 3(1-t) t^2 P2 + t^3 P3.
 */
export function evaluateCubicBezier(curve: FlyBezierCurve, rawT: number): Point2D {
  const t = clamp(rawT, 0, 1);
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  const uuu = uu * u;
  const ttt = tt * t;

  return {
    x:
      uuu * curve.p0.x +
      3 * uu * t * curve.p1.x +
      3 * u * tt * curve.p2.x +
      ttt * curve.p3.x,
    y:
      uuu * curve.p0.y +
      3 * uu * t * curve.p1.y +
      3 * u * tt * curve.p2.y +
      ttt * curve.p3.y,
  };
}

/**
 * Evaluates the 3-phase "Add to Cart" motion curve at normalized progress [0, 1]:
 *  1) 0–120ms   : subtle pickup lift & scale swell (1.0 -> 1.06)
 *  2) 120–700ms : curved cubic Bézier flight, gradual shrink (1.06 -> 0.24), subtle tilt
 *  3) 700–850ms : arrival shrink & fade inside the cart icon (0.24 -> 0.06, opacity -> 0)
 */
export function sampleFlyToCartFrame(
  curve: FlyBezierCurve,
  rawProgress: number
): FlyFrameSample {
  const p = clamp(rawProgress, 0, 1);
  const dx = curve.p3.x - curve.p0.x;
  const tiltDirection = Math.abs(dx) > 12 ? Math.sign(dx) : 1;

  // Phase 1: Pickup (0 - 120ms)
  if (p < FLY_PICKUP_END_RATIO) {
    const localT = easeOutCubic(p / FLY_PICKUP_END_RATIO);
    return {
      x: curve.p0.x,
      y: curve.p0.y - 10 * localT,
      scale: 1 + 0.06 * localT,
      rotateDeg: tiltDirection * 1.5 * localT,
      opacity: 1,
      shadowOpacity: 0.14 + 0.14 * localT,
      hasArrived: false,
    };
  }

  // Phase 2: Curved Bezier Flight (120 - 700ms)
  if (p < FLY_ARRIVAL_START_RATIO) {
    const flightLinear =
      (p - FLY_PICKUP_END_RATIO) / (FLY_ARRIVAL_START_RATIO - FLY_PICKUP_END_RATIO);
    const flightEased = easeInOutQuart(flightLinear);
    const bezierPos = evaluateCubicBezier(curve, flightEased);

    // Blend out the -10px pickup lift seamlessly at the start of the flight
    const liftCarryOver = (1 - easeOutCubic(Math.min(1, flightLinear * 2.5))) * -10;
    const scale = 1.06 - (1.06 - 0.2) * easeOutCubic(flightLinear);
    const arcTilt = Math.sin(flightLinear * Math.PI) * 9 * tiltDirection;

    return {
      x: bezierPos.x,
      y: bezierPos.y + liftCarryOver,
      scale,
      rotateDeg: arcTilt,
      opacity: 1,
      shadowOpacity: 0.28 * (1 - flightLinear * 0.55),
      hasArrived: false,
    };
  }

  // Phase 3: Arrival inside Cart Icon (700 - 850ms)
  const arriveLinear =
    (p - FLY_ARRIVAL_START_RATIO) / (1 - FLY_ARRIVAL_START_RATIO);
  const arriveEased = easeInCubic(arriveLinear);

  return {
    x: curve.p3.x,
    y: curve.p3.y + 3 * arriveEased,
    scale: 0.2 - (0.2 - 0.05) * arriveEased,
    rotateDeg: 0,
    opacity: clamp(1 - arriveEased, 0, 1),
    shadowOpacity: 0.1 * (1 - arriveEased),
    hasArrived: true,
  };
}

export interface FlyImageCandidateInput {
  expectedProductId: string;
  imgProductId?: string;
  currentSrc?: string;
  srcAttr?: string;
  fallbackSrc: string;
  complete?: boolean;
  naturalWidth?: number;
}

export interface FlyImageResolution {
  matchesProduct: boolean;
  imageSrc: string;
  fallbackSrc: string;
  isLoaded: boolean;
}

/**
 * Resolves the exact image source for a clicked product, rejecting mismatched
 * image elements, preferring the browser-decoded currentSrc, and tracking
 * whether the image is already loaded.
 */
export function resolveFlyImageCandidate(
  input: FlyImageCandidateInput
): FlyImageResolution {
  const matchesProduct =
    !input.imgProductId || input.imgProductId === input.expectedProductId;

  if (!matchesProduct) {
    return {
      matchesProduct: false,
      imageSrc: input.fallbackSrc,
      fallbackSrc: input.fallbackSrc,
      isLoaded: false,
    };
  }

  const liveSrc = (input.currentSrc || input.srcAttr || '').trim();
  const isLoaded = Boolean(
    input.complete && (input.naturalWidth ?? 0) > 0 && liveSrc
  );

  return {
    matchesProduct: true,
    imageSrc: liveSrc || input.fallbackSrc,
    fallbackSrc: input.fallbackSrc,
    isLoaded,
  };
}

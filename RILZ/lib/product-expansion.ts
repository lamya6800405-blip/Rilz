import type { RectBox } from './fly-to-cart';

export type ProductCardOriginScope =
  | 'home'
  | 'womens'
  | 'accessories'
  | 'storefront'
  | 'favorites'
  | 'other';

export type ExpansionPhase = 'closed' | 'opening' | 'open' | 'closing';

export interface ProductDetailOrigin {
  productId: string;
  scope: ProductCardOriginScope;
  cardRect: RectBox;
  imageRect: RectBox;
  cardRadius: number;
  imageTopRadius: number;
  imageBottomRadius: number;
  imageSrc: string;
  fallbackSrc: string;
  isImageLoaded: boolean;
  scrollX: number;
  scrollY: number;
}

export interface ProductDetailTargetLayout {
  cardRect: RectBox;
  imageRect: RectBox;
  cardRadius: number;
  imageTopRadius: number;
  imageBottomRadius: number;
}

export interface ProductExpansionTiming {
  openDurationMs: number;
  closeDurationMs: number;
  isMobile: boolean;
  reducedMotion: boolean;
  ease: readonly [number, number, number, number];
}

export interface InterpolatedExpansionFrame {
  cardRect: RectBox;
  cardRadius: number;
  imageRelativeRect: RectBox;
  imageTopRadius: number;
  imageBottomRadius: number;
  backdropOpacity: number;
  ghostOpacity: number;
  detailOpacity: number;
  detailTranslateY: number;
  easedProgress: number;
}

export function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerpValue(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Evaluates a cubic-bezier(p1x, p1y, p2x, p2y) curve at normalized time x in [0, 1].
 * Defaults to the luxury editorial deceleration curve (0.22, 1, 0.36, 1).
 */
export function sampleCubicBezier(
  x: number,
  p1x = 0.22,
  p1y = 1,
  p2x = 0.36,
  p2y = 1
): number {
  const clamped = clampUnit(x);
  if (clamped === 0) return 0;
  if (clamped === 1) return 1;

  const sampleCurveX = (t: number) =>
    ((1 - 3 * p2x + 3 * p1x) * t + (3 * p2x - 6 * p1x)) * t * t + 3 * p1x * t;
  const sampleCurveY = (t: number) =>
    ((1 - 3 * p2y + 3 * p1y) * t + (3 * p2y - 6 * p1y)) * t * t + 3 * p1y * t;
  const sampleDerivativeX = (t: number) =>
    (3 * (1 - 3 * p2x + 3 * p1x) * t + 2 * (3 * p2x - 6 * p1x)) * t + 3 * p1x;

  let t = clamped;
  for (let i = 0; i < 6; i += 1) {
    const err = sampleCurveX(t) - clamped;
    if (Math.abs(err) < 1e-5) break;
    const dx = sampleDerivativeX(t);
    if (Math.abs(dx) < 1e-6) break;
    t -= err / dx;
  }

  if (t < 0 || t > 1 || Number.isNaN(t)) {
    let low = 0;
    let high = 1;
    t = clamped;
    for (let i = 0; i < 12; i += 1) {
      const mid = (low + high) / 2;
      if (sampleCurveX(mid) < clamped) {
        low = mid;
      } else {
        high = mid;
      }
      t = mid;
    }
  }

  return clampUnit(sampleCurveY(Math.max(0, Math.min(1, t))));
}

/**
 * Returns editorial shared-element transition durations matching desktop (550-750ms),
 * mobile (450-650ms), and prefers-reduced-motion budgets.
 */
export function getExpansionTiming(
  viewportWidth: number,
  reducedMotion: boolean
): ProductExpansionTiming {
  const isMobile = viewportWidth < 768;
  if (reducedMotion) {
    return {
      openDurationMs: 170,
      closeDurationMs: 145,
      isMobile,
      reducedMotion: true,
      ease: [0.22, 1, 0.36, 1],
    };
  }

  if (isMobile) {
    return {
      openDurationMs: 560,
      closeDurationMs: 490,
      isMobile: true,
      reducedMotion: false,
      ease: [0.22, 1, 0.36, 1],
    };
  }

  return {
    openDurationMs: 650,
    closeDurationMs: 580,
    isMobile: false,
    reducedMotion: false,
    ease: [0.22, 1, 0.36, 1],
  };
}

/**
 * Guards against duplicate launches and rapid repeated clicks while an expansion
 * or collapse transition is already active.
 */
export function canStartProductExpansion(phase: ExpansionPhase): boolean {
  return phase === 'closed';
}

/**
 * Validates whether a resolved card bounding box is usable as an in-viewport
 * FLIP origin or return destination without jumping off-screen.
 */
export function isReturnRectVisible(
  rect: RectBox | null | undefined,
  viewportWidth: number,
  viewportHeight: number
): rect is RectBox {
  if (!rect) return false;
  if (
    !Number.isFinite(rect.left) ||
    !Number.isFinite(rect.top) ||
    !Number.isFinite(rect.width) ||
    !Number.isFinite(rect.height)
  ) {
    return false;
  }
  if (rect.width < 24 || rect.height < 24) return false;

  const right = rect.left + rect.width;
  const bottom = rect.top + rect.height;

  if (bottom < -120 || rect.top > viewportHeight + 120) return false;
  if (right < -80 || rect.left > viewportWidth + 80) return false;

  return true;
}

/**
 * Computes a deterministic fallback target modal geometry when DOM measurement
 * is not yet available (e.g., unit tests or pre-layout calculation).
 */
export function computeFallbackTargetLayout(
  viewportWidth: number,
  viewportHeight: number
): ProductDetailTargetLayout {
  const isDesktop = viewportWidth >= 768;
  const padding = isDesktop ? 32 : 12;
  const width = Math.min(896, Math.max(280, viewportWidth - padding * 2));
  const height = isDesktop
    ? Math.min(640, Math.max(460, viewportHeight - padding * 2))
    : Math.min(viewportHeight - padding * 2, 760);
  const left = Math.round((viewportWidth - width) / 2);
  const top = Math.round(Math.max(padding, (viewportHeight - height) / 2));
  const cardRadius = isDesktop ? 32 : 26;

  if (isDesktop) {
    const halfW = Math.round(width / 2);
    return {
      cardRect: { left, top, width, height },
      imageRect: { left, top, width: halfW, height },
      cardRadius,
      imageTopRadius: cardRadius,
      imageBottomRadius: cardRadius,
    };
  }

  const imgHeight = Math.round(Math.min(360, height * 0.48));
  return {
    cardRect: { left, top, width, height },
    imageRect: { left, top, width, height: imgHeight },
    cardRadius,
    imageTopRadius: cardRadius,
    imageBottomRadius: 20,
  };
}

/**
 * Computes the exact interpolated card shell box, image box (relative to shell),
 * radii, and progressive content opacities for progress t in [0, 1].
 * Used identically forward (opening: 0 -> 1) and backward (closing: 1 -> 0).
 */
export function computeExpansionFrame(
  origin: ProductDetailOrigin | null,
  target: ProductDetailTargetLayout,
  rawProgress: number,
  reducedMotion: boolean
): InterpolatedExpansionFrame {
  const t = clampUnit(rawProgress);
  const eased = sampleCubicBezier(t, 0.22, 1, 0.36, 1);

  if (!origin || reducedMotion) {
    const scale = lerpValue(origin ? 0.985 : 0.96, 1, eased);
    const width = target.cardRect.width * scale;
    const height = target.cardRect.height * scale;
    const left = target.cardRect.left + (target.cardRect.width - width) / 2;
    const top = target.cardRect.top + (target.cardRect.height - height) / 2 + (1 - eased) * 10;

    const imgRelLeft = (target.imageRect.left - target.cardRect.left) * scale;
    const imgRelTop = (target.imageRect.top - target.cardRect.top) * scale;
    const imgWidth = target.imageRect.width * scale;
    const imgHeight = target.imageRect.height * scale;

    return {
      cardRect: { left, top, width, height },
      cardRadius: target.cardRadius,
      imageRelativeRect: {
        left: imgRelLeft,
        top: imgRelTop,
        width: imgWidth,
        height: imgHeight,
      },
      imageTopRadius: target.imageTopRadius,
      imageBottomRadius: target.imageBottomRadius,
      backdropOpacity: eased,
      ghostOpacity: 0,
      detailOpacity: eased,
      detailTranslateY: 0,
      easedProgress: eased,
    };
  }

  const cardLeft = lerpValue(origin.cardRect.left, target.cardRect.left, eased);
  const cardTop = lerpValue(origin.cardRect.top, target.cardRect.top, eased);
  const cardWidth = lerpValue(origin.cardRect.width, target.cardRect.width, eased);
  const cardHeight = lerpValue(origin.cardRect.height, target.cardRect.height, eased);
  const cardRadius = lerpValue(origin.cardRadius, target.cardRadius, eased);

  const originImgRelLeft = origin.imageRect.left - origin.cardRect.left;
  const originImgRelTop = origin.imageRect.top - origin.cardRect.top;
  const targetImgRelLeft = target.imageRect.left - target.cardRect.left;
  const targetImgRelTop = target.imageRect.top - target.cardRect.top;

  const imgRelLeft = lerpValue(originImgRelLeft, targetImgRelLeft, eased);
  const imgRelTop = lerpValue(originImgRelTop, targetImgRelTop, eased);
  const imgWidth = lerpValue(origin.imageRect.width, target.imageRect.width, eased);
  const imgHeight = lerpValue(origin.imageRect.height, target.imageRect.height, eased);

  const imageTopRadius = lerpValue(origin.imageTopRadius, target.imageTopRadius, eased);
  const imageBottomRadius = lerpValue(origin.imageBottomRadius, target.imageBottomRadius, eased);

  const backdropOpacity = clampUnit(eased / 0.72);
  const ghostOpacity = clampUnit(1 - t / 0.26);
  const detailOpacity = clampUnit((t - 0.32) / 0.58);
  const detailTranslateY = (1 - detailOpacity) * 14;

  return {
    cardRect: {
      left: cardLeft,
      top: cardTop,
      width: cardWidth,
      height: cardHeight,
    },
    cardRadius,
    imageRelativeRect: {
      left: imgRelLeft,
      top: imgRelTop,
      width: imgWidth,
      height: imgHeight,
    },
    imageTopRadius,
    imageBottomRadius,
    backdropOpacity,
    ghostOpacity,
    detailOpacity,
    detailTranslateY,
    easedProgress: eased,
  };
}

export function parsePixelRadius(value: string | null | undefined, fallback: number): number {
  if (!value) return fallback;
  const firstToken = value.trim().split(/\s+/)[0];
  const parsed = Number.parseFloat(firstToken);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

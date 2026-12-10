import type { RectBox } from './fly-to-cart';
import {
  clampUnit,
  isReturnRectVisible,
  lerpValue,
  parsePixelRadius,
  sampleCubicBezier,
  type ExpansionPhase,
} from './product-expansion';
import type { Product, Store } from './types';

export type StoreFlyPhase = ExpansionPhase;

export interface StoreFlyOrigin {
  storeId: string;
  cardRect: RectBox;
  coverRect: RectBox;
  cardRadius: number;
  coverTopRadius: number;
  coverBottomRadius: number;
  coverSrc: string;
  scrollX: number;
  scrollY: number;
}

export interface StoreFlyTargetLayout {
  cardRect: RectBox;
  coverRect: RectBox;
  cardRadius: number;
  coverTopRadius: number;
  coverBottomRadius: number;
}

export interface StoreFlyTiming {
  openDurationMs: number;
  closeDurationMs: number;
  isMobile: boolean;
  reducedMotion: boolean;
  ease: readonly [number, number, number, number];
}

export interface StoreFlyInterpolatedFrame {
  cardRect: RectBox;
  cardRadius: number;
  coverRelativeRect: RectBox;
  coverTopRadius: number;
  coverBottomRadius: number;
  backdropOpacity: number;
  cardChromeOpacity: number;
  expandedOpacity: number;
  expandedTranslateY: number;
  easedProgress: number;
}

/**
 * Returns live published RILZ stores eligible for the Homepage Horizontal Stores Strip.
 */
export function getHorizontalStripStores(stores: readonly Store[]): Store[] {
  return stores.filter((store) => store.status === 'published');
}

/**
 * Returns products belonging to a store, ordered so bestsellers and highest-rated
 * pieces appear first inside the expanded store preview.
 */
export function getStorePreviewHighlights(
  storeId: string,
  allProducts: readonly Product[],
  limit = 4
): Product[] {
  const storeProducts = allProducts.filter(
    (product) => product.storeId === storeId && product.status !== 'draft'
  );
  const sorted = [...storeProducts].sort((a, b) => {
    const aScore = (a.isBestseller ? 10 : 0) + (a.isExclusiveDrop ? 4 : 0) + a.rating;
    const bScore = (b.isBestseller ? 10 : 0) + (b.isExclusiveDrop ? 4 : 0) + b.rating;
    return bScore - aScore;
  });
  return limit > 0 ? sorted.slice(0, limit) : sorted;
}

/**
 * Guards against launching duplicate store previews while an open/close flight is running.
 */
export function canTriggerStoreStripCard(phase: StoreFlyPhase): boolean {
  return phase === 'closed';
}

/**
 * Returns editorial fly-to-center / return-to-origin animation durations.
 */
export function getStoreFlyTiming(
  viewportWidth: number,
  reducedMotion: boolean
): StoreFlyTiming {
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
      openDurationMs: 520,
      closeDurationMs: 450,
      isMobile: true,
      reducedMotion: false,
      ease: [0.22, 1, 0.36, 1],
    };
  }
  return {
    openDurationMs: 600,
    closeDurationMs: 520,
    isMobile: false,
    reducedMotion: false,
    ease: [0.22, 1, 0.36, 1],
  };
}

/**
 * Computes responsive centered target bounds for the expanded store preview modal,
 * keeping safe viewport padding across desktop, tablet, and mobile screens.
 */
export function computeStorePreviewTargetLayout(
  viewportWidth: number,
  viewportHeight: number
): StoreFlyTargetLayout {
  const safeVw = Math.max(320, Number.isFinite(viewportWidth) ? viewportWidth : 1280);
  const safeVh = Math.max(420, Number.isFinite(viewportHeight) ? viewportHeight : 800);
  const isDesktop = safeVw >= 768;
  const padding = isDesktop ? 32 : 14;
  const width = Math.min(860, Math.max(292, safeVw - padding * 2));
  const maxAllowedHeight = Math.max(360, safeVh - padding * 2);
  const height = isDesktop
    ? Math.min(670, maxAllowedHeight)
    : Math.min(680, maxAllowedHeight);

  const left = Math.round((safeVw - width) / 2);
  const top = Math.round(Math.max(padding, (safeVh - height) / 2));
  const cardRadius = isDesktop ? 32 : 26;
  const coverHeight = isDesktop
    ? Math.round(Math.min(216, height * 0.34))
    : Math.round(Math.min(188, height * 0.31));

  return {
    cardRect: { left, top, width, height },
    coverRect: { left, top, width, height: coverHeight },
    cardRadius,
    coverTopRadius: cardRadius,
    coverBottomRadius: 0,
  };
}

/**
 * Computes interpolated shell box, cover image box (relative to shell), radii,
 * backdrop opacity, and content crossfade values at normalized progress [0..1].
 * Runs forward (0 -> 1) on open and backward (1 -> 0) on return to origin.
 */
export function computeStoreFlyFrame(
  origin: StoreFlyOrigin | null,
  target: StoreFlyTargetLayout,
  rawProgress: number,
  reducedMotion: boolean
): StoreFlyInterpolatedFrame {
  const t = clampUnit(rawProgress);
  const eased = sampleCubicBezier(t, 0.22, 1, 0.36, 1);

  if (!origin || reducedMotion) {
    const scale = lerpValue(origin ? 0.985 : 0.96, 1, eased);
    const width = target.cardRect.width * scale;
    const height = target.cardRect.height * scale;
    const left = target.cardRect.left + (target.cardRect.width - width) / 2;
    const top = target.cardRect.top + (target.cardRect.height - height) / 2 + (1 - eased) * 10;

    const coverRelLeft = (target.coverRect.left - target.cardRect.left) * scale;
    const coverRelTop = (target.coverRect.top - target.cardRect.top) * scale;
    const coverWidth = target.coverRect.width * scale;
    const coverHeight = target.coverRect.height * scale;

    return {
      cardRect: { left, top, width, height },
      cardRadius: target.cardRadius,
      coverRelativeRect: {
        left: coverRelLeft,
        top: coverRelTop,
        width: coverWidth,
        height: coverHeight,
      },
      coverTopRadius: target.coverTopRadius,
      coverBottomRadius: target.coverBottomRadius,
      backdropOpacity: eased,
      cardChromeOpacity: 0,
      expandedOpacity: eased,
      expandedTranslateY: 0,
      easedProgress: eased,
    };
  }

  const cardLeft = lerpValue(origin.cardRect.left, target.cardRect.left, eased);
  const cardTop = lerpValue(origin.cardRect.top, target.cardRect.top, eased);
  const cardWidth = lerpValue(origin.cardRect.width, target.cardRect.width, eased);
  const cardHeight = lerpValue(origin.cardRect.height, target.cardRect.height, eased);
  const cardRadius = lerpValue(origin.cardRadius, target.cardRadius, eased);

  const originCoverRelLeft = origin.coverRect.left - origin.cardRect.left;
  const originCoverRelTop = origin.coverRect.top - origin.cardRect.top;
  const targetCoverRelLeft = target.coverRect.left - target.cardRect.left;
  const targetCoverRelTop = target.coverRect.top - target.cardRect.top;

  const coverRelLeft = lerpValue(originCoverRelLeft, targetCoverRelLeft, eased);
  const coverRelTop = lerpValue(originCoverRelTop, targetCoverRelTop, eased);
  const coverWidth = lerpValue(origin.coverRect.width, target.coverRect.width, eased);
  const coverHeight = lerpValue(origin.coverRect.height, target.coverRect.height, eased);

  const coverTopRadius = lerpValue(origin.coverTopRadius, target.coverTopRadius, eased);
  const coverBottomRadius = lerpValue(origin.coverBottomRadius, target.coverBottomRadius, eased);

  const backdropOpacity = clampUnit(eased / 0.72);
  const cardChromeOpacity = clampUnit(1 - t / 0.28);
  const expandedOpacity = clampUnit((t - 0.3) / 0.58);
  const expandedTranslateY = (1 - expandedOpacity) * 14;

  return {
    cardRect: {
      left: cardLeft,
      top: cardTop,
      width: cardWidth,
      height: cardHeight,
    },
    cardRadius,
    coverRelativeRect: {
      left: coverRelLeft,
      top: coverRelTop,
      width: coverWidth,
      height: coverHeight,
    },
    coverTopRadius,
    coverBottomRadius,
    backdropOpacity,
    cardChromeOpacity,
    expandedOpacity,
    expandedTranslateY,
    easedProgress: eased,
  };
}

export interface CapturedStoreCardHandle {
  origin: StoreFlyOrigin;
  cardEl: HTMLElement | null;
  coverEl: HTMLElement | null;
  triggerEl: HTMLElement | null;
}

export function captureStoreCardOrigin(params: {
  storeId: string;
  cardEl: HTMLElement | null;
  coverEl: HTMLElement | null;
  triggerEl?: HTMLElement | null;
  fallbackCoverSrc: string;
}): CapturedStoreCardHandle | null {
  const { storeId, cardEl, coverEl, triggerEl = null, fallbackCoverSrc } = params;
  if (typeof window === 'undefined' || !cardEl) return null;

  const rawCardRect = cardEl.getBoundingClientRect();
  if (rawCardRect.width <= 0 || rawCardRect.height <= 0) return null;

  const targetCover =
    coverEl ??
    (cardEl.querySelector(`[data-store-strip-cover="${storeId}"]`) as HTMLElement | null);
  const rawCoverRect = targetCover ? targetCover.getBoundingClientRect() : rawCardRect;

  const cardRect: RectBox = {
    left: rawCardRect.left,
    top: rawCardRect.top,
    width: rawCardRect.width,
    height: rawCardRect.height,
  };
  const coverRect: RectBox =
    rawCoverRect.width > 0 && rawCoverRect.height > 0
      ? {
          left: rawCoverRect.left,
          top: rawCoverRect.top,
          width: rawCoverRect.width,
          height: rawCoverRect.height,
        }
      : cardRect;

  const cardStyle = window.getComputedStyle(cardEl);
  const coverStyle = targetCover ? window.getComputedStyle(targetCover) : cardStyle;
  const cardRadius = parsePixelRadius(cardStyle.borderTopLeftRadius, 26);
  const coverTopRadius = parsePixelRadius(coverStyle.borderTopLeftRadius, cardRadius);
  const coverBottomRadius = parsePixelRadius(coverStyle.borderBottomLeftRadius, 0);

  const imgEl = (targetCover ?? cardEl).querySelector('img') as HTMLImageElement | null;
  const isLoaded = Boolean(imgEl && imgEl.complete && imgEl.naturalWidth > 0);
  const coverSrc =
    (isLoaded && (imgEl?.currentSrc || imgEl?.src)) ||
    imgEl?.currentSrc ||
    imgEl?.getAttribute('src') ||
    fallbackCoverSrc;

  return {
    origin: {
      storeId,
      cardRect,
      coverRect,
      cardRadius,
      coverTopRadius,
      coverBottomRadius,
      coverSrc,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    },
    cardEl,
    coverEl: targetCover,
    triggerEl: triggerEl ?? cardEl,
  };
}

export function resolveStoreCardReturnDestination(params: {
  handle: CapturedStoreCardHandle | null;
  storeId: string;
}): { origin: StoreFlyOrigin; cardEl: HTMLElement } | null {
  const { handle, storeId } = params;
  if (typeof window === 'undefined' || typeof document === 'undefined' || !handle) {
    return null;
  }

  let candidateCard: HTMLElement | null = null;
  if (handle.origin.storeId === storeId && handle.cardEl?.isConnected) {
    candidateCard = handle.cardEl;
  } else {
    candidateCard = document.querySelector(
      `[data-testid="stores-strip-card-${storeId}"]`
    ) as HTMLElement | null;
  }

  if (!candidateCard || !candidateCard.isConnected) {
    return null;
  }

  const rawCardRect = candidateCard.getBoundingClientRect();
  const cardRect: RectBox = {
    left: rawCardRect.left,
    top: rawCardRect.top,
    width: rawCardRect.width,
    height: rawCardRect.height,
  };

  if (!isReturnRectVisible(cardRect, window.innerWidth, window.innerHeight)) {
    return null;
  }

  const candidateCover =
    (handle.origin.storeId === storeId && handle.coverEl?.isConnected
      ? handle.coverEl
      : (candidateCard.querySelector(
          `[data-store-strip-cover="${storeId}"]`
        ) as HTMLElement | null)) ?? candidateCard;

  const rawCoverRect = candidateCover.getBoundingClientRect();
  const coverRect: RectBox =
    rawCoverRect.width > 0 && rawCoverRect.height > 0
      ? {
          left: rawCoverRect.left,
          top: rawCoverRect.top,
          width: rawCoverRect.width,
          height: rawCoverRect.height,
        }
      : cardRect;

  const cardStyle = window.getComputedStyle(candidateCard);
  const coverStyle = window.getComputedStyle(candidateCover);

  return {
    cardEl: candidateCard,
    origin: {
      storeId,
      cardRect,
      coverRect,
      cardRadius: parsePixelRadius(cardStyle.borderTopLeftRadius, handle.origin.cardRadius),
      coverTopRadius: parsePixelRadius(
        coverStyle.borderTopLeftRadius,
        handle.origin.coverTopRadius
      ),
      coverBottomRadius: parsePixelRadius(
        coverStyle.borderBottomLeftRadius,
        handle.origin.coverBottomRadius
      ),
      coverSrc: handle.origin.coverSrc,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    },
  };
}

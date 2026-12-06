import type { RectBox } from './fly-to-cart';
import {
  isReturnRectVisible,
  parsePixelRadius,
  type ProductCardOriginScope,
  type ProductDetailOrigin,
} from './product-expansion';

export interface CapturedProductCardHandle {
  origin: ProductDetailOrigin;
  cardEl: HTMLElement | null;
  imageBoxEl: HTMLElement | null;
  triggerEl: HTMLElement | null;
}

export function captureProductCardOrigin(params: {
  productId: string;
  scope: ProductCardOriginScope;
  cardEl: HTMLElement | null;
  imageBoxEl: HTMLElement | null;
  triggerEl?: HTMLElement | null;
  fallbackImageSrc: string;
}): CapturedProductCardHandle | null {
  const { productId, scope, cardEl, imageBoxEl, triggerEl = null, fallbackImageSrc } = params;
  if (typeof window === 'undefined' || !cardEl) return null;

  const targetImgBox =
    imageBoxEl ??
    (cardEl.querySelector(`[data-product-card-image="${productId}"]`) as HTMLElement | null);

  const rawCardRect = cardEl.getBoundingClientRect();
  if (rawCardRect.width <= 0 || rawCardRect.height <= 0) return null;

  const rawImgRect = targetImgBox ? targetImgBox.getBoundingClientRect() : rawCardRect;
  const cardRect: RectBox = {
    left: rawCardRect.left,
    top: rawCardRect.top,
    width: rawCardRect.width,
    height: rawCardRect.height,
  };
  const imageRect: RectBox =
    rawImgRect.width > 0 && rawImgRect.height > 0
      ? {
          left: rawImgRect.left,
          top: rawImgRect.top,
          width: rawImgRect.width,
          height: rawImgRect.height,
        }
      : cardRect;

  const cardComputed = window.getComputedStyle(cardEl);
  const imgComputed = targetImgBox ? window.getComputedStyle(targetImgBox) : cardComputed;
  const cardRadius = parsePixelRadius(cardComputed.borderTopLeftRadius, 28);
  const imageTopRadius = parsePixelRadius(imgComputed.borderTopLeftRadius, cardRadius);
  const imageBottomRadius = parsePixelRadius(imgComputed.borderBottomLeftRadius, 22);

  const imgEl = (targetImgBox ?? cardEl).querySelector(
    `img[data-fly-product-id="${productId}"]`
  ) as HTMLImageElement | null;
  const isImageLoaded = Boolean(imgEl && imgEl.complete && imgEl.naturalWidth > 0);
  const imageSrc =
    (isImageLoaded && (imgEl?.currentSrc || imgEl?.src)) ||
    imgEl?.currentSrc ||
    imgEl?.getAttribute('src') ||
    fallbackImageSrc;

  return {
    origin: {
      productId,
      scope,
      cardRect,
      imageRect,
      cardRadius,
      imageTopRadius,
      imageBottomRadius,
      imageSrc,
      fallbackSrc: fallbackImageSrc,
      isImageLoaded,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    },
    cardEl,
    imageBoxEl: targetImgBox,
    triggerEl,
  };
}

export interface ResolvedReturnDestination {
  origin: ProductDetailOrigin;
  cardEl: HTMLElement | null;
}

export function resolveReturnCardDestination(params: {
  handle: CapturedProductCardHandle | null;
  currentProductId: string;
}): ResolvedReturnDestination | null {
  const { handle, currentProductId } = params;
  if (typeof window === 'undefined' || typeof document === 'undefined' || !handle) {
    return null;
  }

  const { scope, fallbackSrc, imageSrc, isImageLoaded } = handle.origin;
  const selectorForCurrent = `[data-product-card="${currentProductId}"][data-product-card-scope="${scope}"]`;

  let candidateCard: HTMLElement | null = null;
  if (handle.origin.productId === currentProductId && handle.cardEl?.isConnected) {
    candidateCard = handle.cardEl;
  } else {
    candidateCard = document.querySelector(selectorForCurrent) as HTMLElement | null;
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

  const candidateImgBox =
    (handle.origin.productId === currentProductId && handle.imageBoxEl?.isConnected
      ? handle.imageBoxEl
      : (candidateCard.querySelector(
          `[data-product-card-image="${currentProductId}"]`
        ) as HTMLElement | null)) ?? candidateCard;

  const rawImgRect = candidateImgBox.getBoundingClientRect();
  const imageRect: RectBox =
    rawImgRect.width > 0 && rawImgRect.height > 0
      ? {
          left: rawImgRect.left,
          top: rawImgRect.top,
          width: rawImgRect.width,
          height: rawImgRect.height,
        }
      : cardRect;

  const cardComputed = window.getComputedStyle(candidateCard);
  const imgComputed = window.getComputedStyle(candidateImgBox);
  const cardRadius = parsePixelRadius(cardComputed.borderTopLeftRadius, handle.origin.cardRadius);
  const imageTopRadius = parsePixelRadius(
    imgComputed.borderTopLeftRadius,
    handle.origin.imageTopRadius
  );
  const imageBottomRadius = parsePixelRadius(
    imgComputed.borderBottomLeftRadius,
    handle.origin.imageBottomRadius
  );

  const imgEl = candidateImgBox.querySelector(
    `img[data-fly-product-id="${currentProductId}"]`
  ) as HTMLImageElement | null;
  const liveLoaded = Boolean(imgEl && imgEl.complete && imgEl.naturalWidth > 0);
  const liveSrc =
    (liveLoaded && (imgEl?.currentSrc || imgEl?.src)) ||
    imgEl?.currentSrc ||
    imageSrc;

  return {
    cardEl: candidateCard,
    origin: {
      productId: currentProductId,
      scope,
      cardRect,
      imageRect,
      cardRadius,
      imageTopRadius,
      imageBottomRadius,
      imageSrc: liveSrc,
      fallbackSrc,
      isImageLoaded: liveLoaded || isImageLoaded,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    },
  };
}

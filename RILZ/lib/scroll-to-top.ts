import type { Language } from './types';

export const SCROLL_TOP_SHOW_THRESHOLD_PX = 320;
export const STORE_SCROLL_TOP_SHOW_THRESHOLD_PX = 350;
export const SCROLL_TOP_HIDE_THRESHOLD_PX = 140;

export interface ScrollTopVisibilityInput {
  scrollY: number;
  currentlyVisible: boolean;
  hasExternalModalOpen?: boolean;
  showThreshold?: number;
  hideThreshold?: number;
}

/**
 * Computes scroll-to-top capsule visibility using hysteresis so small scroll
 * oscillations around the reveal threshold never cause flickering.
 */
export function resolveScrollTopVisibility({
  scrollY,
  currentlyVisible,
  hasExternalModalOpen = false,
  showThreshold = SCROLL_TOP_SHOW_THRESHOLD_PX,
  hideThreshold = SCROLL_TOP_HIDE_THRESHOLD_PX,
}: ScrollTopVisibilityInput): boolean {
  if (hasExternalModalOpen) {
    return false;
  }

  const safeY = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0;

  if (currentlyVisible) {
    return safeY > hideThreshold;
  }

  return safeY >= showThreshold;
}

export interface ScrollableTopTarget {
  scrollTo?: (options: ScrollToOptions) => void;
  scrollTop: number;
}

export interface SmoothScrollToTopOptions {
  reducedMotion?: boolean;
  scrollToFn?: (options: ScrollToOptions) => void;
  scrollContainer?: ScrollableTopTarget | null;
}

/**
 * Triggers a smooth native upward scroll to exact page top (scrollY = 0)
 * on either a custom scrollable container or the window, respecting reduced motion.
 */
export function performSmoothScrollToTop(
  options: SmoothScrollToTopOptions = {}
): void {
  const { reducedMotion = false, scrollToFn, scrollContainer } = options;
  const behavior = (reducedMotion ? 'instant' : 'smooth') as ScrollBehavior;

  if (scrollContainer) {
    if (typeof scrollContainer.scrollTo === 'function') {
      scrollContainer.scrollTo({
        top: 0,
        left: 0,
        behavior,
      });
      return;
    }
    scrollContainer.scrollTop = 0;
    return;
  }

  const invokeScroll =
    scrollToFn ??
    (typeof window !== 'undefined' ? window.scrollTo.bind(window) : null);

  if (!invokeScroll) {
    return;
  }

  invokeScroll({
    top: 0,
    left: 0,
    behavior,
  });
}

export function getScrollToTopLabel(language: Language): string {
  switch (language) {
    case 'ar':
      return 'العودة إلى الأعلى';
    case 'fr':
      return 'Retour en haut';
    case 'en':
    default:
      return 'Scroll to top';
  }
}

import type { MainView, WomensSubTab } from './types';
import type { NavItemDescriptor } from './catalog-logic';

export interface TopNavPillGeometry {
  x: number;
  width: number;
}

export const TOP_NAV_PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 27,
  mass: 0.85,
};

export const TOP_NAV_PILL_LIFT_TRANSITION = {
  duration: 0.44,
  times: [0, 0.36, 1] as [number, number, number],
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

export const TOP_NAV_PILL_LIFT_KEYFRAMES = {
  y: [0, -2, 0],
  scale: [1, 1.05, 1],
};

export function buildPillLiftKeyframes(currentY: number, currentScale: number) {
  return {
    y: [currentY, -2, 0],
    scale: [currentScale, 1.05, 1],
  };
}

/**
 * Resolves the unique key for whichever top-navigation tab is currently active,
 * or null when a non-top-nav view (e.g., favorites, purchases, account) is active.
 */
export function getActiveTopNavKey(
  activeView: MainView,
  womensSubTab: WomensSubTab,
  navItems: NavItemDescriptor[]
): string | null {
  if (activeView === 'womens') {
    return `womens:${womensSubTab}`;
  }

  const matched = navItems.some((item) => item.id === activeView);
  return matched ? `main:${activeView}` : null;
}

/**
 * Computes whether a tab switch should trigger the raised-pill slide/lift animation
 * or settle immediately (on initial mount or when reduced motion is preferred).
 */
export function resolvePillTransitionPlan(params: {
  previousKey: string | null;
  nextKey: string | null;
  reducedMotion: boolean;
}): {
  shouldAnimateSlide: boolean;
  shouldLift: boolean;
} {
  const { previousKey, nextKey, reducedMotion } = params;
  if (reducedMotion || !nextKey) {
    return { shouldAnimateSlide: false, shouldLift: false };
  }
  if (!previousKey || previousKey === nextKey) {
    return { shouldAnimateSlide: false, shouldLift: false };
  }
  return { shouldAnimateSlide: true, shouldLift: true };
}

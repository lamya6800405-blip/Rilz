export type HeroLookId = 'formal' | 'evening' | 'casual' | 'homewear' | 'modest';

export const HERO_LOOK_IDS: readonly HeroLookId[] = [
  'formal',
  'evening',
  'casual',
  'homewear',
  'modest',
];

export const HERO_LOOK_TRANSITION_MS = 320;
export const HERO_LOOK_REDUCED_MOTION_MS = 140;
export const HERO_MASCOT_COOLDOWN_MS = 650;

export function stepHeroLookIndex(
  currentIndex: number,
  delta: -1 | 1,
  totalCount: number
): number {
  if (totalCount <= 0) {
    return 0;
  }
  const safeCurrent = ((currentIndex % totalCount) + totalCount) % totalCount;
  return (safeCurrent + delta + totalCount) % totalCount;
}

export function getHeroLookTransitionMs(reducedMotion: boolean): number {
  return reducedMotion ? HERO_LOOK_REDUCED_MOTION_MS : HERO_LOOK_TRANSITION_MS;
}

export function formatHeroLookCounter(index: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const safeIdx = ((index % safeTotal) + safeTotal) % safeTotal;
  const current = String(safeIdx + 1).padStart(2, '0');
  const max = String(safeTotal).padStart(2, '0');
  return `${current} / ${max}`;
}

export function shouldPauseMascotForHero(
  isHeroInteractive: boolean,
  lastDeactivatedAtMs: number | null,
  nowMs: number
): boolean {
  if (isHeroInteractive) {
    return true;
  }
  if (
    lastDeactivatedAtMs !== null &&
    nowMs >= lastDeactivatedAtMs &&
    nowMs - lastDeactivatedAtMs < HERO_MASCOT_COOLDOWN_MS
  ) {
    return true;
  }
  return false;
}

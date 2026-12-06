export const ATELIER_EASE = [0.22, 1, 0.36, 1] as const;

export const ATELIER_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
  mass: 0.85,
};

export const ATELIER_VIEWPORT = {
  once: true,
  amount: 0.08,
} as const;

export function getStaggerChildDelay(
  index: number,
  stepSeconds = 0.055,
  maxItems = 8
): number {
  if (!Number.isFinite(index) || index <= 0) return 0;
  const clamped = Math.min(Math.floor(index), Math.max(0, maxItems));
  return Number((clamped * stepSeconds).toFixed(4));
}

export interface AtelierRevealConfig {
  initial: { opacity: number; y: number };
  visible: { opacity: number; y: number };
  transition: {
    duration: number;
    delay: number;
    ease: readonly [number, number, number, number];
  };
}

export function getAtelierRevealMotion(
  reducedMotion: boolean,
  delayIndex = 0
): AtelierRevealConfig {
  if (reducedMotion) {
    return {
      initial: { opacity: 1, y: 0 },
      visible: { opacity: 1, y: 0 },
      transition: { duration: 0, delay: 0, ease: ATELIER_EASE },
    };
  }

  return {
    initial: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
    transition: {
      duration: 0.46,
      delay: getStaggerChildDelay(delayIndex),
      ease: ATELIER_EASE,
    },
  };
}

export interface PointerTiltRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PointerTiltResult {
  rotateX: number;
  rotateY: number;
  glowX: number;
  glowY: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computePointerTilt(
  clientX: number,
  clientY: number,
  rect: PointerTiltRect,
  reducedMotion: boolean,
  maxDeg = 3.2
): PointerTiltResult {
  if (
    reducedMotion ||
    !Number.isFinite(rect.width) ||
    !Number.isFinite(rect.height) ||
    rect.width <= 0 ||
    rect.height <= 0
  ) {
    return { rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 };
  }

  const ratioX = clamp((clientX - rect.left) / rect.width, 0, 1);
  const ratioY = clamp((clientY - rect.top) / rect.height, 0, 1);

  const rotateY = Number((((ratioX - 0.5) * 2) * maxDeg).toFixed(2));
  const rotateX = Number((((0.5 - ratioY) * 2) * maxDeg).toFixed(2));
  const glowX = Number((ratioX * 100).toFixed(1));
  const glowY = Number((ratioY * 100).toFixed(1));

  return { rotateX, rotateY, glowX, glowY };
}

export interface AtelierToastTokens {
  background: string;
  color: string;
  accent: string;
}

export function getAtelierToastTokens(theme: 'light' | 'dark'): AtelierToastTokens {
  if (theme === 'dark') {
    return {
      background: '#2C2025',
      color: '#F1E5D8',
      accent: '#D99CAD',
    };
  }
  return {
    background: '#FFFDF9',
    color: '#261A1E',
    accent: '#70263D',
  };
}

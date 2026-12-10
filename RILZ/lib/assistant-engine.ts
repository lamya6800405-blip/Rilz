import type {
  AssistantConfig,
  AssistantExpression,
  AssistantPosture,
  AssistantStateMode,
  GuidanceFlowId,
  GuidanceStep,
  JumpPhase,
  Language,
  MainView,
} from './types';

export interface ViewportRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface CompanionTargetPose {
  x: number;
  y: number;
  scale: number;
  facing: 'left' | 'right';
  anchorMode:
    | 'logo-dock'
    | 'scroll-float'
    | 'page-enter'
    | 'corner-hidden'
    | 'card-perch'
    | 'jump-arc'
    | 'idle-peek'
    | 'chat-center'
    | 'guidance-target'
    | 'minimized';
  pointAngleDeg?: number;
}

export interface StateResolutionInput {
  guidanceActive: boolean;
  chatOpen: boolean;
  chatStatus?: 'idle' | 'typing' | 'sending' | 'speaking';
  isViewTransitioning: boolean;
  isHiddenDelay?: boolean;
  isPaused?: boolean;
  jumpPhase?: JumpPhase;
  landedCardId?: string | null;
  cardReaction?: 'none' | 'admire' | 'approve' | 'lookAtUser';
  directInteraction?: 'none' | 'hover' | 'tap' | 'wave';
  isScrolling: boolean;
  isIdleExploring: boolean;
  isIdleResting?: boolean;
  hasCursorTracking: boolean;
}

export interface ResolvedAssistantState {
  mode: AssistantStateMode;
  expression: AssistantExpression;
  posture: AssistantPosture;
  priority: number;
}

export const DEFAULT_ASSISTANT_CONFIG: AssistantConfig = {
  name: 'Lina',
  skinTone: '#F5D0B5',
  height: 'medium',
  eyeColor: '#5A3825',
  hairStyle: 'flowing',
  hairColor: '#3D262B',
  outfit: 'evening_gown',
  outfitColor: '#E8B9C8',
  accessory: 'pearl_clip',
  personality: 'graceful',
  enableMouseTracking: true,
  enableIdleBehavior: true,
  minimized: false,
  hidden: false,
};

export function normalizeAssistantConfig(
  raw?: Partial<AssistantConfig> | null
): AssistantConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_ASSISTANT_CONFIG };
  }
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : DEFAULT_ASSISTANT_CONFIG.name,
    skinTone: raw.skinTone || DEFAULT_ASSISTANT_CONFIG.skinTone,
    height: raw.height || DEFAULT_ASSISTANT_CONFIG.height,
    eyeColor: raw.eyeColor || DEFAULT_ASSISTANT_CONFIG.eyeColor,
    hairStyle: raw.hairStyle || DEFAULT_ASSISTANT_CONFIG.hairStyle,
    hairColor: raw.hairColor || DEFAULT_ASSISTANT_CONFIG.hairColor,
    outfit: raw.outfit || DEFAULT_ASSISTANT_CONFIG.outfit,
    outfitColor: raw.outfitColor || DEFAULT_ASSISTANT_CONFIG.outfitColor,
    accessory: raw.accessory || DEFAULT_ASSISTANT_CONFIG.accessory,
    personality: raw.personality || DEFAULT_ASSISTANT_CONFIG.personality,
    enableMouseTracking:
      typeof raw.enableMouseTracking === 'boolean'
        ? raw.enableMouseTracking
        : DEFAULT_ASSISTANT_CONFIG.enableMouseTracking,
    enableIdleBehavior:
      typeof raw.enableIdleBehavior === 'boolean'
        ? raw.enableIdleBehavior
        : DEFAULT_ASSISTANT_CONFIG.enableIdleBehavior,
    minimized: typeof raw.minimized === 'boolean' ? raw.minimized : false,
    hidden: typeof raw.hidden === 'boolean' ? raw.hidden : false,
  };
}

/**
 * Strict Priority State Machine:
 * 1. Guidance Mode (highest)
 * 2. Chat Open / Close
 * 3. Page Transition
 * 4. Direct Interaction (hover/tap/wave)
 * 5. Scroll Reaction
 * 6. Idle Exploration
 * 7. Mouse Tracking (lowest)
 */
export function resolveAssistantState(
  input: StateResolutionInput
): ResolvedAssistantState {
  if (input.guidanceActive) {
    return {
      mode: 'guidance',
      expression: 'guiding',
      posture: 'standing',
      priority: 1,
    };
  }

  if (input.chatOpen) {
    let expression: AssistantExpression = 'happy';
    if (input.chatStatus === 'sending') expression = 'thinking';
    else if (input.chatStatus === 'typing') expression = 'listening';
    else if (input.chatStatus === 'speaking') expression = 'speaking';
    return {
      mode: 'chat',
      expression,
      posture: 'standing',
      priority: 2,
    };
  }

  if (input.isHiddenDelay || input.isViewTransitioning) {
    return {
      mode: 'transition',
      expression: 'waving',
      posture: 'standing',
      priority: 3,
    };
  }

  if (input.directInteraction && input.directInteraction !== 'none') {
    const expression: AssistantExpression =
      input.directInteraction === 'tap'
        ? 'excited'
        : input.directInteraction === 'wave'
        ? 'waving'
        : 'happy';
    return {
      mode: 'interaction',
      expression,
      posture: input.landedCardId ? 'sitting' : 'standing',
      priority: 4,
    };
  }

  if (input.jumpPhase && input.jumpPhase !== 'none') {
    return {
      mode: 'jumping',
      expression:
        input.jumpPhase === 'anticipation'
          ? 'curious'
          : input.jumpPhase === 'jumping'
          ? 'excited'
          : 'happy',
      posture: input.jumpPhase === 'jumping' ? 'jumping' : 'standing',
      priority: 5,
    };
  }

  if (input.isPaused) {
    return {
      mode: 'paused',
      expression: input.landedCardId ? 'resting' : 'idle',
      posture: input.landedCardId ? 'sitting' : 'standing',
      priority: 6,
    };
  }

  if (input.landedCardId) {
    let expression: AssistantExpression = 'lookingAtProduct';
    if (input.cardReaction === 'approve') expression = 'happy';
    else if (input.cardReaction === 'lookAtUser') expression = 'lookingAtUser';
    else if (input.cardReaction === 'admire') expression = 'lookingAtProduct';
    else expression = 'curious';

    return {
      mode: 'card-resting',
      expression,
      posture: 'sitting',
      priority: 7,
    };
  }

  if (input.isScrolling) {
    return {
      mode: 'scroll',
      expression: 'curious',
      posture: 'standing',
      priority: 8,
    };
  }

  if (input.isIdleExploring) {
    return {
      mode: 'idle',
      expression: input.isIdleResting ? 'resting' : 'lookingAtElement',
      posture: 'standing',
      priority: 9,
    };
  }

  return {
    mode: 'tracking',
    expression: input.hasCursorTracking ? 'lookingAtUser' : 'idle',
    posture: 'standing',
    priority: 10,
  };
}

export function clamp(val: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(max, Math.max(min, val));
}

export interface TrackingOffsetInput {
  cursorX: number;
  cursorY: number;
  companionCenterX: number;
  companionCenterY: number;
  enabled: boolean;
  reducedMotion: boolean;
}

export interface TrackingOffsetOutput {
  pupilX: number;
  pupilY: number;
  headRotateDeg: number;
  headShiftX: number;
  headShiftY: number;
  bodyShiftX: number;
  bodyShiftY: number;
}

export function computeEyeAndHeadTracking({
  cursorX,
  cursorY,
  companionCenterX,
  companionCenterY,
  enabled,
  reducedMotion,
}: TrackingOffsetInput): TrackingOffsetOutput {
  if (!enabled || reducedMotion) {
    return {
      pupilX: 0,
      pupilY: 0,
      headRotateDeg: 0,
      headShiftX: 0,
      headShiftY: 0,
      bodyShiftX: 0,
      bodyShiftY: 0,
    };
  }

  const dx = cursorX - companionCenterX;
  const dy = cursorY - companionCenterY;
  const dist = Math.hypot(dx, dy);

  if (dist < 2) {
    return {
      pupilX: 0,
      pupilY: 0,
      headRotateDeg: 0,
      headShiftX: 0,
      headShiftY: 0,
      bodyShiftX: 0,
      bodyShiftY: 0,
    };
  }

  // Smooth response curve that saturates gently across viewport distances
  const factor = Math.min(1, dist / 340);
  const nx = dx / dist;
  const ny = dy / dist;

  return {
    pupilX: Number((nx * 3.1 * factor).toFixed(2)),
    pupilY: Number((ny * 2.4 * factor).toFixed(2)),
    headRotateDeg: Number(clamp(nx * 6.5 * factor, -6.5, 6.5).toFixed(2)),
    headShiftX: Number((nx * 2.2 * factor).toFixed(2)),
    headShiftY: Number((ny * 1.6 * factor).toFixed(2)),
    bodyShiftX: Number((nx * 1.4 * factor).toFixed(2)),
    bodyShiftY: Number((ny * 0.9 * factor).toFixed(2)),
  };
}

export interface ComputeTargetInput {
  mode: AssistantStateMode;
  minimized: boolean;
  viewportWidth: number;
  viewportHeight: number;
  isRtl: boolean;
  scrollY: number;
  scrollDirection: 'up' | 'down' | 'none';
  companionBaseSize: number;
  logoAnchorRect?: ViewportRect | null;
  guidanceTargetRect?: ViewportRect | null;
  idlePeekRect?: ViewportRect | null;
  landedCardPlacement?: CardLandingPlacement | null;
  transitionPhase?: 'entering' | 'settling';
}

export interface GuidanceLayoutResult {
  tooltipLeft: number;
  tooltipTop: number;
  tooltipWidth: number;
  companionX: number;
  companionY: number;
  companionScale: number;
  companionFacing: 'left' | 'right';
  pointAngleDeg: number;
}

/**
 * Computes coordinated positions for both the guidance tooltip card and the AI companion
 * so they never collide with each other, the spotlighted element, the TopNavBar, or BottomNavBar.
 */
export function computeGuidanceLayout(params: {
  viewportWidth: number;
  viewportHeight: number;
  isRtl: boolean;
  companionBaseSize: number;
  targetRect?: ViewportRect | null;
}): GuidanceLayoutResult {
  const { viewportWidth, viewportHeight, isRtl, companionBaseSize, targetRect } = params;
  const padX = viewportWidth < 640 ? 12 : 20;
  const bottomNavSafeHeight = 94;
  const topNavSafeBottom = 86;
  const tooltipHeight = 148;

  const companionScale = viewportWidth < 640 ? 0.82 : 1.0;
  const guideSize = companionBaseSize * companionScale;
  const guideHeight = guideSize * 1.22;
  const gap = 10;

  const maxSideBySideWidth = Math.max(200, viewportWidth - padX * 2 - guideSize - gap);
  const tooltipWidth = Math.round(Math.min(312, maxSideBySideWidth));

  const placeBesideTooltip = (centerX: number): { tLeft: number; cX: number } => {
    let tLeft = clamp(
      Math.round(centerX - tooltipWidth / 2),
      padX,
      viewportWidth - tooltipWidth - padX
    );

    const rightCandidate = tLeft + tooltipWidth + gap;
    const leftCandidate = tLeft - guideSize - gap;

    if (!isRtl) {
      if (rightCandidate + guideSize <= viewportWidth - padX) {
        return { tLeft, cX: Math.round(rightCandidate) };
      }
      if (leftCandidate >= padX) {
        return { tLeft, cX: Math.round(leftCandidate) };
      }
      tLeft = Math.max(padX, Math.floor(viewportWidth - padX - guideSize - gap - tooltipWidth));
      return { tLeft, cX: Math.round(tLeft + tooltipWidth + gap) };
    } else {
      if (leftCandidate >= padX) {
        return { tLeft, cX: Math.round(leftCandidate) };
      }
      if (rightCandidate + guideSize <= viewportWidth - padX) {
        return { tLeft, cX: Math.round(rightCandidate) };
      }
      tLeft = Math.min(viewportWidth - padX - tooltipWidth, Math.ceil(padX + guideSize + gap));
      return { tLeft, cX: Math.round(tLeft - guideSize - gap) };
    }
  };

  if (!targetRect || targetRect.width <= 0) {
    const { tLeft, cX } = placeBesideTooltip(viewportWidth / 2);
    const tooltipTop = Math.round(viewportHeight * 0.25);
    const companionY = clamp(
      tooltipTop + Math.round((tooltipHeight - guideHeight) / 2),
      topNavSafeBottom + 8,
      viewportHeight - bottomNavSafeHeight - guideHeight - 12
    );
    return {
      tooltipLeft: tLeft,
      tooltipTop,
      tooltipWidth,
      companionX: cX,
      companionY: Math.round(companionY),
      companionScale,
      companionFacing: isRtl ? 'left' : 'right',
      pointAngleDeg: isRtl ? 160 : 20,
    };
  }

  const targetCx = targetRect.left + targetRect.width / 2;
  const targetCy = targetRect.top + targetRect.height / 2;
  const targetInHeader = targetRect.top < 95;

  let tooltipLeft: number;
  let tooltipTop: number;
  let companionX: number;
  let companionY: number;

  if (targetInHeader) {
    const placed = placeBesideTooltip(targetCx);
    tooltipLeft = placed.tLeft;
    companionX = placed.cX;
    tooltipTop = clamp(
      Math.round(targetRect.bottom + 18),
      88,
      viewportHeight - bottomNavSafeHeight - tooltipHeight - 12
    );
    companionY = clamp(
      tooltipTop + Math.round((tooltipHeight - guideHeight) / 2),
      88,
      viewportHeight - bottomNavSafeHeight - guideHeight - 12
    );
  } else {
    const spaceBelow = viewportHeight - bottomNavSafeHeight - targetRect.bottom;
    const spaceAbove = targetRect.top - topNavSafeBottom;
    const spaceRight = viewportWidth - targetRect.right;
    const spaceLeft = targetRect.left;

    if (spaceBelow >= tooltipHeight + 14) {
      const placed = placeBesideTooltip(targetCx);
      tooltipLeft = placed.tLeft;
      companionX = placed.cX;
      tooltipTop = Math.round(targetRect.bottom + 14);
      companionY = clamp(
        tooltipTop + Math.round((tooltipHeight - guideHeight) / 2),
        Math.round(targetRect.bottom + 12),
        viewportHeight - bottomNavSafeHeight - guideHeight - 12
      );
    } else if (spaceAbove >= tooltipHeight + 14) {
      const placed = placeBesideTooltip(targetCx);
      tooltipLeft = placed.tLeft;
      companionX = placed.cX;
      tooltipTop = Math.round(targetRect.top - tooltipHeight - 14);
      companionY = clamp(
        tooltipTop + Math.round((tooltipHeight - guideHeight) / 2),
        14,
        Math.round(targetRect.top - guideHeight - 10)
      );
    } else if (!isRtl && spaceRight >= tooltipWidth + guideSize + gap + 24) {
      tooltipLeft = Math.round(targetRect.right + 16);
      companionX = Math.round(tooltipLeft + tooltipWidth + gap);
      tooltipTop = clamp(
        Math.round(targetRect.top + 12),
        topNavSafeBottom + 8,
        viewportHeight - bottomNavSafeHeight - tooltipHeight - 12
      );
      companionY = clamp(
        tooltipTop + Math.round((tooltipHeight - guideHeight) / 2),
        topNavSafeBottom + 8,
        viewportHeight - bottomNavSafeHeight - guideHeight - 12
      );
    } else if (spaceLeft >= tooltipWidth + guideSize + gap + 24) {
      tooltipLeft = Math.round(targetRect.left - tooltipWidth - 16);
      companionX = Math.round(tooltipLeft - guideSize - gap);
      tooltipTop = clamp(
        Math.round(targetRect.top + 12),
        topNavSafeBottom + 8,
        viewportHeight - bottomNavSafeHeight - tooltipHeight - 12
      );
      companionY = clamp(
        tooltipTop + Math.round((tooltipHeight - guideHeight) / 2),
        topNavSafeBottom + 8,
        viewportHeight - bottomNavSafeHeight - guideHeight - 12
      );
    } else {
      const placed = placeBesideTooltip(targetCx);
      tooltipLeft = placed.tLeft;
      companionX = placed.cX;
      tooltipTop =
        spaceAbove >= spaceBelow
          ? clamp(Math.round(topNavSafeBottom + 8), 88, viewportHeight - bottomNavSafeHeight - tooltipHeight - 12)
          : clamp(
              Math.round(viewportHeight - bottomNavSafeHeight - tooltipHeight - 10),
              88,
              viewportHeight - bottomNavSafeHeight - tooltipHeight - 12
            );
      companionY = clamp(
        tooltipTop + Math.round((tooltipHeight - guideHeight) / 2),
        topNavSafeBottom + 8,
        viewportHeight - bottomNavSafeHeight - guideHeight - 12
      );
    }
  }

  companionX = clamp(Math.round(companionX), padX, Math.round(viewportWidth - guideSize - padX));
  companionY = clamp(Math.round(companionY), 14, Math.round(viewportHeight - bottomNavSafeHeight - guideHeight - 12));

  const compCx = companionX + guideSize / 2;
  const compCy = companionY + guideHeight / 2;
  const pointAngleDeg = Math.round(
    (Math.atan2(targetCy - compCy, targetCx - compCx) * 180) / Math.PI
  );

  return {
    tooltipLeft: Math.round(tooltipLeft),
    tooltipTop: Math.round(tooltipTop),
    tooltipWidth,
    companionX,
    companionY,
    companionScale,
    companionFacing: targetCx >= compCx ? 'right' : 'left',
    pointAngleDeg,
  };
}

export type GridZone = 'left' | 'center' | 'right';
export type CardSlotBias = 'left' | 'center' | 'right';

export interface ProductCardCandidate {
  id: string;
  rect: ViewportRect;
  department?: string;
}

export interface CardLandingPlacement {
  x: number;
  y: number;
  scale: number;
  facing: 'left' | 'right';
  offsetXFromCard: number;
  offsetYFromCard: number;
  slotBias: CardSlotBias;
}

export interface SelectedCardTarget {
  candidate: ProductCardCandidate;
  zone: GridZone;
  landing: CardLandingPlacement;
}

export interface JumpTrajectory {
  id: string;
  kind: 'corner-entrance' | 'card-to-card' | 'card-leave';
  targetCardId: string | null;
  startX: number;
  startY: number;
  startScale: number;
  endX: number;
  endY: number;
  endScale: number;
  controlX: number;
  controlY: number;
  facing: 'left' | 'right';
  anticipationMs: number;
  airborneMs: number;
  landingMs: number;
  totalMs: number;
  startedAt: number;
  slotBias?: CardSlotBias;
}

export interface JumpSample {
  done: boolean;
  phase: JumpPhase;
  x: number;
  y: number;
  scale: number;
  scaleX: number;
  scaleY: number;
  rotateDeg: number;
  facing: 'left' | 'right';
}

export function computeCornerEntranceStart(params: {
  viewportWidth: number;
  viewportHeight: number;
  isRtl: boolean;
  companionBaseSize: number;
}): { x: number; y: number; scale: number; facing: 'left' | 'right' } {
  const { viewportWidth, isRtl, companionBaseSize } = params;
  const scale = viewportWidth < 640 ? 0.72 : 0.84;
  const width = companionBaseSize * scale;
  const x = isRtl ? 12 : Math.round(viewportWidth - width - 14);
  const y = 84;
  return {
    x: Math.max(8, x),
    y,
    scale,
    facing: isRtl ? 'right' : 'left',
  };
}

export function computeCardLandingPosition(params: {
  cardRect: ViewportRect;
  viewportWidth: number;
  isRtl: boolean;
  companionBaseSize: number;
  slotBias?: CardSlotBias;
}): CardLandingPlacement {
  const { cardRect, viewportWidth, isRtl, companionBaseSize, slotBias = 'center' } = params;
  const scale = viewportWidth < 640 ? 0.68 : 0.78;
  const compW = companionBaseSize * scale;
  const compH = compW * 1.22;

  // Preserve safe clearance from the favorite heart icon at top-3 end-3
  const heartClearance = 52;
  const edgePad = 14;
  const rawMinX = isRtl ? cardRect.left + heartClearance : cardRect.left + edgePad;
  const rawMaxX = isRtl
    ? cardRect.right - edgePad - compW
    : cardRect.right - heartClearance - compW;

  const safeMinX = clamp(Math.min(rawMinX, rawMaxX), 8, viewportWidth - compW - 8);
  const safeMaxX = clamp(Math.max(rawMinX, rawMaxX), 8, viewportWidth - compW - 8);

  const ratio = slotBias === 'left' ? 0.16 : slotBias === 'right' ? 0.86 : 0.5;
  const x = Math.round(clamp(safeMinX + (safeMaxX - safeMinX) * ratio, 8, viewportWidth - compW - 8));
  const y = Math.round(cardRect.top - compH * 0.81);

  const cardCenterX = cardRect.left + cardRect.width / 2;
  const compCenterX = x + compW / 2;

  return {
    x,
    y,
    scale,
    facing: compCenterX <= cardCenterX ? 'right' : 'left',
    offsetXFromCard: x - cardRect.left,
    offsetYFromCard: y - cardRect.top,
    slotBias,
  };
}

export function classifyCardZone(cardRect: ViewportRect, viewportWidth: number): GridZone {
  const nx = (cardRect.left + cardRect.width / 2) / Math.max(1, viewportWidth);
  if (nx < 0.37) return 'left';
  if (nx <= 0.63) return 'center';
  return 'right';
}

export function selectNextCardTarget(params: {
  candidates: ProductCardCandidate[];
  viewportWidth: number;
  viewportHeight: number;
  isRtl: boolean;
  companionBaseSize: number;
  currentCardId: string | null;
  recentCardIds: string[];
  currentCenterX: number;
  currentCenterY: number;
  currentZone?: GridZone | null;
  isEntrance?: boolean;
  preferredZone?: GridZone;
}): SelectedCardTarget | null {
  const {
    candidates,
    viewportWidth,
    viewportHeight,
    isRtl,
    companionBaseSize,
    currentCardId,
    recentCardIds,
    currentCenterX,
    currentCenterY,
    currentZone,
    isEntrance = false,
    preferredZone,
  } = params;

  const topNavSafeBottom = 86;
  const bottomNavSafeHeight = 96;

  const valid = candidates.filter((c) => {
    if (c.id === currentCardId) return false;
    const r = c.rect;
    if (r.width < 150 || r.height < 180) return false;
    if (r.left < 4 || r.right > viewportWidth - 4) return false;
    if (r.top < topNavSafeBottom + 44) return false;
    if (r.top > viewportHeight - bottomNavSafeHeight - 44) return false;
    return true;
  });

  if (valid.length === 0) return null;

  let best: { candidate: ProductCardCandidate; zone: GridZone; score: number } | null = null;

  for (const candidate of valid) {
    const zone = classifyCardZone(candidate.rect, viewportWidth);
    const cx = candidate.rect.left + candidate.rect.width / 2;
    const cy = candidate.rect.top;
    const dist = Math.hypot(cx - currentCenterX, cy - currentCenterY);

    let score = 100;

    // Penalize recently visited cards so exploration covers left, center, and right
    const recentIndex = recentCardIds.lastIndexOf(candidate.id);
    if (recentIndex !== -1) {
      const recencyFromEnd = recentCardIds.length - 1 - recentIndex;
      score -= recencyFromEnd === 0 ? 85 : recencyFromEnd === 1 ? 65 : 40;
    }

    if (isEntrance) {
      if (zone === 'center') score += 32;
      else if (zone === 'left') score += 16;
      if (candidate.rect.top >= 130 && candidate.rect.top <= viewportHeight * 0.62) {
        score += 22;
      }
    } else {
      if (currentZone && zone !== currentZone) score += 36;
      if (preferredZone && zone === preferredZone) score += 22;
      if (dist >= 140 && dist <= 760) score += 20;
      else if (dist < 70) score -= 25;
      else if (dist > 950) score -= 12;
    }

    if (!best || score > best.score) {
      best = { candidate, zone, score };
    }
  }

  if (!best) return null;

  const targetCx = best.candidate.rect.left + best.candidate.rect.width / 2;
  const slotBias: CardSlotBias =
    best.zone === 'left'
      ? 'center'
      : best.zone === 'right'
      ? 'left'
      : targetCx > currentCenterX
      ? 'left'
      : 'center';

  const landing = computeCardLandingPosition({
    cardRect: best.candidate.rect,
    viewportWidth,
    isRtl,
    companionBaseSize,
    slotBias,
  });

  return {
    candidate: best.candidate,
    zone: best.zone,
    landing,
  };
}

export function createJumpTrajectory(params: {
  id: string;
  kind: JumpTrajectory['kind'];
  targetCardId: string | null;
  startX: number;
  startY: number;
  startScale: number;
  endX: number;
  endY: number;
  endScale: number;
  startedAt: number;
  slotBias?: CardSlotBias;
}): JumpTrajectory {
  const {
    id,
    kind,
    targetCardId,
    startX,
    startY,
    startScale,
    endX,
    endY,
    endScale,
    startedAt,
    slotBias,
  } = params;

  const dist = Math.hypot(endX - startX, endY - startY);
  const anticipationMs = kind === 'corner-entrance' ? 160 : 195;
  const airborneMs = Math.round(clamp(480 + dist * 0.36, 540, 820));
  const landingMs = 240;

  const arcHeight = clamp(Math.max(88, dist * 0.34), 92, 230);
  const minY = Math.min(startY, endY);
  const controlX = Math.round((startX + endX) / 2);
  // Ensure clear upward arc while avoiding flying completely out of upper viewport
  const rawControlY = minY - arcHeight;
  const controlY = Math.round(Math.min(minY - 56, Math.max(-40, rawControlY)));

  return {
    id,
    kind,
    targetCardId,
    startX,
    startY,
    startScale,
    endX,
    endY,
    endScale,
    controlX,
    controlY,
    facing: endX >= startX ? 'right' : 'left',
    anticipationMs,
    airborneMs,
    landingMs,
    totalMs: anticipationMs + airborneMs + landingMs,
    startedAt,
    slotBias,
  };
}

export function sampleJumpTrajectory(traj: JumpTrajectory, nowMs: number): JumpSample {
  const elapsed = Math.max(0, nowMs - traj.startedAt);
  const { anticipationMs, airborneMs, landingMs, totalMs } = traj;

  if (elapsed >= totalMs) {
    return {
      done: true,
      phase: 'none',
      x: traj.endX,
      y: traj.endY,
      scale: traj.endScale,
      scaleX: 1,
      scaleY: 1,
      rotateDeg: 0,
      facing: traj.facing,
    };
  }

  // Phase A: Anticipation crouch
  if (elapsed < anticipationMs) {
    const p = elapsed / anticipationMs;
    const pulse = Math.sin(p * Math.PI);
    return {
      done: false,
      phase: 'anticipation',
      x: traj.startX,
      y: traj.startY + 5 * pulse,
      scale: traj.startScale,
      scaleX: 1 + 0.08 * pulse,
      scaleY: 1 - 0.11 * pulse,
      rotateDeg: (traj.facing === 'right' ? -4.5 : 4.5) * pulse,
      facing: traj.facing,
    };
  }

  // Phase B & C: Takeoff & Quadratic Bézier Airborne Arc
  const airElapsed = elapsed - anticipationMs;
  if (airElapsed < airborneMs) {
    const u = airElapsed / airborneMs;
    const inv = 1 - u;
    const x = inv * inv * traj.startX + 2 * inv * u * traj.controlX + u * u * traj.endX;
    const y = inv * inv * traj.startY + 2 * inv * u * traj.controlY + u * u * traj.endY;
    const scale = traj.startScale + (traj.endScale - traj.startScale) * u;

    // Slight stretch at takeoff, natural neutral shape through apex
    const takeoffStretch = u < 0.28 ? Math.sin((u / 0.28) * Math.PI) : 0;
    const scaleX = 1 - 0.06 * takeoffStretch;
    const scaleY = 1 + 0.1 * takeoffStretch;
    const horizTilt = clamp((traj.endX - traj.startX) * 0.022, -8, 8);
    const rotateDeg = horizTilt * Math.sin(u * Math.PI);

    return {
      done: false,
      phase: 'jumping',
      x,
      y,
      scale,
      scaleX,
      scaleY,
      rotateDeg,
      facing: traj.facing,
    };
  }

  // Phase D: Landing impact squash & gentle settle (zero horizontal sliding)
  const landElapsed = airElapsed - airborneMs;
  const v = clamp(landElapsed / landingMs, 0, 1);
  const impact = Math.sin(v * Math.PI) * (1 - v * 0.45);
  const rebound = v > 0.55 ? Math.sin(((v - 0.55) / 0.45) * Math.PI) * 0.035 : 0;

  return {
    done: false,
    phase: 'landing',
    x: traj.endX,
    y: traj.endY + 4 * impact,
    scale: traj.endScale,
    scaleX: 1 + 0.09 * impact - rebound * 0.6,
    scaleY: 1 - 0.12 * impact + rebound,
    rotateDeg: 0,
    facing: traj.facing,
  };
}

/**
 * Computes safe viewport coordinates (top-left of companion bounding box)
 * avoiding TopNav, BottomNav capsule, and overlap with active targets.
 */
export function computeCompanionTarget(input: ComputeTargetInput): CompanionTargetPose {
  const {
    mode,
    minimized,
    viewportWidth,
    viewportHeight,
    isRtl,
    scrollY,
    scrollDirection,
    companionBaseSize,
    logoAnchorRect,
    guidanceTargetRect,
    idlePeekRect,
    landedCardPlacement,
    transitionPhase,
  } = input;

  const padX = viewportWidth < 640 ? 12 : 20;
  const bottomNavSafeHeight = 90;
  const topNavSafeBottom = 86;

  // 1. Guidance Mode: coordinated with VisualGuidanceOverlay so companion & tooltip never collide
  if (mode === 'guidance') {
    const layout = computeGuidanceLayout({
      viewportWidth,
      viewportHeight,
      isRtl,
      companionBaseSize,
      targetRect: guidanceTargetRect,
    });
    return {
      x: layout.companionX,
      y: layout.companionY,
      scale: layout.companionScale,
      facing: layout.companionFacing,
      anchorMode: 'guidance-target',
      pointAngleDeg: layout.pointAngleDeg,
    };
  }

  // 2. Chat Center Morph: sits smoothly centered above the chat sheet
  if (mode === 'chat') {
    const chatCompanionScale = viewportWidth < 640 ? 1.08 : 1.24;
    const visualSize = companionBaseSize * chatCompanionScale;
    const chatPanelWidth = Math.min(540, viewportWidth - 24);
    const chatPanelTop =
      viewportHeight < 700
        ? Math.max(76, Math.round(viewportHeight * 0.13))
        : Math.round(viewportHeight * 0.18);

    const x = clamp(
      viewportWidth / 2 - visualSize / 2 - chatPanelWidth * 0.0,
      padX,
      viewportWidth - visualSize - padX
    );
    const y = clamp(chatPanelTop - visualSize * 0.66, 12, viewportHeight - 360);

    return {
      x: Math.round(x),
      y: Math.round(y),
      scale: chatCompanionScale,
      facing: isRtl ? 'left' : 'right',
      anchorMode: 'chat-center',
    };
  }

  // 3. Minimized badge state (if user explicitly minimizes)
  if (minimized) {
    const miniSize = 52;
    const x = isRtl ? padX : viewportWidth - miniSize - padX;
    const y = viewportHeight - bottomNavSafeHeight - miniSize - 8;
    return {
      x: Math.round(x),
      y: Math.round(y),
      scale: 0.64,
      facing: isRtl ? 'left' : 'right',
      anchorMode: 'minimized',
    };
  }

  // 4. Page Transition Corner Entrance Staging
  if (mode === 'transition' && transitionPhase === 'entering') {
    const start = computeCornerEntranceStart({
      viewportWidth,
      viewportHeight,
      isRtl,
      companionBaseSize,
    });
    return {
      x: start.x,
      y: start.y,
      scale: start.scale,
      facing: start.facing,
      anchorMode: 'corner-hidden',
    };
  }

  // 4b. Perched / Sitting on a Product Card Edge
  if (landedCardPlacement && (mode === 'card-resting' || mode === 'paused' || mode === 'interaction')) {
    return {
      x: landedCardPlacement.x,
      y: landedCardPlacement.y,
      scale: landedCardPlacement.scale,
      facing: landedCardPlacement.facing,
      anchorMode: 'card-perch',
    };
  }

  // 5. Idle Exploration Peek near a featured image card
  if (mode === 'idle' && idlePeekRect && idlePeekRect.width > 0) {
    const peekSize = companionBaseSize * 0.96;
    const preferRight = idlePeekRect.right + peekSize + 12 < viewportWidth - padX;
    const x = preferRight
      ? idlePeekRect.right - 14
      : clamp(idlePeekRect.left - peekSize + 14, padX, viewportWidth - peekSize - padX);
    const y = clamp(
      idlePeekRect.top + 28,
      topNavSafeBottom + 10,
      viewportHeight - bottomNavSafeHeight - peekSize
    );
    return {
      x: Math.round(x),
      y: Math.round(y),
      scale: 0.96,
      facing: preferRight ? 'left' : 'right',
      anchorMode: 'idle-peek',
    };
  }

  // 6. Scroll-Following Floating Edge Position (after passing top threshold)
  const shouldFloatOnScroll = scrollY > 44 || !logoAnchorRect || logoAnchorRect.width === 0;
  if (shouldFloatOnScroll) {
    const floatSize = viewportWidth < 640 ? companionBaseSize * 0.84 : companionBaseSize * 0.95;
    const x = isRtl ? padX : viewportWidth - floatSize - padX;
    const baseScrollY =
      scrollDirection === 'down'
        ? viewportHeight - bottomNavSafeHeight - floatSize - 18
        : topNavSafeBottom + 20;
    const y = clamp(
      baseScrollY,
      topNavSafeBottom + 12,
      viewportHeight - bottomNavSafeHeight - floatSize - 12
    );

    return {
      x: Math.round(x),
      y: Math.round(y),
      scale: viewportWidth < 640 ? 0.84 : 0.95,
      facing: isRtl ? 'right' : 'left',
      anchorMode: 'scroll-float',
    };
  }

  // 7. Default Initial Resting Position: Balanced beside the RILZ Logo in TopNavBar
  const dockScale = viewportWidth < 640 ? 0.54 : 0.62;
  const dockWidth = companionBaseSize * dockScale;
  const dockHeight = companionBaseSize * 1.22 * dockScale;
  const anchorCenterX = logoAnchorRect.left + logoAnchorRect.width / 2;
  const anchorCenterY = logoAnchorRect.top + logoAnchorRect.height / 2;

  return {
    x: Math.round(clamp(anchorCenterX - dockWidth / 2, 8, viewportWidth - dockWidth - 8)),
    y: Math.round(clamp(anchorCenterY - dockHeight / 2 - 1, 2, topNavSafeBottom - dockHeight + 6)),
    scale: dockScale,
    facing: isRtl ? 'left' : 'right',
    anchorMode: 'logo-dock',
  };
}

export const GUIDANCE_FLOWS: Record<GuidanceFlowId, GuidanceStep[]> = {
  'create-store': [
    {
      id: 'open-create-store-nav',
      targetSelector: '[data-guide-target="nav-create-store"]',
      waitFor: 'click',
      instruction: {
        en: 'Press here to open the Store Builder.',
        fr: 'Appuyez ici pour ouvrir le créateur de boutique.',
        ar: 'اضغطي هنا لفتح منشئ المتاجر.',
      },
      unavailableReason: {
        en: 'Switch back to the main navigation bar (click Home) to see the Create a Store button.',
        fr: 'Revenez à la barre principale (Accueil) pour voir le bouton Créer une Boutique.',
        ar: 'عودي إلى الشريط الرئيسي (الرئيسية) لرؤية زر إنشاء متجر.',
      },
    },
    {
      id: 'enter-store-name',
      targetSelector: '[data-guide-target="create-store-name"]',
      requiredView: 'create-store',
      waitFor: 'input',
      instruction: {
        en: 'Type your boutique name here to generate your RILZ storefront link.',
        fr: 'Saisissez le nom de votre boutique ici pour générer votre lien RILZ.',
        ar: 'اكتبي اسم متجركِ هنا لإنشاء رابط المتجر الخاص بكِ.',
      },
    },
    {
      id: 'publish-store-action',
      targetSelector: '[data-guide-target="create-store-publish"]',
      requiredView: 'create-store',
      waitFor: 'click',
      instruction: {
        en: 'Add your first piece in Step 2, then press Publish Store here!',
        fr: 'Ajoutez votre premier article à l’étape 2, puis cliquez ici pour publier !',
        ar: 'أضيفي أول قطعة في الخطوة الثانية، ثم اضغطي هنا لنشر المتجر!',
      },
    },
  ],
  'filter-womens': [
    {
      id: 'open-womens-nav',
      targetSelector: '[data-guide-target="nav-womens"]',
      waitFor: 'click',
      instruction: {
        en: 'Tap Women’s here to browse Dresses, Abayas, and seasonal looks.',
        fr: 'Touchez Femme ici pour explorer robes, abayas et collections de saison.',
        ar: 'اضغطي على قسم النساء هنا لتصفح الفساتين والعبايات.',
      },
    },
    {
      id: 'pick-season-palette',
      targetSelector: '[data-guide-target="womens-season-tabs"]',
      requiredView: 'womens',
      waitFor: 'click',
      instruction: {
        en: 'Switch between All Seasons, Summer sky tones, or Winter burgundy here.',
        fr: 'Basculez ici entre Toutes Saisons, palette Été ou bordeaux Hiver.',
        ar: 'بدّلي هنا بين كل المواسم أو ألوان الصيف السماوية أو الشتاء العنابي.',
      },
    },
    {
      id: 'refine-womens-filters',
      targetSelector: '[data-guide-target="womens-filters-panel"]',
      requiredView: 'womens',
      waitFor: 'click',
      instruction: {
        en: 'Filter by color, size, fabric, length, or price right inside this panel.',
        fr: 'Filtrez par couleur, taille, matière, longueur ou budget dans ce panneau.',
        ar: 'صفّي النتائج حسب اللون والمقاس والخامة والطول والسعر من هنا.',
      },
    },
  ],
  'explore-accessories': [
    {
      id: 'open-accessories-nav',
      targetSelector: '[data-guide-target="nav-accessories"]',
      waitFor: 'click',
      instruction: {
        en: 'Press Accessories here to explore Watches, Necklaces, Earrings & Crowns.',
        fr: 'Appuyez sur Accessoires ici pour voir montres, colliers, boucles et diadèmes.',
        ar: 'اضغطي على الإكسسوارات هنا لاستكشاف الساعات والعقود والتيجان.',
      },
    },
    {
      id: 'choose-accessory-tab',
      targetSelector: '[data-guide-target="accessories-tabs"]',
      requiredView: 'accessories',
      waitFor: 'click',
      instruction: {
        en: 'Choose a category pill here to curate your finishing touches.',
        fr: 'Choisissez une catégorie ici pour affiner vos accessoires.',
        ar: 'اختاري فئة الإكسسوارات من هنا لإكمال إطلالتكِ.',
      },
    },
  ],
  'favorites-and-cart': [
    {
      id: 'open-favorites-bar',
      targetSelector: '[data-guide-target="bottom-favorites"]',
      waitFor: 'click',
      instruction: {
        en: 'Your saved wishlist pieces live right here in Favorites.',
        fr: 'Vos pièces enregistrées se trouvent ici dans Favoris.',
        ar: 'قطعكِ المحفوظة موجودة هنا في المفضلة.',
      },
    },
    {
      id: 'open-purchases-bar',
      targetSelector: '[data-guide-target="bottom-purchases"]',
      waitFor: 'click',
      instruction: {
        en: 'Tap your Shopping Bag here anytime to review items and place an order.',
        fr: 'Touchez votre panier ici pour vérifier vos articles et commander.',
        ar: 'اضغطي على حقيبة التسوق هنا لمراجعة طلباتكِ وإتمام الشراء.',
      },
    },
  ],
  'customize-settings': [
    {
      id: 'open-settings-nav',
      targetSelector: '[data-guide-target="nav-settings"]',
      waitFor: 'click',
      instruction: {
        en: 'Press Settings here to change language (EN/FR/AR), Dark Mode, or style my look!',
        fr: 'Appuyez sur Paramètres ici pour changer la langue, le mode nuit ou mon style !',
        ar: 'اضغطي على الإعدادات هنا لتغيير اللغة أو الوضع الليلي أو تخصيص إطلالتي!',
      },
    },
  ],
};

export function matchGuidanceIntent(query: string): GuidanceFlowId | null {
  const q = query.toLowerCase();

  if (
    /(create|open|start|make|build).*(store|boutique|shop)|créer.*boutique|ouvrir.*boutique|(إنشاء|أنشئ|انشئ|فتح|افتح|أفتح|ابني).*متجر/.test(
      q
    )
  ) {
    return 'create-store';
  }

  if (
    /(filter|find|browse|how.*(summer|winter|dress|abaya))|filtrer.*robe|palette.*(été|hiver)|تصفية.*فساتين|فلتر.*فساتين|كيف.*فساتين|أزياء الصيف|أزياء الشتاء/.test(
      q
    )
  ) {
    return 'filter-womens';
  }

  if (
    /(where|find|show|explore).*(accessor|watch|necklace|crown|earring)|accessoire|إكسسوار|تاج|عقد|ساعة/.test(
      q
    )
  ) {
    return 'explore-accessories';
  }

  if (
    /(where|how).*(favorite|wishlist|saved|bag|cart|purchase|buy|checkout)|favoris|panier|achats|المفضلة|السلة|المشتريات|الشراء/.test(
      q
    )
  ) {
    return 'favorites-and-cart';
  }

  if (
    /(settings|dark mode|language|arabic|french|customize|outfit|hair)|paramètres|langue|mode nuit|الإعدادات|اللغة|تخصيص|الوضع الليلي/.test(
      q
    )
  ) {
    return 'customize-settings';
  }

  return null;
}

export function getContextualWhisper(
  view: MainView,
  language: Language,
  assistantName: string
): string {
  const map: Record<MainView, Record<Language, string>> = {
    home: {
      en: `Hi! I'm ${assistantName} — tap me for styling or guided help.`,
      fr: `Coucou ! Je suis ${assistantName} — touchez-moi pour un conseil.`,
      ar: `أهلاً! أنا ${assistantName} — اضغطي عليّ لتنسيق الإطلالات أو الإرشاد.`,
    },
    womens: {
      en: 'Try Summer Sky or Winter Burgundy palettes right above!',
      fr: 'Essayez les palettes Été ou Hiver juste au-dessus !',
      ar: 'جرّبي ألوان الصيف أو الشتاء من الشريط العلوي!',
    },
    accessories: {
      en: 'Pair a pearl crown or gold watch with your evening look.',
      fr: 'Associez une montre dorée ou un diadème à votre tenue.',
      ar: 'نسّقي ساعة ذهبية أو تاج لؤلؤي مع إطلالتكِ المسائية.',
    },
    stores: {
      en: 'Explore curated boutiques from independent RILZ designers.',
      fr: 'Découvrez les boutiques des créatrices RILZ.',
      ar: 'استكشفي المتاجر المختارة من مصممات منصة RILZ.',
    },
    'create-store': {
      en: 'Name your boutique and add your first piece to go live!',
      fr: 'Nommez votre boutique et ajoutez votre premier article !',
      ar: 'سمّي متجركِ وأضيفي أول قطعة لينطلق فوراً!',
    },
    favorites: {
      en: 'Your curated wishlist — ready whenever you are.',
      fr: 'Vos coups de cœur réunis au même endroit.',
      ar: 'قائمة قطعكِ المفضلة جاهزة في أي وقت.',
    },
    rilz: {
      en: 'Watch atelier looks in motion and tap Shop This Look anytime.',
      fr: 'Découvrez les silhouettes en mouvement et achetez le look en un geste.',
      ar: 'شاهدي إطلالات الأتيليه وتسوقي أي قطعة أعجبتكِ مباشرة.',
    },
    purchases: {
      en: 'Review your bag or track recent RILZ deliveries.',
      fr: 'Vérifiez votre panier ou suivez vos commandes.',
      ar: 'راجعي حقيبتكِ وتابعي طلباتكِ الأخيرة.',
    },
    account: {
      en: 'Manage your profile or switch RILZ experience mode.',
      fr: 'Gérez votre profil ou changez de mode d’accès.',
      ar: 'أديري ملفكِ أو بدّلي وضع الحساب في المنصة.',
    },
    about: {
      en: 'Discover the RILZ atelier vision & brand showcase.',
      fr: 'Découvrez la vision et le film officiel RILZ.',
      ar: 'تعرّفي على قصة منصة RILZ وعرضها التعريفي.',
    },
    'my-store': {
      en: 'Manage your boutique stock, orders, and storefront.',
      fr: 'Gérez vos stocks, commandes et vitrine.',
      ar: 'أديري مخزون متجركِ والطلبات والواجهة.',
    },
    'admin-panel': {
      en: 'Platform overview, store approvals, and studio metrics.',
      fr: 'Vue globale, validations de boutiques et indicateurs.',
      ar: 'نظرة شاملة على المنصة واعتماد المتاجر.',
    },
  };

  return map[view][language];
}

export function generateLocalAssistantReply(params: {
  query: string;
  language: Language;
  activeView: MainView;
  assistantName: string;
  flowId: GuidanceFlowId | null;
}): { reply: string; flowId: GuidanceFlowId | null } {
  const { query, language, activeView, assistantName, flowId } = params;
  const q = query.toLowerCase();

  if (flowId === 'create-store') {
    return {
      flowId,
      reply:
        language === 'fr'
          ? `Avec plaisir ! Je lance le guide visuel pour créer votre boutique pas à pas.`
          : language === 'ar'
          ? `بكل سرور! سأرشدكِ الآن خطوة بخطوة لإنشاء متجركِ على الشاشة.`
          : `I'd love to help! Starting visual guidance now to walk you through creating your RILZ store.`,
    };
  }

  if (flowId === 'filter-womens') {
    return {
      flowId,
      reply:
        language === 'fr'
          ? `Parfait ! Suivez mon repère lumineux pour explorer et filtrer les robes et palettes saisonnières.`
          : language === 'ar'
          ? `رائع! اتّبعي المؤشر الآن لتصفح الفساتين وألوان الصيف والشتاء بسهولة.`
          : `Let's do it! Follow my highlight to jump into Women's filters and seasonal palettes.`,
    };
  }

  if (flowId === 'explore-accessories') {
    return {
      flowId,
      reply:
        language === 'fr'
          ? `Allons découvrir les accessoires RILZ ensemble ! Je vous montre où cliquer.`
          : language === 'ar'
          ? `هيا نستكشف قسم الإكسسوارات معاً! سأشير لكِ إلى الخطوة الأولى.`
          : `Let's explore the Accessories gallery together! Follow my pointer.`,
    };
  }

  if (flowId === 'favorites-and-cart') {
    return {
      flowId,
      reply:
        language === 'fr'
          ? `Voici où retrouver vos Favoris et votre Panier dans la barre inférieure.`
          : language === 'ar'
          ? `تفضلي، سأوضح لكِ مكان المفضلة وحقيبة التسوق في الشريط السفلي.`
          : `Right below in the capsule bar! I'll highlight Favorites and your Shopping Bag for you.`,
    };
  }

  if (flowId === 'customize-settings') {
    return {
      flowId,
      reply:
        language === 'fr'
          ? `Je vous montre où ouvrir les Paramètres pour personnaliser la langue, le thème et mon apparence !`
          : language === 'ar'
          ? `سأشير لكِ الآن إلى زر الإعدادات لتخصيص اللغة والوضع الليلي ومظهري!`
          : `I'll point right to Settings so you can change the language, theme, or customize my style!`,
    };
  }

  // Evening / styling / palette advice without needing an API key
  if (/(evening|gown|party|occasion|soirée|سهرة|فستان)/.test(q)) {
    return {
      flowId: null,
      reply:
        language === 'fr'
          ? `Pour une soirée élégante, je recommande notre Robe de Soirée en Soie Blush ou Champagne Sand associée à des créoles dorées. Ouvrez l'Atelier Rail sur l'accueil pour comparer le tombé et changer les teintes en direct !`
          : language === 'ar'
          ? `لإطلالة سهرة راقية، أنصحكِ بفستان الحرير الوردي أو العباية بلون الشمبانيا مع أقراط ذهبية. يمكنكِ معاينتها على منصة العرض وتجربة الألوان مباشرة!`
          : `For an unforgettable evening look, try the Blush Silk Evening Dress paired with subtle gold accents — you can preview silhouettes and switch colorways live on The Atelier Rail right from Home.`,
    };
  }

  return {
    flowId: null,
    reply:
      language === 'fr'
        ? `Je suis ${assistantName}, votre styliste personnelle sur la vue ${activeView}. Demandez-moi « Comment créer une boutique ? », « Comment filtrer les robes ? » ou un conseil tenue !`
        : language === 'ar'
        ? `أنا ${assistantName}، رفيقتكِ للأناقة في صفحة ${activeView}. يمكنكِ سؤالي: "كيف أنشئ متجراً؟" أو "كيف أصفّي الفساتين؟" وسأرشدكِ فوراً!`
        : `I'm ${assistantName}, here with you on ${activeView}. Try asking "How do I create a store?", "How do I filter dresses?", or ask me for an evening outfit recommendation!`,
  };
}

export type SpiralActivationPhase = 'idle' | 'react' | 'spiraling' | 'settling';

export interface SpiralTrajectory {
  id: string;
  startX: number;
  startY: number;
  startScale: number;
  endX: number;
  endY: number;
  endScale: number;
  centerWayX: number;
  centerWayY: number;
  spiralRadiusX: number;
  spiralRadiusY: number;
  spiralTurns: number;
  totalYawRad: number;
  reactMs: number;
  spiralMs: number;
  settleMs: number;
  totalMs: number;
  panelRevealProgress: number;
  reducedMotion: boolean;
  startedAt: number;
  viewportWidth: number;
  viewportHeight: number;
  companionBaseSize: number;
}

export interface SpiralSample {
  done: boolean;
  phase: SpiralActivationPhase;
  shouldOpenPanel: boolean;
  progress: number;
  x: number;
  y: number;
  scale: number;
  yawRad: number;
  bankZRad: number;
  elevationY: number;
  auraOpacity: number;
  swirlProgress: number;
}

function easeInOutCubic(t: number): number {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const u = clamp(t, 0, 1);
  return 1 - Math.pow(1 - u, 3);
}

function easeInOutQuint(t: number): number {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 16 * u * u * u * u * u : 1 - Math.pow(-2 * u + 2, 5) / 2;
}

/**
 * Builds a responsive, viewport-aware 3D spiral activation trajectory from MASA's
 * current screen pose into her centered assistant interface showcase spot.
 */
export function createSpiralActivationTrajectory(params: {
  id: string;
  startX: number;
  startY: number;
  startScale: number;
  viewportWidth: number;
  viewportHeight: number;
  isRtl: boolean;
  companionBaseSize: number;
  reducedMotion: boolean;
  startedAt: number;
}): SpiralTrajectory {
  const {
    id,
    startX,
    startY,
    startScale,
    viewportWidth,
    viewportHeight,
    isRtl,
    companionBaseSize,
    reducedMotion,
    startedAt,
  } = params;

  const endPose = computeCompanionTarget({
    mode: 'chat',
    minimized: false,
    viewportWidth,
    viewportHeight,
    isRtl,
    scrollY: 0,
    scrollDirection: 'none',
    companionBaseSize,
  });

  const endW = companionBaseSize * endPose.scale;
  const endH = endW * 1.22;

  // Sweep gracefully through the middle of the viewport before settling above the centered panel
  const midTargetX = clamp(
    Math.round(viewportWidth / 2 - endW / 2),
    12,
    Math.max(12, viewportWidth - endW - 12)
  );
  const midTargetY = clamp(
    Math.round(viewportHeight * 0.42 - endH / 2),
    24,
    Math.max(24, viewportHeight - endH - 48)
  );

  const spiralTurns = reducedMotion ? 0 : 2;
  const totalYawRad = reducedMotion ? 0 : (isRtl ? -1 : 1) * Math.PI * 2 * spiralTurns;

  const reactMs = reducedMotion ? 40 : 120;
  const spiralMs = reducedMotion ? 180 : 680;
  const settleMs = reducedMotion ? 40 : 180;

  return {
    id,
    startX,
    startY,
    startScale,
    endX: endPose.x,
    endY: endPose.y,
    endScale: endPose.scale,
    centerWayX: Math.round((startX + midTargetX * 1.6 + endPose.x) / 3.6),
    centerWayY: Math.round((startY + midTargetY * 1.8 + endPose.y) / 3.8),
    spiralRadiusX: reducedMotion ? 0 : clamp(viewportWidth * 0.065, 24, 68),
    spiralRadiusY: reducedMotion ? 0 : clamp(viewportHeight * 0.045, 16, 42),
    spiralTurns,
    totalYawRad,
    reactMs,
    spiralMs,
    settleMs,
    totalMs: reactMs + spiralMs + settleMs,
    panelRevealProgress: reducedMotion ? 0.65 : 0.78,
    reducedMotion,
    startedAt,
    viewportWidth,
    viewportHeight,
    companionBaseSize,
  };
}

/**
 * Samples the 3D spiral activation state at `nowMs`.
 * Keeps character scale smooth and uniform (no stretch/distortion).
 */
export function sampleSpiralTrajectory(traj: SpiralTrajectory, nowMs: number): SpiralSample {
  const elapsed = Math.max(0, nowMs - traj.startedAt);
  const { reactMs, spiralMs, settleMs, totalMs } = traj;

  if (elapsed >= totalMs) {
    return {
      done: true,
      phase: 'idle',
      shouldOpenPanel: true,
      progress: 1,
      x: traj.endX,
      y: traj.endY,
      scale: traj.endScale,
      yawRad: 0,
      bankZRad: 0,
      elevationY: 0,
      auraOpacity: 0,
      swirlProgress: 1,
    };
  }

  const totalProgress = clamp(elapsed / totalMs, 0, 1);

  // Step 1: Immediate subtle response reaction before launch
  if (elapsed < reactMs) {
    const p = clamp(elapsed / reactMs, 0, 1);
    const pulse = Math.sin(p * Math.PI);
    return {
      done: false,
      phase: 'react',
      shouldOpenPanel: false,
      progress: totalProgress,
      x: traj.startX,
      y: traj.startY - (traj.reducedMotion ? 2 : 6) * pulse,
      scale: traj.startScale + (traj.reducedMotion ? 0 : 0.04 * pulse),
      yawRad: traj.reducedMotion ? 0 : 0.14 * pulse * (traj.totalYawRad >= 0 ? 1 : -1),
      bankZRad: 0,
      elevationY: traj.reducedMotion ? 0 : 0.06 * pulse,
      auraOpacity: traj.reducedMotion ? 0.25 * p : 0.55 * p,
      swirlProgress: p * 0.08,
    };
  }

  // Step 2 & 3: Smooth 3D spiral rotation + travel toward viewport center
  const moveElapsed = elapsed - reactMs;
  if (moveElapsed < spiralMs) {
    const u = clamp(moveElapsed / spiralMs, 0, 1);
    const moveEase = easeInOutCubic(u);
    const spinEase = easeInOutQuint(u);
    const inv = 1 - moveEase;

    // Quadratic curve passing through viewport center region -> final chat-center anchor
    const baseX =
      inv * inv * traj.startX +
      2 * inv * moveEase * traj.centerWayX +
      moveEase * moveEase * traj.endX;
    const baseY =
      inv * inv * traj.startY +
      2 * inv * moveEase * traj.centerWayY +
      moveEase * moveEase * traj.endY;

    // Controlled spiral swirl that peaks mid-flight and converges cleanly to zero at target
    const spiralEnvelope = Math.sin(u * Math.PI);
    const theta = u * Math.PI * 2 * Math.max(1, traj.spiralTurns);
    const offsetX = Math.cos(theta) * traj.spiralRadiusX * spiralEnvelope;
    const offsetY = Math.sin(theta) * traj.spiralRadiusY * spiralEnvelope;

    const currentScale = traj.startScale + (traj.endScale - traj.startScale) * easeOutCubic(u);
    const compW = traj.companionBaseSize * currentScale;
    const compH = compW * 1.22;

    const clampedX = clamp(baseX + offsetX, 8, Math.max(8, traj.viewportWidth - compW - 8));
    const clampedY = clamp(baseY + offsetY, 8, Math.max(8, traj.viewportHeight - compH - 12));

    const yawRad = traj.totalYawRad * spinEase;
    const bankZRad = traj.reducedMotion ? 0 : -0.11 * spiralEnvelope * Math.sign(traj.totalYawRad || 1);

    return {
      done: false,
      phase: 'spiraling',
      shouldOpenPanel: totalProgress >= traj.panelRevealProgress,
      progress: totalProgress,
      x: clampedX,
      y: clampedY,
      scale: currentScale,
      yawRad,
      bankZRad,
      elevationY: traj.reducedMotion ? 0 : 0.14 * spiralEnvelope,
      auraOpacity: traj.reducedMotion ? 0.3 * (1 - u * 0.5) : 0.9 * spiralEnvelope + 0.25 * (1 - u),
      swirlProgress: 0.08 + u * 0.82,
    };
  }

  // Step 4: Final cohesive settle & handoff as AssistantChatPanel reveals beneath MASA
  const settleElapsed = moveElapsed - spiralMs;
  const s = clamp(settleElapsed / settleMs, 0, 1);
  const settleEase = easeOutCubic(s);
  const residualYaw = traj.reducedMotion ? 0 : (1 - settleEase) * 0.12 * Math.sign(traj.totalYawRad || 1);

  return {
    done: false,
    phase: 'settling',
    shouldOpenPanel: true,
    progress: totalProgress,
    x: traj.endX,
    y: traj.endY,
    scale: traj.endScale,
    yawRad: residualYaw,
    bankZRad: 0,
    elevationY: traj.reducedMotion ? 0 : 0.03 * (1 - settleEase),
    auraOpacity: (1 - settleEase) * 0.35,
    swirlProgress: 0.9 + s * 0.1,
  };
}


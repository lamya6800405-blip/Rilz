'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import type {
  AssistantConfig,
  GuidanceFlowId,
  JumpPhase,
  Language,
  MainView,
  Product,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import type { StylingSessionSeed } from '@/lib/order-confirmation';
import {
  classifyCardZone,
  computeCardLandingPosition,
  computeCompanionTarget,
  computeCornerEntranceStart,
  computeEyeAndHeadTracking,
  createJumpTrajectory,
  createSpiralActivationTrajectory,
  generateLocalAssistantReply,
  getContextualWhisper,
  GUIDANCE_FLOWS,
  matchGuidanceIntent,
  resolveAssistantState,
  sampleJumpTrajectory,
  sampleSpiralTrajectory,
  selectNextCardTarget,
  type CardLandingPlacement,
  type CompanionTargetPose,
  type GridZone,
  type JumpTrajectory,
  type ProductCardCandidate,
  type SpiralActivationPhase,
  type SpiralTrajectory,
  type ViewportRect,
} from '@/lib/assistant-engine';
import dynamic from 'next/dynamic';
import {
  createDefaultMasaRigAnimState,
  type MasaRigAnimState,
} from '@/lib/masa-3d-state';
import { AssistantCharacter, type AssistantTrackingRefs } from './AssistantCharacter';
import type { CompanionChatMessage } from './AssistantChatPanel';

const AssistantChatPanel = dynamic(
  () => import('./AssistantChatPanel').then((m) => m.AssistantChatPanel),
  { ssr: false }
);
const VisualGuidanceOverlay = dynamic(
  () => import('./VisualGuidanceOverlay').then((m) => m.VisualGuidanceOverlay),
  { ssr: false }
);

interface PersistentAssistantControllerProps {
  config: AssistantConfig;
  onChangeConfig: (next: AssistantConfig) => void;
  language: Language;
  isRtl: boolean;
  activeView: MainView;
  catalogSummary: string;
  t: Translations;
  chatOpen: boolean;
  onSetChatOpen: (open: boolean) => void;
  reducedMotion: boolean;
  hasExternalModalOpen: boolean;
  heroInteractiveActive?: boolean;
  stylingSeed?: StylingSessionSeed | null;
  onConsumeStylingSeed?: () => void;
  onSelectProduct?: (product: Product) => void;
}

function toViewportRect(el: Element | null): ViewportRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return {
    left: r.left,
    top: r.top,
    right: r.right,
    bottom: r.bottom,
    width: r.width,
    height: r.height,
  };
}

export function PersistentAssistantController({
  config,
  onChangeConfig,
  language,
  isRtl,
  activeView,
  catalogSummary,
  t,
  chatOpen,
  onSetChatOpen,
  reducedMotion,
  hasExternalModalOpen,
  heroInteractiveActive = false,
  stylingSeed = null,
  onConsumeStylingSeed,
  onSelectProduct,
}: PersistentAssistantControllerProps) {
  const COMPANION_BASE_SIZE = 86;

  // Chat & interaction states
  const [messages, setMessages] = useState<CompanionChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const msgCounterRef = useRef(0);

  // Direct interaction, navigation, scroll & card-jump states
  const [directInteraction, setDirectInteraction] = useState<'none' | 'hover' | 'tap' | 'wave'>('none');
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | 'none'>('none');
  const [scrollYState, setScrollYState] = useState(0);
  const [transitionPhase, setTransitionPhase] = useState<'none' | 'entering' | 'settling'>('none');
  const [isHiddenDelay, setIsHiddenDelay] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [jumpPhase, setJumpPhase] = useState<JumpPhase>('none');
  const [landedCardId, setLandedCardId] = useState<string | null>(null);
  const [landedCardPlacement, setLandedCardPlacement] = useState<CardLandingPlacement | null>(null);
  const [cardReaction, setCardReaction] = useState<'none' | 'admire' | 'approve' | 'lookAtUser'>('none');
  const [isIdleExploring, setIsIdleExploring] = useState(false);
  const [isIdleResting, setIsIdleResting] = useState(false);
  const [idlePeekRect, setIdlePeekRect] = useState<ViewportRect | null>(null);
  const [whisperText, setWhisperText] = useState<string | null>(null);

  // Guidance Engine State
  const [guidanceFlowId, setGuidanceFlowId] = useState<GuidanceFlowId | null>(null);
  const [guidanceStepIndex, setGuidanceStepIndex] = useState(0);
  const [guidanceTargetRect, setGuidanceTargetRect] = useState<ViewportRect | null>(null);

  // DOM & 60fps animation refs
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const motionInnerRef = useRef<HTMLDivElement | null>(null);
  const torsoRef = useRef<SVGGElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const eyesRef = useRef<SVGGElement | null>(null);
  const shadowRef = useRef<SVGEllipseElement | null>(null);
  const trackingRefs = useMemo<AssistantTrackingRefs>(
    () => ({ torsoRef, headRef, eyesRef, shadowRef }),
    []
  );

  const cursorRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const currentPoseRef = useRef<{ x: number; y: number; scale: number; initialized: boolean }>({
    x: 112,
    y: 16,
    scale: 0.76,
    initialized: false,
  });
  const targetPoseRef = useRef<CompanionTargetPose>({
    x: 112,
    y: 16,
    scale: 0.76,
    facing: 'right',
    anchorMode: 'logo-dock',
  });
  const currentTrackRef = useRef({
    pupilX: 0,
    pupilY: 0,
    headRotateDeg: 0,
    headShiftX: 0,
    headShiftY: 0,
    bodyShiftX: 0,
    bodyShiftY: 0,
  });

  // Jump trajectory, 3D spiral activation & exploration scheduler refs
  const rigAnimRef = useRef<MasaRigAnimState>(createDefaultMasaRigAnimState());
  const spiralTrajectoryRef = useRef<SpiralTrajectory | null>(null);
  const lastSpiralPhaseRef = useRef<SpiralActivationPhase>('idle');
  const spiralPanelOpenedRef = useRef(false);
  const [activationPhase, setActivationPhase] = useState<SpiralActivationPhase>('idle');
  const [rendererKind, setRendererKind] = useState<'three-webgl' | 'svg-fallback'>('three-webgl');
  const rendererKindRef = useRef<'three-webgl' | 'svg-fallback'>('three-webgl');

  const jumpTrajectoryRef = useRef<JumpTrajectory | null>(null);
  const lastJumpPhaseRef = useRef<JumpPhase>('none');
  const landedCardIdRef = useRef<string | null>(null);
  const landedPlacementRef = useRef<CardLandingPlacement | null>(null);
  const landedZoneRef = useRef<GridZone | null>(null);
  const recentCardIdsRef = useRef<string[]>([]);
  const jumpCounterRef = useRef(0);
  const userTypingRef = useRef(false);
  const cardInteractUntilRef = useRef(0);
  const isScrollingRef = useRef(false);
  const cardReactionTimersRef = useRef<number[]>([]);
  const nextJumpTimerRef = useRef<number | null>(null);
  const entranceDelayTimerRef = useRef<number | null>(null);
  const scrollDiscoverTimerRef = useRef<number | null>(null);
  const onJumpLandedRef = useRef<(traj: JumpTrajectory) => void>(() => {});

  const [facing, setFacing] = useState<'left' | 'right'>(isRtl ? 'left' : 'right');
  const [pointAngleDeg, setPointAngleDeg] = useState(0);
  const [anchorModeLabel, setAnchorModeLabel] = useState<string>('logo-dock');

  const isRtlRef = useRef(isRtl);
  useEffect(() => {
    isRtlRef.current = isRtl;
  }, [isRtl]);

  const onSetChatOpenRef = useRef(onSetChatOpen);
  useEffect(() => {
    onSetChatOpenRef.current = onSetChatOpen;
  }, [onSetChatOpen]);

  const prevViewRef = useRef<MainView | null>(null);
  const enteredSignatureRef = useRef<string | null>(null);
  const wasAutonomouslyBlockedRef = useRef(false);
  const lastAppliedTransformRef = useRef<string>('');
  const lastScrollYRef = useRef(0);
  const idleTimerRef = useRef<number | null>(null);
  const scrollIdleTimerRef = useRef<number | null>(null);

  const activeGuidanceSteps = guidanceFlowId ? GUIDANCE_FLOWS[guidanceFlowId] : [];
  const currentGuidanceStep =
    guidanceFlowId && activeGuidanceSteps[guidanceStepIndex]
      ? activeGuidanceSteps[guidanceStepIndex]
      : null;

  const canAutonomouslyExplore =
    config.enableIdleBehavior &&
    !config.minimized &&
    !config.hidden &&
    !reducedMotion &&
    !chatOpen &&
    !guidanceFlowId &&
    !hasExternalModalOpen;

  const canExploreRef = useRef(canAutonomouslyExplore);
  useEffect(() => {
    canExploreRef.current = canAutonomouslyExplore;
  }, [canAutonomouslyExplore]);

  const heroInteractiveRef = useRef(heroInteractiveActive);
  useEffect(() => {
    heroInteractiveRef.current = heroInteractiveActive;
  }, [heroInteractiveActive]);

  const clearCardReactionTimers = useCallback(() => {
    cardReactionTimersRef.current.forEach((id) => window.clearTimeout(id));
    cardReactionTimersRef.current = [];
  }, []);

  const clearJumpSchedulers = useCallback(() => {
    if (nextJumpTimerRef.current !== null) {
      window.clearTimeout(nextJumpTimerRef.current);
      nextJumpTimerRef.current = null;
    }
    if (entranceDelayTimerRef.current !== null) {
      window.clearTimeout(entranceDelayTimerRef.current);
      entranceDelayTimerRef.current = null;
    }
    if (scrollDiscoverTimerRef.current !== null) {
      window.clearTimeout(scrollDiscoverTimerRef.current);
      scrollDiscoverTimerRef.current = null;
    }
    clearCardReactionTimers();
  }, [clearCardReactionTimers]);

  const collectVisibleCardCandidates = useCallback((): ProductCardCandidate[] => {
    if (typeof document === 'undefined') return [];
    const nodes = Array.from(document.querySelectorAll('[data-assistant-card]'));
    const out: ProductCardCandidate[] = [];
    for (const el of nodes) {
      const id = el.getAttribute('data-assistant-card');
      if (!id) continue;
      // Never pick a card the user is actively hovering
      if (el.matches(':hover')) continue;
      const rect = toViewportRect(el);
      if (!rect) continue;
      out.push({
        id,
        rect,
        department: el.getAttribute('data-assistant-department') || undefined,
      });
    }
    return out;
  }, []);

  const cancelActiveJumpAndPerch = useCallback(() => {
    clearJumpSchedulers();
    jumpTrajectoryRef.current = null;
    lastJumpPhaseRef.current = 'none';
    landedCardIdRef.current = null;
    landedPlacementRef.current = null;
    landedZoneRef.current = null;
    setJumpPhase('none');
    setLandedCardId(null);
    setLandedCardPlacement(null);
    setCardReaction('none');
    setIsHiddenDelay(false);
    if (motionInnerRef.current) {
      motionInnerRef.current.style.transform = '';
    }
  }, [clearJumpSchedulers]);

  const launchJumpToTarget = useCallback(
    (params: {
      kind: JumpTrajectory['kind'];
      targetCardId: string | null;
      startX: number;
      startY: number;
      startScale: number;
      endX: number;
      endY: number;
      endScale: number;
      slotBias?: CardLandingPlacement['slotBias'];
    }) => {
      jumpCounterRef.current += 1;
      const traj = createJumpTrajectory({
        id: `jump-${jumpCounterRef.current}`,
        ...params,
        startedAt: performance.now(),
      });
      jumpTrajectoryRef.current = traj;
      lastJumpPhaseRef.current = 'anticipation';
      setJumpPhase('anticipation');
      setFacing(traj.facing);
      setAnchorModeLabel('jump-arc');
      setCardReaction('none');
      landedCardIdRef.current = null;
      setLandedCardId(null);
      setLandedCardPlacement(null);
      landedPlacementRef.current = null;
    },
    []
  );

  const scheduleNextCardJumpRef = useRef<(delayOverrideMs?: number) => void>(() => {});

  const scheduleNextCardJump = useCallback(
    (delayOverrideMs?: number) => {
      if (nextJumpTimerRef.current !== null) {
        window.clearTimeout(nextJumpTimerRef.current);
        nextJumpTimerRef.current = null;
      }

      if (!canExploreRef.current) return;

      const jitterDelay =
        delayOverrideMs ?? 2750 + ((jumpCounterRef.current * 610) % 1650);

      nextJumpTimerRef.current = window.setTimeout(() => {
        nextJumpTimerRef.current = null;
        if (
          !canExploreRef.current ||
          heroInteractiveRef.current ||
          jumpTrajectoryRef.current ||
          isScrollingRef.current ||
          userTypingRef.current ||
          performance.now() < cardInteractUntilRef.current
        ) {
          if (canExploreRef.current) {
            scheduleNextCardJumpRef.current(heroInteractiveRef.current ? 900 : 1400);
          }
          return;
        }

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const cur = currentPoseRef.current;
        const curW = COMPANION_BASE_SIZE * cur.scale;
        const candidates = collectVisibleCardCandidates();

        // Cycle horizontal zone diversity gracefully across left, center, and right
        const zoneOrder: GridZone[] = ['left', 'right', 'center'];
        const preferredZone = zoneOrder[jumpCounterRef.current % zoneOrder.length];

        const nextTarget = selectNextCardTarget({
          candidates,
          viewportWidth: vw,
          viewportHeight: vh,
          isRtl,
          companionBaseSize: COMPANION_BASE_SIZE,
          currentCardId: landedCardIdRef.current,
          recentCardIds: recentCardIdsRef.current,
          currentCenterX: cur.x + curW / 2,
          currentCenterY: cur.y,
          currentZone: landedZoneRef.current,
          isEntrance: landedCardIdRef.current === null,
          preferredZone,
        });

        if (!nextTarget) {
          return;
        }

        launchJumpToTarget({
          kind: 'card-to-card',
          targetCardId: nextTarget.candidate.id,
          startX: cur.x,
          startY: cur.y,
          startScale: cur.scale,
          endX: nextTarget.landing.x,
          endY: nextTarget.landing.y,
          endScale: nextTarget.landing.scale,
          slotBias: nextTarget.landing.slotBias,
        });
      }, jitterDelay);
    },
    [collectVisibleCardCandidates, isRtl, launchJumpToTarget]
  );

  useEffect(() => {
    scheduleNextCardJumpRef.current = scheduleNextCardJump;
  }, [scheduleNextCardJump]);

  // Called once when a jump trajectory completes its landing phase
  useEffect(() => {
    onJumpLandedRef.current = (traj: JumpTrajectory) => {
      jumpTrajectoryRef.current = null;
      lastJumpPhaseRef.current = 'none';
      setJumpPhase('none');
      setTransitionPhase('none');

      if (motionInnerRef.current) {
        motionInnerRef.current.style.transform = '';
      }

      if (!traj.targetCardId || !canExploreRef.current) {
        return;
      }

      const cardEl = document.querySelector(`[data-assistant-card="${traj.targetCardId}"]`);
      const liveRect = toViewportRect(cardEl);
      const vw = window.innerWidth;

      const finalPlacement = liveRect
        ? computeCardLandingPosition({
            cardRect: liveRect,
            viewportWidth: vw,
            isRtl,
            companionBaseSize: COMPANION_BASE_SIZE,
            slotBias: traj.slotBias ?? 'center',
          })
        : {
            x: traj.endX,
            y: traj.endY,
            scale: traj.endScale,
            facing: traj.facing,
            offsetXFromCard: 0,
            offsetYFromCard: 0,
            slotBias: traj.slotBias ?? 'center',
          };

      landedCardIdRef.current = traj.targetCardId;
      landedPlacementRef.current = finalPlacement;
      landedZoneRef.current = liveRect ? classifyCardZone(liveRect, vw) : null;
      recentCardIdsRef.current = [...recentCardIdsRef.current.slice(-3), traj.targetCardId];

      currentPoseRef.current = {
        x: finalPlacement.x,
        y: finalPlacement.y,
        scale: finalPlacement.scale,
        initialized: true,
      };
      targetPoseRef.current = {
        x: finalPlacement.x,
        y: finalPlacement.y,
        scale: finalPlacement.scale,
        facing: finalPlacement.facing,
        anchorMode: 'card-perch',
      };

      setLandedCardId(traj.targetCardId);
      setLandedCardPlacement(finalPlacement);
      setFacing(finalPlacement.facing);
      setAnchorModeLabel('card-perch');

      // Gentle post-landing reaction sequence: look down at product -> warm smile -> glance at user -> relaxed sit
      clearCardReactionTimers();
      setCardReaction('admire');
      const t1 = window.setTimeout(() => {
        if (landedCardIdRef.current === traj.targetCardId) setCardReaction('approve');
      }, 1050);
      const t2 = window.setTimeout(() => {
        if (landedCardIdRef.current === traj.targetCardId) setCardReaction('lookAtUser');
      }, 1950);
      const t3 = window.setTimeout(() => {
        if (landedCardIdRef.current === traj.targetCardId) setCardReaction('none');
      }, 2700);
      cardReactionTimersRef.current = [t1, t2, t3];

      scheduleNextCardJump();
    };
  }, [clearCardReactionTimers, isRtl, scheduleNextCardJump]);

  // Priority state machine evaluation
  const resolvedState = useMemo(() => {
    const chatStatus = chatLoading
      ? 'sending'
      : isSpeaking
      ? 'speaking'
      : isTyping
      ? 'typing'
      : 'idle';

    return resolveAssistantState({
      guidanceActive: Boolean(guidanceFlowId && currentGuidanceStep),
      chatOpen,
      chatStatus,
      isViewTransitioning: transitionPhase !== 'none',
      isHiddenDelay,
      isPaused: isPaused || hasExternalModalOpen,
      jumpPhase,
      landedCardId,
      cardReaction,
      directInteraction,
      isScrolling,
      isIdleExploring,
      isIdleResting,
      hasCursorTracking: config.enableMouseTracking && !reducedMotion,
    });
  }, [
    guidanceFlowId,
    currentGuidanceStep,
    chatOpen,
    chatLoading,
    isSpeaking,
    isTyping,
    transitionPhase,
    isHiddenDelay,
    isPaused,
    hasExternalModalOpen,
    jumpPhase,
    landedCardId,
    cardReaction,
    directInteraction,
    isScrolling,
    isIdleExploring,
    isIdleResting,
    config.enableMouseTracking,
    reducedMotion,
  ]);

  // Sync high-level state into mutable 3D rig state ref without triggering WebGL rebuilds
  useEffect(() => {
    const s = rigAnimRef.current;
    s.expression = resolvedState.expression;
    s.posture = resolvedState.posture;
    s.facing = facing;
    s.pointAngleDeg = pointAngleDeg;
    s.jumpPhase = jumpPhase;
    s.reducedMotion = reducedMotion;
  }, [resolvedState.expression, resolvedState.posture, facing, pointAngleDeg, jumpPhase, reducedMotion]);

  // Measure target rect & compute desired pose whenever layout signals change
  const recomputeTargetPose = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (jumpTrajectoryRef.current || spiralTrajectoryRef.current) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sy = window.scrollY;

    const logoEl = document.querySelector('[data-assistant-anchor="logo"]');
    const logoRect = toViewportRect(logoEl);

    let activeTargetRect: ViewportRect | null = null;
    if (resolvedState.mode === 'guidance' && currentGuidanceStep) {
      const targetEl = document.querySelector(currentGuidanceStep.targetSelector);
      activeTargetRect = toViewportRect(targetEl);
      setGuidanceTargetRect(activeTargetRect);
    } else {
      setGuidanceTargetRect(null);
    }

    const nextPose = computeCompanionTarget({
      mode: resolvedState.mode,
      minimized: config.minimized,
      viewportWidth: vw,
      viewportHeight: vh,
      isRtl,
      scrollY: sy,
      scrollDirection,
      companionBaseSize: COMPANION_BASE_SIZE,
      logoAnchorRect: logoRect,
      guidanceTargetRect: activeTargetRect,
      idlePeekRect,
      landedCardPlacement,
      transitionPhase: transitionPhase === 'entering' ? 'entering' : 'settling',
    });

    targetPoseRef.current = nextPose;
    setFacing(nextPose.facing);
    setPointAngleDeg(nextPose.pointAngleDeg ?? 0);
    setAnchorModeLabel(nextPose.anchorMode);

    if (!currentPoseRef.current.initialized) {
      currentPoseRef.current = {
        x: nextPose.x,
        y: nextPose.y,
        scale: nextPose.scale,
        initialized: true,
      };
      if (wrapperRef.current) {
        wrapperRef.current.style.transform = `translate3d(${nextPose.x}px, ${nextPose.y}px, 0) scale(${nextPose.scale})`;
      }
    }
  }, [
    resolvedState.mode,
    currentGuidanceStep,
    config.minimized,
    isRtl,
    scrollDirection,
    idlePeekRect,
    landedCardPlacement,
    transitionPhase,
  ]);

  useEffect(() => {
    queueMicrotask(() => {
      recomputeTargetPose();
    });
  }, [recomputeTargetPose, activeView, language, scrollYState, hasExternalModalOpen]);

  // Recalculate on resize & keep landed card synchronized
  useEffect(() => {
    const onResize = () => {
      if (landedCardIdRef.current) {
        const cardEl = document.querySelector(`[data-assistant-card="${landedCardIdRef.current}"]`);
        const rect = toViewportRect(cardEl);
        if (rect && rect.top >= 110 && rect.top <= window.innerHeight - 125) {
          const updated = computeCardLandingPosition({
            cardRect: rect,
            viewportWidth: window.innerWidth,
            isRtl,
            companionBaseSize: COMPANION_BASE_SIZE,
            slotBias: landedPlacementRef.current?.slotBias ?? 'center',
          });
          landedPlacementRef.current = updated;
          setLandedCardPlacement(updated);
          targetPoseRef.current = {
            x: updated.x,
            y: updated.y,
            scale: updated.scale,
            facing: updated.facing,
            anchorMode: 'card-perch',
          };
          return;
        }
        cancelActiveJumpAndPerch();
      }
      recomputeTargetPose();
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [recomputeTargetPose, isRtl, cancelActiveJumpAndPerch]);

  // Pause autonomous jumps immediately when chat, guidance, modal, reduced-motion, or idle toggle disables it,
  // and gently resume card exploration once the modal/chat/guidance closes on the same view.
  useEffect(() => {
    if (!canAutonomouslyExplore) {
      wasAutonomouslyBlockedRef.current = true;
      queueMicrotask(() => {
        cancelActiveJumpAndPerch();
      });
    } else if (wasAutonomouslyBlockedRef.current) {
      wasAutonomouslyBlockedRef.current = false;
      if (enteredSignatureRef.current === `${activeView}:${isRtl ? 'rtl' : 'ltr'}`) {
        scheduleNextCardJump(950);
      }
    }
  }, [canAutonomouslyExplore, cancelActiveJumpAndPerch, activeView, isRtl, scheduleNextCardJump]);

  // Track user typing or clicking inside product cards to pause / avoid obstructing actions
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        userTypingRef.current = true;
        setIsPaused(true);
      }
    };
    const onFocusOut = () => {
      const active = document.activeElement as HTMLElement | null;
      if (!active || !['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName)) {
        userTypingRef.current = false;
        setIsPaused(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const cardEl = target?.closest?.('[data-assistant-card]');
      if (cardEl) {
        const cid = cardEl.getAttribute('data-assistant-card');
        cardInteractUntilRef.current = performance.now() + 2600;
        if (cid && (cid === landedCardIdRef.current || cid === jumpTrajectoryRef.current?.targetCardId)) {
          cancelActiveJumpAndPerch();
        }
      }
    };

    window.addEventListener('focusin', onFocusIn, { passive: true });
    window.addEventListener('focusout', onFocusOut, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [cancelActiveJumpAndPerch]);

  // Smooth scroll detection & card-perch pinning
  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      const delta = sy - lastScrollYRef.current;
      if (Math.abs(delta) > 8) {
        setScrollDirection(delta > 0 ? 'down' : 'up');
        lastScrollYRef.current = sy;
        isScrollingRef.current = true;
        setIsScrolling(true);
        setIsIdleExploring(false);
        setIsIdleResting(false);
        setIdlePeekRect(null);
      }
      setScrollYState(sy);

      // Keep landed companion aligned smoothly to its card while scrolling
      if (landedCardIdRef.current && !jumpTrajectoryRef.current) {
        const cardEl = document.querySelector(`[data-assistant-card="${landedCardIdRef.current}"]`);
        const rect = toViewportRect(cardEl);
        const vh = window.innerHeight;
        if (rect && rect.top >= 110 && rect.top <= vh - 125) {
          const updated = computeCardLandingPosition({
            cardRect: rect,
            viewportWidth: window.innerWidth,
            isRtl,
            companionBaseSize: COMPANION_BASE_SIZE,
            slotBias: landedPlacementRef.current?.slotBias ?? 'center',
          });
          landedPlacementRef.current = updated;
          currentPoseRef.current.x = updated.x;
          currentPoseRef.current.y = updated.y;
          currentPoseRef.current.scale = updated.scale;
          targetPoseRef.current = {
            x: updated.x,
            y: updated.y,
            scale: updated.scale,
            facing: updated.facing,
            anchorMode: 'card-perch',
          };
          setLandedCardPlacement(updated);
        } else {
          // Card scrolled out of safe viewport: gracefully detach & find a visible card once scroll settles
          landedCardIdRef.current = null;
          landedPlacementRef.current = null;
          landedZoneRef.current = null;
          clearCardReactionTimers();
          setLandedCardId(null);
          setLandedCardPlacement(null);
          setCardReaction('none');
        }
      }

      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
      if (scrollDiscoverTimerRef.current !== null) {
        window.clearTimeout(scrollDiscoverTimerRef.current);
      }

      scrollIdleTimerRef.current = window.setTimeout(() => {
        isScrollingRef.current = false;
        setIsScrolling(false);

        if (
          canExploreRef.current &&
          !landedCardIdRef.current &&
          !jumpTrajectoryRef.current
        ) {
          scrollDiscoverTimerRef.current = window.setTimeout(() => {
            if (
              canExploreRef.current &&
              !heroInteractiveRef.current &&
              !landedCardIdRef.current &&
              !jumpTrajectoryRef.current &&
              !isScrollingRef.current
            ) {
              scheduleNextCardJump(240);
            }
          }, 520);
        }
      }, 280);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollIdleTimerRef.current !== null) {
        window.clearTimeout(scrollIdleTimerRef.current);
      }
      if (scrollDiscoverTimerRef.current !== null) {
        window.clearTimeout(scrollDiscoverTimerRef.current);
      }
    };
  }, [isRtl, clearCardReactionTimers, scheduleNextCardJump]);

  // Delayed Corner Entrance on Initial Page Load AND Route Transitions (700–1200ms)
  useEffect(() => {
    const signature = `${activeView}:${isRtl ? 'rtl' : 'ltr'}`;
    const isRouteSwitch = prevViewRef.current !== null && prevViewRef.current !== activeView;
    const isFreshSignature = enteredSignatureRef.current !== signature;
    prevViewRef.current = activeView;

    if (chatOpen || guidanceFlowId || config.minimized || config.hidden || hasExternalModalOpen) {
      return;
    }

    if (reducedMotion || !config.enableIdleBehavior) {
      enteredSignatureRef.current = signature;
      queueMicrotask(() => {
        cancelActiveJumpAndPerch();
        setTransitionPhase('none');
      });
      return;
    }

    if (!isFreshSignature) {
      return;
    }

    // Clear any previously pending jump timers BEFORE registering the new entrance timer
    clearJumpSchedulers();
    jumpTrajectoryRef.current = null;
    lastJumpPhaseRef.current = 'none';
    landedCardIdRef.current = null;
    landedPlacementRef.current = null;
    landedZoneRef.current = null;
    enteredSignatureRef.current = signature;

    let whisperTimer: number | undefined;

    const vwInit = window.innerWidth;
    const vhInit = window.innerHeight;
    const startCorner = computeCornerEntranceStart({
      viewportWidth: vwInit,
      viewportHeight: vhInit,
      isRtl,
      companionBaseSize: COMPANION_BASE_SIZE,
    });

    currentPoseRef.current = {
      x: startCorner.x,
      y: startCorner.y,
      scale: startCorner.scale,
      initialized: true,
    };
    targetPoseRef.current = {
      x: startCorner.x,
      y: startCorner.y,
      scale: startCorner.scale,
      facing: startCorner.facing,
      anchorMode: 'corner-hidden',
    };
    if (wrapperRef.current) {
      const tf = `translate3d(${startCorner.x}px, ${startCorner.y}px, 0) scale(${startCorner.scale})`;
      wrapperRef.current.style.transform = tf;
      lastAppliedTransformRef.current = tf;
    }
    if (motionInnerRef.current) {
      motionInnerRef.current.style.transform = '';
    }

    queueMicrotask(() => {
      setJumpPhase('none');
      setLandedCardId(null);
      setLandedCardPlacement(null);
      setCardReaction('none');
      setIsIdleExploring(false);
      setIdlePeekRect(null);
      setIsHiddenDelay(true);
      setTransitionPhase('entering');
      setAnchorModeLabel('corner-hidden');
      setFacing(startCorner.facing);
    });

    // Intentional 840-920ms delay (within 700-1200ms) after page renders before corner jump entrance
    const entranceDelayMs = isRouteSwitch ? 920 : 840;
    entranceDelayTimerRef.current = window.setTimeout(() => {
      entranceDelayTimerRef.current = null;
      if (!canExploreRef.current || heroInteractiveRef.current) {
        setIsHiddenDelay(false);
        setTransitionPhase('none');
        if (canExploreRef.current && heroInteractiveRef.current) {
          scheduleNextCardJumpRef.current(900);
        }
        return;
      }

      setIsHiddenDelay(false);
      setTransitionPhase('settling');

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const corner = computeCornerEntranceStart({
        viewportWidth: vw,
        viewportHeight: vh,
        isRtl,
        companionBaseSize: COMPANION_BASE_SIZE,
      });

      const candidates = collectVisibleCardCandidates();
      const firstCard = selectNextCardTarget({
        candidates,
        viewportWidth: vw,
        viewportHeight: vh,
        isRtl,
        companionBaseSize: COMPANION_BASE_SIZE,
        currentCardId: null,
        recentCardIds: recentCardIdsRef.current,
        currentCenterX: corner.x,
        currentCenterY: corner.y,
        isEntrance: true,
      });

      if (firstCard) {
        launchJumpToTarget({
          kind: 'corner-entrance',
          targetCardId: firstCard.candidate.id,
          startX: corner.x,
          startY: corner.y,
          startScale: corner.scale,
          endX: firstCard.landing.x,
          endY: firstCard.landing.y,
          endScale: firstCard.landing.scale,
          slotBias: firstCard.landing.slotBias,
        });
      } else {
        // Non-grid pages or scrolled-top hero: still perform curved corner entrance jump onto safe perch
        const logoEl = document.querySelector('[data-assistant-anchor="logo"]');
        const logoRect = toViewportRect(logoEl);
        const perchPose = computeCompanionTarget({
          mode: 'tracking',
          minimized: false,
          viewportWidth: vw,
          viewportHeight: vh,
          isRtl,
          scrollY: window.scrollY,
          scrollDirection: 'none',
          companionBaseSize: COMPANION_BASE_SIZE,
          logoAnchorRect: logoRect,
        });
        launchJumpToTarget({
          kind: 'corner-entrance',
          targetCardId: null,
          startX: corner.x,
          startY: corner.y,
          startScale: corner.scale,
          endX: perchPose.x,
          endY: perchPose.y,
          endScale: perchPose.scale,
        });
      }

      if (isRouteSwitch) {
        setWhisperText(getContextualWhisper(activeView, language, config.name));
        whisperTimer = window.setTimeout(() => {
          setWhisperText(null);
        }, 3200);
      }
    }, entranceDelayMs);

    return () => {
      if (entranceDelayTimerRef.current !== null) {
        window.clearTimeout(entranceDelayTimerRef.current);
        entranceDelayTimerRef.current = null;
        if (enteredSignatureRef.current === signature) {
          enteredSignatureRef.current = null;
        }
      }
      if (whisperTimer !== undefined) window.clearTimeout(whisperTimer);
    };
  }, [
    activeView,
    chatOpen,
    guidanceFlowId,
    config.minimized,
    config.hidden,
    config.enableIdleBehavior,
    config.name,
    language,
    isRtl,
    reducedMotion,
    hasExternalModalOpen,
    clearJumpSchedulers,
    cancelActiveJumpAndPerch,
    collectVisibleCardCandidates,
    launchJumpToTarget,
  ]);

  // Controlled Fallback Idle Peek Timer (only used if no cards are landed/available)
  useEffect(() => {
    const resetIdleTimer = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      setIsIdleExploring(false);
      setIsIdleResting(false);
      setIdlePeekRect(null);

      if (
        !config.enableIdleBehavior ||
        config.minimized ||
        chatOpen ||
        guidanceFlowId ||
        hasExternalModalOpen ||
        heroInteractiveActive ||
        reducedMotion
      ) {
        return;
      }

      idleTimerRef.current = window.setTimeout(() => {
        if (heroInteractiveRef.current || landedCardIdRef.current || jumpTrajectoryRef.current) return;
        const vh = window.innerHeight;
        const candidates = Array.from(
          document.querySelectorAll('[data-assistant-peek-target]')
        );
        const visible = candidates.find((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 120 && r.top > 96 && r.bottom < vh - 96;
        });

        if (visible) {
          scheduleNextCardJump(180);
        } else {
          setIsIdleExploring(true);
          setIsIdleResting(true);
        }
      }, 6500);
    };

    resetIdleTimer();
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));

    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, [
    config.enableIdleBehavior,
    config.minimized,
    chatOpen,
    guidanceFlowId,
    hasExternalModalOpen,
    heroInteractiveActive,
    reducedMotion,
    activeView,
    scheduleNextCardJump,
  ]);

  // Mouse & Touch Tracking Input Listener
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      cursorRef.current = {
        x: e.clientX,
        y: e.clientY,
        active: true,
      };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Unified 60fps Animation Loop (Spiral Activation + Jump Physics Curve + Position Lerp + Layered 3D/2D Tracking)
  useEffect(() => {
    let rafId = 0;

    const tick = (nowMs: number) => {
      const spiralTraj = spiralTrajectoryRef.current;
      const traj = jumpTrajectoryRef.current;
      const cur = currentPoseRef.current;
      const rigAnim = rigAnimRef.current;
      const isWebGL = rendererKindRef.current === 'three-webgl';

      if (spiralTraj) {
        const sample = sampleSpiralTrajectory(spiralTraj, nowMs);
        cur.x = sample.x;
        cur.y = sample.y;
        cur.scale = sample.scale;
        cur.initialized = true;

        if (wrapperRef.current) {
          const tf = `translate3d(${sample.x.toFixed(1)}px, ${sample.y.toFixed(1)}px, 0) scale(${sample.scale.toFixed(3)})`;
          if (tf !== lastAppliedTransformRef.current) {
            wrapperRef.current.style.transform = tf;
            lastAppliedTransformRef.current = tf;
          }
        }
        if (motionInnerRef.current && motionInnerRef.current.style.transform !== '') {
          motionInnerRef.current.style.transform = '';
        }

        rigAnim.spiralActive = true;
        rigAnim.spiralYawRad = sample.yawRad;
        rigAnim.spiralBankZRad = sample.bankZRad;
        rigAnim.spiralElevationY = sample.elevationY;
        rigAnim.spiralAuraOpacity = sample.auraOpacity;
        rigAnim.spiralSwirlProgress = sample.swirlProgress;
        rigAnim.posture = 'standing';
        rigAnim.expression = sample.phase === 'settling' ? 'happy' : 'excited';
        rigAnim.jumpStretchY = 1;
        rigAnim.jumpStretchXZ = 1;
        rigAnim.jumpTiltRad = 0;

        if (sample.phase !== lastSpiralPhaseRef.current) {
          lastSpiralPhaseRef.current = sample.phase;
          setActivationPhase(sample.phase);
        }

        if (sample.shouldOpenPanel && !spiralPanelOpenedRef.current) {
          spiralPanelOpenedRef.current = true;
          onSetChatOpenRef.current(true);
        }

        if (sample.done) {
          spiralTrajectoryRef.current = null;
          lastSpiralPhaseRef.current = 'idle';
          setActivationPhase('idle');
          rigAnim.spiralActive = false;
          rigAnim.spiralYawRad = 0;
          rigAnim.spiralBankZRad = 0;
          rigAnim.spiralElevationY = 0;
          rigAnim.spiralAuraOpacity = 0;
          rigAnim.spiralSwirlProgress = 0;
          const settledFacing = isRtlRef.current ? 'left' : 'right';
          targetPoseRef.current = {
            x: sample.x,
            y: sample.y,
            scale: sample.scale,
            facing: settledFacing,
            anchorMode: 'chat-center',
          };
          setAnchorModeLabel('chat-center');
          setFacing(settledFacing);
        }
      } else if (traj) {
        const sample = sampleJumpTrajectory(traj, nowMs);
        cur.x = sample.x;
        cur.y = sample.y;
        cur.scale = sample.scale;
        cur.initialized = true;

        if (wrapperRef.current) {
          const tf = `translate3d(${sample.x.toFixed(1)}px, ${sample.y.toFixed(1)}px, 0) scale(${sample.scale.toFixed(3)})`;
          if (tf !== lastAppliedTransformRef.current) {
            wrapperRef.current.style.transform = tf;
            lastAppliedTransformRef.current = tf;
          }
        }

        rigAnim.spiralActive = false;
        rigAnim.spiralAuraOpacity = 0;
        rigAnim.jumpStretchY = sample.scaleY;
        rigAnim.jumpStretchXZ = sample.scaleX;
        rigAnim.jumpTiltRad = (-sample.rotateDeg * Math.PI) / 180;

        if (motionInnerRef.current) {
          if (isWebGL) {
            if (motionInnerRef.current.style.transform !== '') {
              motionInnerRef.current.style.transform = '';
            }
          } else {
            motionInnerRef.current.style.transform = `scale(${sample.scaleX.toFixed(3)}, ${sample.scaleY.toFixed(3)}) rotate(${sample.rotateDeg.toFixed(2)}deg)`;
          }
        }

        if (sample.phase !== lastJumpPhaseRef.current) {
          lastJumpPhaseRef.current = sample.phase;
          setJumpPhase(sample.phase);
        }

        if (sample.done) {
          onJumpLandedRef.current(traj);
        }
      } else {
        const target = targetPoseRef.current;
        const posLerp = reducedMotion ? 1 : target.anchorMode === 'card-perch' ? 0.28 : 0.16;

        if (
          Math.abs(target.x - cur.x) < 0.25 &&
          Math.abs(target.y - cur.y) < 0.25 &&
          Math.abs(target.scale - cur.scale) < 0.002
        ) {
          cur.x = target.x;
          cur.y = target.y;
          cur.scale = target.scale;
        } else {
          cur.x += (target.x - cur.x) * posLerp;
          cur.y += (target.y - cur.y) * posLerp;
          cur.scale += (target.scale - cur.scale) * posLerp;
        }

        if (wrapperRef.current) {
          const tf = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0) scale(${cur.scale.toFixed(3)})`;
          if (tf !== lastAppliedTransformRef.current) {
            wrapperRef.current.style.transform = tf;
            lastAppliedTransformRef.current = tf;
          }
        }
        if (motionInnerRef.current && motionInnerRef.current.style.transform !== '') {
          motionInnerRef.current.style.transform = '';
        }

        rigAnim.spiralActive = false;
        rigAnim.spiralAuraOpacity = 0;
        rigAnim.jumpStretchY = 1;
        rigAnim.jumpStretchXZ = 1;
        rigAnim.jumpTiltRad = 0;
      }

      // Layered Cursor / Product Gaze Tracking (eyes -> head -> torso)
      const compSize = COMPANION_BASE_SIZE * cur.scale;
      let gazeX = cursorRef.current.active ? cursorRef.current.x : cur.x + compSize / 2;
      let gazeY = cursorRef.current.active ? cursorRef.current.y : cur.y + compSize / 2;
      let trackingEnabled =
        !spiralTraj &&
        config.enableMouseTracking &&
        cursorRef.current.active &&
        !config.minimized &&
        !heroInteractiveRef.current;

      if (!spiralTraj && landedCardIdRef.current && cardReaction === 'admire') {
        // Look softly downward toward the garment on the card she is sitting on
        gazeX = cur.x + compSize * 0.5;
        gazeY = cur.y + compSize * 2.2;
        trackingEnabled = !reducedMotion;
      }

      const desiredTrack = computeEyeAndHeadTracking({
        cursorX: gazeX,
        cursorY: gazeY,
        companionCenterX: cur.x + compSize / 2,
        companionCenterY: cur.y + compSize * 0.4,
        enabled: trackingEnabled,
        reducedMotion,
      });

      const ct = currentTrackRef.current;
      const tLerp = reducedMotion ? 1 : 0.18;
      ct.pupilX += (desiredTrack.pupilX - ct.pupilX) * tLerp;
      ct.pupilY += (desiredTrack.pupilY - ct.pupilY) * tLerp;
      ct.headRotateDeg += (desiredTrack.headRotateDeg - ct.headRotateDeg) * tLerp;
      ct.headShiftX += (desiredTrack.headShiftX - ct.headShiftX) * tLerp;
      ct.headShiftY += (desiredTrack.headShiftY - ct.headShiftY) * tLerp;
      ct.bodyShiftX += (desiredTrack.bodyShiftX - ct.bodyShiftX) * tLerp;
      ct.bodyShiftY += (desiredTrack.bodyShiftY - ct.bodyShiftY) * tLerp;

      // Feed 3D Rig gaze & subtle posture drift cleanly without triggering React re-renders
      rigAnim.gazeX = ct.pupilX / 3.1;
      rigAnim.gazeY = ct.pupilY / 2.4;
      rigAnim.headRollOffset = (-ct.headRotateDeg * Math.PI) / 180;
      rigAnim.torsoSwayX = ct.bodyShiftX * 0.04;

      const mirrorMul = (jumpTrajectoryRef.current?.facing ?? targetPoseRef.current.facing) === 'left' ? -1 : 1;
      if (eyesRef.current) {
        eyesRef.current.style.transform = `translate(${(ct.pupilX * mirrorMul).toFixed(2)}px, ${ct.pupilY.toFixed(2)}px)`;
      }
      if (headRef.current) {
        headRef.current.style.transformOrigin = '60px 68px';
        headRef.current.style.transform = `translate(${(ct.headShiftX * mirrorMul).toFixed(2)}px, ${ct.headShiftY.toFixed(2)}px) rotate(${(ct.headRotateDeg * mirrorMul).toFixed(2)}deg)`;
      }
      if (torsoRef.current) {
        torsoRef.current.style.transform = `translate(${(ct.bodyShiftX * mirrorMul).toFixed(2)}px, ${ct.bodyShiftY.toFixed(2)}px)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [config.enableMouseTracking, config.minimized, reducedMotion, cardReaction]);

  // Guidance Step Progression & Real User Action Listeners
  const advanceGuidance = useCallback(() => {
    if (!guidanceFlowId) return;
    const steps = GUIDANCE_FLOWS[guidanceFlowId];
    if (guidanceStepIndex + 1 < steps.length) {
      setGuidanceStepIndex((idx) => idx + 1);
      setDirectInteraction('wave');
      window.setTimeout(() => setDirectInteraction('none'), 500);
    } else {
      setGuidanceFlowId(null);
      setGuidanceStepIndex(0);
      setWhisperText(t.assistant.guideComplete);
      setDirectInteraction('wave');
      window.setTimeout(() => {
        setDirectInteraction('none');
        setWhisperText(null);
      }, 2800);
    }
  }, [guidanceFlowId, guidanceStepIndex, t.assistant.guideComplete]);

  const actionTimerRef = useRef<number | null>(null);

  // Advance cleanly when user navigates to the view required by the next step
  useEffect(() => {
    if (!guidanceFlowId) return;
    const steps = GUIDANCE_FLOWS[guidanceFlowId];
    const nextStep = steps[guidanceStepIndex + 1];
    if (nextStep && nextStep.requiredView === activeView && currentGuidanceStep?.requiredView !== activeView) {
      if (actionTimerRef.current !== null) {
        window.clearTimeout(actionTimerRef.current);
        actionTimerRef.current = null;
      }
      queueMicrotask(() => {
        setGuidanceStepIndex((idx) => (idx === guidanceStepIndex ? idx + 1 : idx));
      });
    }
  }, [guidanceFlowId, guidanceStepIndex, activeView, currentGuidanceStep]);

  // Scroll target softly into view + listen for user click/input completion on highlighted target
  useEffect(() => {
    if (!guidanceFlowId || !currentGuidanceStep) return;

    let refreshTimer: number | undefined;
    let settleTimer: number | undefined;
    let pollTimer: number | undefined;
    let cancelled = false;
    let attachedEl: HTMLElement | null = null;
    let cleanupListeners: (() => void) | null = null;

    const attachToElement = (el: HTMLElement) => {
      if (cancelled) return;
      attachedEl = el;
      recomputeTargetPose();

      const r = el.getBoundingClientRect();
      if (r.top < 76 || r.bottom > window.innerHeight - 96) {
        el.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      }

      refreshTimer = window.setTimeout(() => {
        if (!cancelled) recomputeTargetPose();
      }, 260);
      settleTimer = window.setTimeout(() => {
        if (!cancelled) recomputeTargetPose();
      }, 520);

      const handleUserAction = () => {
        if (currentGuidanceStep.waitFor === 'input') {
          const inputEl = el as HTMLInputElement;
          if (typeof inputEl.value === 'string' && inputEl.value.trim().length < 2) {
            return;
          }
        }
        if (actionTimerRef.current !== null) {
          window.clearTimeout(actionTimerRef.current);
        }
        actionTimerRef.current = window.setTimeout(() => {
          actionTimerRef.current = null;
          advanceGuidance();
        }, 220);
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Enter' && currentGuidanceStep.waitFor === 'input') {
          handleUserAction();
        }
      };

      if (currentGuidanceStep.waitFor === 'input') {
        el.addEventListener('change', handleUserAction);
        el.addEventListener('keydown', handleKeyDown);
      } else {
        el.addEventListener('click', handleUserAction, { once: true });
      }

      cleanupListeners = () => {
        el.removeEventListener('change', handleUserAction);
        el.removeEventListener('keydown', handleKeyDown);
        el.removeEventListener('click', handleUserAction);
      };
    };

    let attempts = 0;
    const tryFindTarget = () => {
      if (cancelled) return;
      const el = document.querySelector(currentGuidanceStep.targetSelector) as HTMLElement | null;
      if (el && el.getBoundingClientRect().width > 0) {
        attachToElement(el);
        return;
      }
      attempts += 1;
      if (attempts <= 16) {
        pollTimer = window.setTimeout(tryFindTarget, 80);
      } else {
        recomputeTargetPose();
      }
    };

    pollTimer = window.setTimeout(tryFindTarget, 60);

    return () => {
      cancelled = true;
      if (pollTimer !== undefined) window.clearTimeout(pollTimer);
      if (refreshTimer !== undefined) window.clearTimeout(refreshTimer);
      if (settleTimer !== undefined) window.clearTimeout(settleTimer);
      if (cleanupListeners && attachedEl) {
        cleanupListeners();
      }
    };
  }, [
    guidanceFlowId,
    guidanceStepIndex,
    currentGuidanceStep,
    activeView,
    reducedMotion,
    recomputeTargetPose,
    advanceGuidance,
  ]);

  const startGuidanceFlow = useCallback(
    (flowId: GuidanceFlowId) => {
      onSetChatOpen(false);
      setWhisperText(null);
      if (config.minimized) {
        onChangeConfig({ ...config, minimized: false });
      }
      const steps = GUIDANCE_FLOWS[flowId];
      const startIndex =
        steps.length > 1 && steps[1].requiredView === activeView ? 1 : 0;
      setGuidanceFlowId(flowId);
      setGuidanceStepIndex(startIndex);
    },
    [onSetChatOpen, config, onChangeConfig, activeView]
  );

  const nextId = (prefix: string) => {
    msgCounterRef.current += 1;
    return `${prefix}-${msgCounterRef.current}`;
  };

  // Explicit post-purchase "Style This Piece" trigger from OrderConfirmationModal
  const lastConsumedSeedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!stylingSeed || lastConsumedSeedIdRef.current === stylingSeed.id) return;
    lastConsumedSeedIdRef.current = stylingSeed.id;

    if (config.minimized || config.hidden) {
      onChangeConfig({ ...config, minimized: false, hidden: false });
    }
    setWhisperText(null);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId('a'),
        sender: 'assistant',
        text: stylingSeed.introMessage,
        recommendations: stylingSeed.recommendations,
      },
    ]);
    onSetChatOpen(true);
    setIsSpeaking(true);
    const speakTimer = window.setTimeout(() => setIsSpeaking(false), 1600);
    onConsumeStylingSeed?.();
    return () => window.clearTimeout(speakTimer);
  }, [stylingSeed, config, onChangeConfig, onSetChatOpen, onConsumeStylingSeed]);

  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || chatLoading) return;

    const userMsg: CompanionChatMessage = {
      id: nextId('u'),
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsSpeaking(false);

    const matchedFlow = matchGuidanceIntent(trimmed);
    if (matchedFlow) {
      const local = generateLocalAssistantReply({
        query: trimmed,
        language,
        activeView,
        assistantName: config.name,
        flowId: matchedFlow,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('a'),
          sender: 'assistant',
          text: local.reply,
          guidanceFlowId: matchedFlow,
        },
      ]);
      setIsSpeaking(true);
      window.setTimeout(() => setIsSpeaking(false), 1200);
      window.setTimeout(() => {
        startGuidanceFlow(matchedFlow);
      }, 420);
      return;
    }

    setChatLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          assistantName: config.name,
          assistantOutfit: config.outfit,
          language,
          activeView,
          catalogSummary,
        }),
      });

      const data = await res.json();
      let replyText = '';
      if (res.ok && data.reply) {
        replyText = data.reply;
      } else {
        replyText = generateLocalAssistantReply({
          query: trimmed,
          language,
          activeView,
          assistantName: config.name,
          flowId: null,
        }).reply;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: nextId('a'),
          sender: 'assistant',
          text: replyText,
          guidanceFlowId: null,
        },
      ]);
    } catch {
      const local = generateLocalAssistantReply({
        query: trimmed,
        language,
        activeView,
        assistantName: config.name,
        flowId: null,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('a'),
          sender: 'assistant',
          text: local.reply,
          guidanceFlowId: null,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setChatLoading(false);
      setIsSpeaking(true);
      window.setTimeout(() => setIsSpeaking(false), 1800);
    }
  };

  const handleRendererReady = useCallback((kind: 'three-webgl' | 'svg-fallback') => {
    rendererKindRef.current = kind;
    setRendererKind(kind);
  }, []);

  const handleCompanionClick = () => {
    // Prevent overlapping duplicate animations while a spiral activation sequence is running
    if (spiralTrajectoryRef.current) return;

    setDirectInteraction('tap');
    window.setTimeout(() => setDirectInteraction('none'), 350);

    if (chatOpen) {
      setWhisperText(null);
      onSetChatOpen(false);
      return;
    }

    setWhisperText(null);
    if (guidanceFlowId) {
      setGuidanceFlowId(null);
      setGuidanceStepIndex(0);
    }
    cancelActiveJumpAndPerch();

    if (config.minimized) {
      onChangeConfig({ ...config, minimized: false });
    }

    const cur = currentPoseRef.current;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

    const spiral = createSpiralActivationTrajectory({
      id: `spiral-${Date.now()}`,
      startX: cur.x,
      startY: cur.y,
      startScale: cur.scale,
      viewportWidth: vw,
      viewportHeight: vh,
      isRtl,
      companionBaseSize: COMPANION_BASE_SIZE,
      reducedMotion,
      startedAt: performance.now(),
    });

    spiralPanelOpenedRef.current = false;
    lastSpiralPhaseRef.current = 'react';
    spiralTrajectoryRef.current = spiral;
    setActivationPhase('react');
    setAnchorModeLabel('spiral-activation');
  };

  if (config.hidden) {
    return null;
  }

  return (
    <>
      {/* SINGLE GLOBAL PERSISTENT AI COMPANION INSTANCE */}
      <div
        ref={wrapperRef}
        data-testid="global-ai-companion"
        data-assistant-state={resolvedState.mode}
        data-assistant-expression={
          activationPhase !== 'idle'
            ? activationPhase === 'settling'
              ? 'happy'
              : 'excited'
            : resolvedState.expression
        }
        data-assistant-posture={activationPhase !== 'idle' ? 'standing' : resolvedState.posture}
        data-assistant-motion-phase={jumpPhase}
        data-assistant-activation={activationPhase}
        data-assistant-renderer={rendererKind}
        data-assistant-card-id={landedCardId ?? ''}
        data-assistant-anchor-mode={anchorModeLabel}
        data-assistant-delayed={isHiddenDelay ? 'true' : 'false'}
        data-assistant-hero-paused={heroInteractiveActive ? 'true' : 'false'}
        data-assistant-view={activeView}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: COMPANION_BASE_SIZE,
          height: Math.round(COMPANION_BASE_SIZE * 1.22),
          transformOrigin: 'top left',
          willChange: 'transform, opacity',
        }}
        className={`transition-opacity duration-200 ${
          hasExternalModalOpen
            ? 'z-[44] opacity-20 pointer-events-none'
            : isHiddenDelay
            ? 'z-[52] opacity-0 pointer-events-none'
            : 'z-[52] opacity-100 pointer-events-auto'
        }`}
      >
        <div
          ref={motionInnerRef}
          style={{ transformOrigin: '50% 85%' }}
          className="w-full h-full"
        >
          <button
            type="button"
            onClick={handleCompanionClick}
            onMouseEnter={() => {
              if (!chatOpen && !guidanceFlowId) setDirectInteraction('hover');
            }}
            onMouseLeave={() => {
              if (directInteraction === 'hover') setDirectInteraction('none');
            }}
            aria-label={`${t.assistant.openAssistant} (${config.name})`}
            aria-expanded={chatOpen}
            title={`${config.name} — ${t.assistant.peekingLabel}`}
            className="relative w-full h-full flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)] cursor-pointer group"
          >
            {config.minimized ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-brand-secondary)] px-3 py-2 shadow-[var(--shadow-md)] text-xs font-semibold text-[var(--color-text-primary)] whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                <span>{config.name}</span>
              </span>
            ) : (
              <AssistantCharacter
                config={config}
                expression={resolvedState.expression}
                posture={resolvedState.posture}
                size={COMPANION_BASE_SIZE}
                facing={facing}
                pointAngleDeg={pointAngleDeg}
                reducedMotion={reducedMotion}
                trackingRefs={trackingRefs}
                paused={config.minimized || config.hidden || hasExternalModalOpen || isHiddenDelay}
                spiralActive={activationPhase !== 'idle'}
                animStateRef={rigAnimRef}
                onRendererReady={handleRendererReady}
              />
            )}
          </button>
        </div>

        {/* Subtle Contextual Whisper Bubble (shown briefly on view transition or idle completion) */}
        {whisperText && !chatOpen && !guidanceFlowId && !config.minimized && (
          <div
            role="status"
            className={`absolute top-2 ${
              anchorModeLabel === 'logo-dock'
                ? isRtl
                  ? 'right-[96%]'
                  : 'left-[96%]'
                : isRtl
                ? 'left-[96%]'
                : 'right-[96%]'
            } w-max max-w-[210px] rounded-[18px] bg-[var(--color-surface)]/95 border border-[var(--color-border)] shadow-[var(--shadow-md)] px-3 py-2 text-[11px] font-medium text-[var(--color-text-primary)] pointer-events-none`}
          >
            <div className="flex items-center gap-1 text-[10px] font-bold text-[var(--color-text-accent)] mb-0.5">
              <MessageCircle className="w-3 h-3" />
              <span>{config.name}</span>
            </div>
            <p className="leading-snug">{whisperText}</p>
          </div>
        )}
      </div>

      {/* Centered Morphing AI Chat Panel */}
      <AssistantChatPanel
        open={chatOpen}
        config={config}
        language={language}
        t={t}
        messages={messages}
        loading={chatLoading}
        reducedMotion={reducedMotion}
        onSendMessage={handleSendMessage}
        onStartGuidance={startGuidanceFlow}
        onSelectProduct={onSelectProduct}
        onTypingChange={setIsTyping}
        onMinimize={() => {
          onSetChatOpen(false);
          onChangeConfig({ ...config, minimized: true });
        }}
        onClose={() => onSetChatOpen(false)}
      />

      {/* Interactive Step-by-Step Visual Guidance Overlay */}
      {Boolean(guidanceFlowId && currentGuidanceStep) && (
        <VisualGuidanceOverlay
          active={Boolean(guidanceFlowId && currentGuidanceStep)}
          step={currentGuidanceStep}
          stepIndex={guidanceStepIndex}
          totalSteps={activeGuidanceSteps.length}
          targetRect={guidanceTargetRect}
          language={language}
          isRtl={isRtl}
          companionBaseSize={COMPANION_BASE_SIZE}
          t={t}
          assistantName={config.name}
          reducedMotion={reducedMotion}
          onNextStep={advanceGuidance}
          onExit={() => {
            setGuidanceFlowId(null);
            setGuidanceStepIndex(0);
          }}
        />
      )}
    </>
  );
}

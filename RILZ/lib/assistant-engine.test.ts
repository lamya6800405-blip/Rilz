import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCardLandingPosition,
  computeCompanionTarget,
  computeCornerEntranceStart,
  computeEyeAndHeadTracking,
  computeGuidanceLayout,
  createJumpTrajectory,
  createSpiralActivationTrajectory,
  DEFAULT_ASSISTANT_CONFIG,
  generateLocalAssistantReply,
  GUIDANCE_FLOWS,
  matchGuidanceIntent,
  normalizeAssistantConfig,
  resolveAssistantState,
  sampleJumpTrajectory,
  sampleSpiralTrajectory,
  selectNextCardTarget,
} from './assistant-engine';

describe('normalizeAssistantConfig', () => {
  it('hydrates legacy stored config with safe defaults for new fields', () => {
    const legacy = normalizeAssistantConfig({
      name: 'Nour',
      skinTone: '#DBA67D',
      height: 'tall',
      eyeColor: '#2F6E56',
      outfit: 'chic_abaya',
      outfitColor: '#4B1426',
    });

    assert.equal(legacy.name, 'Nour');
    assert.equal(legacy.outfit, 'chic_abaya');
    assert.equal(legacy.hairStyle, DEFAULT_ASSISTANT_CONFIG.hairStyle);
    assert.equal(legacy.accessory, DEFAULT_ASSISTANT_CONFIG.accessory);
    assert.equal(legacy.enableMouseTracking, true);
    assert.equal(legacy.enableIdleBehavior, true);
    assert.equal(legacy.minimized, false);
  });
});

describe('resolveAssistantState priority hierarchy', () => {
  it('prioritizes guidance over chat, transition, interaction, scroll, idle, and tracking', () => {
    const state = resolveAssistantState({
      guidanceActive: true,
      chatOpen: true,
      chatStatus: 'sending',
      isViewTransitioning: true,
      directInteraction: 'tap',
      isScrolling: true,
      isIdleExploring: true,
      hasCursorTracking: true,
    });
    assert.equal(state.mode, 'guidance');
    assert.equal(state.priority, 1);
    assert.equal(state.expression, 'guiding');
  });

  it('prioritizes chat over transition, scroll, idle, and maps chat statuses to expressions', () => {
    const thinking = resolveAssistantState({
      guidanceActive: false,
      chatOpen: true,
      chatStatus: 'sending',
      isViewTransitioning: true,
      isScrolling: true,
      isIdleExploring: true,
      hasCursorTracking: true,
    });
    assert.equal(thinking.mode, 'chat');
    assert.equal(thinking.expression, 'thinking');

    const listening = resolveAssistantState({
      guidanceActive: false,
      chatOpen: true,
      chatStatus: 'typing',
      isViewTransitioning: false,
      isScrolling: false,
      isIdleExploring: false,
      hasCursorTracking: true,
    });
    assert.equal(listening.expression, 'listening');
  });

  it('resolves transition > interaction > scroll > idle > tracking in exact order', () => {
    assert.equal(
      resolveAssistantState({
        guidanceActive: false,
        chatOpen: false,
        isViewTransitioning: true,
        directInteraction: 'hover',
        isScrolling: true,
        isIdleExploring: true,
        hasCursorTracking: true,
      }).mode,
      'transition'
    );

    assert.equal(
      resolveAssistantState({
        guidanceActive: false,
        chatOpen: false,
        isViewTransitioning: false,
        directInteraction: 'tap',
        isScrolling: true,
        isIdleExploring: true,
        hasCursorTracking: true,
      }).mode,
      'interaction'
    );

    assert.equal(
      resolveAssistantState({
        guidanceActive: false,
        chatOpen: false,
        isViewTransitioning: false,
        directInteraction: 'none',
        isScrolling: true,
        isIdleExploring: true,
        hasCursorTracking: true,
      }).mode,
      'scroll'
    );

    assert.equal(
      resolveAssistantState({
        guidanceActive: false,
        chatOpen: false,
        isViewTransitioning: false,
        directInteraction: 'none',
        isScrolling: false,
        isIdleExploring: true,
        hasCursorTracking: true,
      }).mode,
      'idle'
    );

    assert.equal(
      resolveAssistantState({
        guidanceActive: false,
        chatOpen: false,
        isViewTransitioning: false,
        directInteraction: 'none',
        isScrolling: false,
        isIdleExploring: false,
        hasCursorTracking: true,
      }).mode,
      'tracking'
    );
  });
});

describe('computeEyeAndHeadTracking', () => {
  it('zeroes out tracking offsets when disabled or reducedMotion is enabled', () => {
    const disabled = computeEyeAndHeadTracking({
      cursorX: 900,
      cursorY: 400,
      companionCenterX: 120,
      companionCenterY: 60,
      enabled: false,
      reducedMotion: false,
    });
    assert.deepEqual(disabled, {
      pupilX: 0,
      pupilY: 0,
      headRotateDeg: 0,
      headShiftX: 0,
      headShiftY: 0,
      bodyShiftX: 0,
      bodyShiftY: 0,
    });

    const reduced = computeEyeAndHeadTracking({
      cursorX: 900,
      cursorY: 400,
      companionCenterX: 120,
      companionCenterY: 60,
      enabled: true,
      reducedMotion: true,
    });
    assert.equal(reduced.pupilX, 0);
    assert.equal(reduced.headRotateDeg, 0);
  });

  it('clamps pupil, head rotation, and body drift smoothly within bounds', () => {
    const res = computeEyeAndHeadTracking({
      cursorX: 2500,
      cursorY: 1800,
      companionCenterX: 100,
      companionCenterY: 100,
      enabled: true,
      reducedMotion: false,
    });
    assert.ok(res.pupilX > 0 && res.pupilX <= 3.1);
    assert.ok(res.pupilY > 0 && res.pupilY <= 2.4);
    assert.ok(res.headRotateDeg > 0 && res.headRotateDeg <= 6.5);
    assert.ok(res.bodyShiftX > 0 && res.bodyShiftX <= 1.4);
  });
});

describe('computeCompanionTarget positioning and collision safety', () => {
  const logoRect = { left: 112, top: 20, right: 166, bottom: 58, width: 54, height: 38 };

  it('docks beside the RILZ logo when scrollY is at top', () => {
    const pose = computeCompanionTarget({
      mode: 'tracking',
      minimized: false,
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: false,
      scrollY: 0,
      scrollDirection: 'none',
      companionBaseSize: 84,
      logoAnchorRect: logoRect,
    });
    assert.equal(pose.anchorMode, 'logo-dock');
    assert.ok(pose.x >= 95 && pose.x <= 150);
    assert.ok(pose.y >= 2 && pose.y <= 40);
  });

  it('transitions smoothly to safe floating edge when scrolled down', () => {
    const poseLtr = computeCompanionTarget({
      mode: 'scroll',
      minimized: false,
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: false,
      scrollY: 420,
      scrollDirection: 'down',
      companionBaseSize: 84,
      logoAnchorRect: logoRect,
    });
    assert.equal(poseLtr.anchorMode, 'scroll-float');
    assert.ok(poseLtr.x > 1300);
    assert.ok(poseLtr.y < 900 - 90);

    const poseRtl = computeCompanionTarget({
      mode: 'scroll',
      minimized: false,
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: true,
      scrollY: 420,
      scrollDirection: 'down',
      companionBaseSize: 84,
      logoAnchorRect: logoRect,
    });
    assert.equal(poseRtl.anchorMode, 'scroll-float');
    assert.ok(poseRtl.x <= 32);
  });

  it('places guidance companion beside target rect without overlapping target or bottom nav', () => {
    const targetRect = { left: 320, top: 38, right: 440, bottom: 72, width: 120, height: 34 };
    const pose = computeCompanionTarget({
      mode: 'guidance',
      minimized: false,
      viewportWidth: 390,
      viewportHeight: 844,
      isRtl: false,
      scrollY: 0,
      scrollDirection: 'none',
      companionBaseSize: 84,
      guidanceTargetRect: targetRect,
    });
    assert.equal(pose.anchorMode, 'guidance-target');
    // Must stay inside mobile viewport bounds and above bottom nav bar
    assert.ok(pose.x >= 12 && pose.x <= 390 - 80);
    assert.ok(pose.y >= 14 && pose.y <= 844 - 90);
    // Must not overlap horizontally or vertically with targetRect
    const compSize = 84 * pose.scale;
    const overlapsX = pose.x < targetRect.right && pose.x + compSize > targetRect.left;
    const overlapsY = pose.y < targetRect.bottom && pose.y + compSize > targetRect.top;
    assert.equal(overlapsX && overlapsY, false);
  });

  it('never overlaps companion, tooltip, target input, or bottom nav on mobile 390x844 (LTR & RTL)', () => {
    const mobileInput = { left: 24, top: 620, right: 366, bottom: 660, width: 342, height: 40 };
    for (const isRtl of [false, true]) {
      const layout = computeGuidanceLayout({
        viewportWidth: 390,
        viewportHeight: 844,
        isRtl,
        companionBaseSize: 86,
        targetRect: mobileInput,
      });
      const compW = 86 * layout.companionScale;
      const compH = compW * 1.22;
      const tooltipH = 148;

      // Companion vs Tooltip non-overlap
      const tipOverlapX =
        layout.companionX < layout.tooltipLeft + layout.tooltipWidth &&
        layout.companionX + compW > layout.tooltipLeft;
      const tipOverlapY =
        layout.companionY < layout.tooltipTop + tooltipH &&
        layout.companionY + compH > layout.tooltipTop;
      assert.equal(tipOverlapX && tipOverlapY, false, `RTL=${isRtl} companion vs tooltip`);

      // Companion vs Target input non-overlap
      const targetOverlapX =
        layout.companionX < mobileInput.right && layout.companionX + compW > mobileInput.left;
      const targetOverlapY =
        layout.companionY < mobileInput.bottom && layout.companionY + compH > mobileInput.top;
      assert.equal(targetOverlapX && targetOverlapY, false, `RTL=${isRtl} companion vs input`);

      // Tooltip vs Target input non-overlap
      const tipTargetOverlapY =
        layout.tooltipTop < mobileInput.bottom && layout.tooltipTop + tooltipH > mobileInput.top;
      assert.equal(tipTargetOverlapY, false, `RTL=${isRtl} tooltip vs input`);

      // Viewport & BottomNav safety
      assert.ok(layout.companionX >= 12 && layout.companionX + compW <= 390 - 12);
      assert.ok(layout.tooltipLeft >= 12 && layout.tooltipLeft + layout.tooltipWidth <= 390 - 12);
      assert.ok(layout.companionY + compH <= 844 - 94);
    }
  });

  it('places tall sidebar guidance tooltip and companion cleanly beside the panel on desktop', () => {
    const sidebar = { left: 32, top: 180, right: 312, bottom: 720, width: 280, height: 540 };
    const layout = computeGuidanceLayout({
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: false,
      companionBaseSize: 86,
      targetRect: sidebar,
    });
    assert.ok(layout.tooltipLeft >= sidebar.right);
    assert.ok(layout.companionX >= layout.tooltipLeft + layout.tooltipWidth);
  });
});

describe('matchGuidanceIntent & generateLocalAssistantReply', () => {
  it('matches guidance intents in English, French, and Arabic', () => {
    assert.equal(matchGuidanceIntent('How do I create a store?'), 'create-store');
    assert.equal(matchGuidanceIntent('Comment créer une boutique ?'), 'create-store');
    assert.equal(matchGuidanceIntent('كيف أنشئ متجراً على المنصة؟'), 'create-store');

    assert.equal(matchGuidanceIntent('How do I filter dresses for summer?'), 'filter-womens');
    assert.equal(matchGuidanceIntent('Comment filtrer les robes ?'), 'filter-womens');

    assert.equal(matchGuidanceIntent('Where are my favorites and bag?'), 'favorites-and-cart');
    assert.equal(matchGuidanceIntent('Where are settings for dark mode?'), 'customize-settings');
  });

  it('provides valid steps for every GuidanceFlowId and local replies', () => {
    for (const [flowId, steps] of Object.entries(GUIDANCE_FLOWS)) {
      assert.ok(steps.length >= 1, `${flowId} has steps`);
      for (const s of steps) {
        assert.ok(s.targetSelector.includes('data-guide-target'));
      }
    }

    const reply = generateLocalAssistantReply({
      query: 'How do I create a store?',
      language: 'en',
      activeView: 'home',
      assistantName: 'Lina',
      flowId: 'create-store',
    });
    assert.equal(reply.flowId, 'create-store');
    assert.ok(reply.reply.length > 10);
  });
});

describe('corner entrance, jump trajectory physics & dynamic card exploration', () => {
  it('spawns corner entrance in upper-right (LTR) and upper-left (RTL)', () => {
    const ltr = computeCornerEntranceStart({
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: false,
      companionBaseSize: 86,
    });
    assert.ok(ltr.x > 1300);
    assert.equal(ltr.facing, 'left');

    const rtl = computeCornerEntranceStart({
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: true,
      companionBaseSize: 86,
    });
    assert.ok(rtl.x <= 20);
    assert.equal(rtl.facing, 'right');
  });

  it('lands cleanly on top edge of product cards without overlapping heart icon in LTR or RTL', () => {
    const cardRect = { left: 520, top: 260, right: 860, bottom: 720, width: 340, height: 460 };
    for (const isRtl of [false, true]) {
      const placement = computeCardLandingPosition({
        cardRect,
        viewportWidth: 1440,
        isRtl,
        companionBaseSize: 86,
        slotBias: 'right',
      });
      const compW = 86 * placement.scale;
      // Companion skirt rests right at card top border
      assert.ok(placement.y < cardRect.top && placement.y > cardRect.top - compW * 1.22);
      if (!isRtl) {
        assert.ok(placement.x + compW <= cardRect.right - 48, 'LTR heart clearance');
      } else {
        assert.ok(placement.x >= cardRect.left + 48, 'RTL heart clearance');
      }
    }
  });

  it('executes anticipation -> curved parabolic airborne arc -> landing squash -> exact rest', () => {
    const traj = createJumpTrajectory({
      id: 'j1',
      kind: 'card-to-card',
      targetCardId: 'prod-2',
      startX: 900,
      startY: 220,
      startScale: 0.78,
      endX: 240,
      endY: 230,
      endScale: 0.78,
      startedAt: 1000,
    });
    assert.equal(traj.facing, 'left');

    // Phase A: anticipation crouch
    const ant = sampleJumpTrajectory(traj, 1000 + traj.anticipationMs * 0.5);
    assert.equal(ant.phase, 'anticipation');
    assert.ok(ant.y > traj.startY);
    assert.ok(ant.scaleY < 1 && ant.scaleX > 1);

    // Phase C: mid-air parabolic apex rises noticeably above both endpoints
    const midAir = sampleJumpTrajectory(
      traj,
      1000 + traj.anticipationMs + traj.airborneMs * 0.5
    );
    assert.equal(midAir.phase, 'jumping');
    assert.ok(midAir.y < Math.min(traj.startY, traj.endY) - 24);
    assert.ok(midAir.x < traj.startX && midAir.x > traj.endX);

    // Phase D: landing impact compresses vertically with zero horizontal slide
    const land = sampleJumpTrajectory(
      traj,
      1000 + traj.anticipationMs + traj.airborneMs + traj.landingMs * 0.35
    );
    assert.equal(land.phase, 'landing');
    assert.equal(land.x, traj.endX);
    assert.ok(land.scaleY < 1);

    // Final completion
    const done = sampleJumpTrajectory(traj, 1000 + traj.totalMs + 20);
    assert.equal(done.done, true);
    assert.equal(done.x, traj.endX);
    assert.equal(done.y, traj.endY);
  });

  it('selects visible cards across left, center, and right zones while avoiding recent repeats', () => {
    const candidates = [
      { id: 'c-left', rect: { left: 80, top: 220, right: 420, bottom: 680, width: 340, height: 460 } },
      { id: 'c-center', rect: { left: 540, top: 220, right: 880, bottom: 680, width: 340, height: 460 } },
      { id: 'c-right', rect: { left: 1000, top: 220, right: 1340, bottom: 680, width: 340, height: 460 } },
      // Offscreen & top-nav obscured cards must be ignored
      { id: 'c-hidden-top', rect: { left: 540, top: 40, right: 880, bottom: 500, width: 340, height: 460 } },
      { id: 'c-hidden-bottom', rect: { left: 540, top: 820, right: 880, bottom: 1280, width: 340, height: 460 } },
    ];

    const entrancePick = selectNextCardTarget({
      candidates,
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: false,
      companionBaseSize: 86,
      currentCardId: null,
      recentCardIds: [],
      currentCenterX: 1350,
      currentCenterY: 84,
      isEntrance: true,
    });
    assert.ok(entrancePick);
    assert.equal(entrancePick.candidate.id, 'c-center');

    // After visiting center, should jump to left or right rather than repeating center
    const nextPick = selectNextCardTarget({
      candidates,
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: false,
      companionBaseSize: 86,
      currentCardId: 'c-center',
      recentCardIds: ['c-center'],
      currentCenterX: 710,
      currentCenterY: 160,
      currentZone: 'center',
      preferredZone: 'left',
    });
    assert.ok(nextPick);
    assert.equal(nextPick.candidate.id, 'c-left');
  });

  it('resolves sitting posture & priorities cleanly when landed on a card vs chat/guidance', () => {
    const sitting = resolveAssistantState({
      guidanceActive: false,
      chatOpen: false,
      isViewTransitioning: false,
      landedCardId: 'prod-1',
      cardReaction: 'admire',
      isScrolling: false,
      isIdleExploring: false,
      hasCursorTracking: true,
    });
    assert.equal(sitting.mode, 'card-resting');
    assert.equal(sitting.posture, 'sitting');
    assert.equal(sitting.expression, 'lookingAtProduct');

    const chatOverride = resolveAssistantState({
      guidanceActive: false,
      chatOpen: true,
      isViewTransitioning: false,
      landedCardId: 'prod-1',
      jumpPhase: 'jumping',
      isScrolling: false,
      isIdleExploring: false,
      hasCursorTracking: true,
    });
    assert.equal(chatOverride.mode, 'chat');
    assert.equal(chatOverride.posture, 'standing');
  });
});

describe('3D spiral activation sequence trajectory', () => {
  it('progresses react -> spiraling -> settling -> idle and converges on centered chat anchor across desktop & mobile (LTR & RTL)', () => {
    const viewports = [
      { w: 1440, h: 900, isRtl: false, startX: 112, startY: 20, startScale: 0.76 },
      { w: 1440, h: 900, isRtl: true, startX: 1220, startY: 20, startScale: 0.76 },
      { w: 390, h: 844, isRtl: false, startX: 290, startY: 560, startScale: 0.74 },
      { w: 390, h: 844, isRtl: true, startX: 20, startY: 560, startScale: 0.74 },
    ];

    for (const vp of viewports) {
      const traj = createSpiralActivationTrajectory({
        id: 'spiral-test',
        startX: vp.startX,
        startY: vp.startY,
        startScale: vp.startScale,
        viewportWidth: vp.w,
        viewportHeight: vp.h,
        isRtl: vp.isRtl,
        companionBaseSize: 86,
        reducedMotion: false,
        startedAt: 1000,
      });

      assert.equal(traj.spiralTurns, 2);
      assert.ok(Math.abs(traj.totalYawRad) > Math.PI * 3.9);

      const react = sampleSpiralTrajectory(traj, 1000 + traj.reactMs * 0.5);
      assert.equal(react.phase, 'react');
      assert.equal(react.shouldOpenPanel, false);
      assert.equal(react.done, false);

      const midSpiral = sampleSpiralTrajectory(
        traj,
        1000 + traj.reactMs + traj.spiralMs * 0.45
      );
      assert.equal(midSpiral.phase, 'spiraling');
      assert.equal(midSpiral.shouldOpenPanel, false);
      assert.ok(Math.abs(midSpiral.yawRad) > 0.2);
      assert.ok(midSpiral.auraOpacity > 0.3);
      assert.ok(midSpiral.x >= 8 && midSpiral.y >= 8);

      const nearHandoff = sampleSpiralTrajectory(
        traj,
        1000 + traj.totalMs * 0.85
      );
      assert.equal(nearHandoff.shouldOpenPanel, true);

      const settling = sampleSpiralTrajectory(
        traj,
        1000 + traj.reactMs + traj.spiralMs + traj.settleMs * 0.5
      );
      assert.equal(settling.phase, 'settling');
      assert.equal(settling.shouldOpenPanel, true);

      const done = sampleSpiralTrajectory(traj, 1000 + traj.totalMs + 25);
      assert.equal(done.done, true);
      assert.equal(done.phase, 'idle');
      assert.equal(done.yawRad, 0);
      assert.equal(done.bankZRad, 0);
      assert.equal(done.auraOpacity, 0);
      assert.equal(done.shouldOpenPanel, true);
      assert.equal(done.x, traj.endX);
      assert.equal(done.y, traj.endY);

      // End position is horizontally centered above the chat panel
      const expectedCenterX = vp.w / 2;
      const actualCenterX = done.x + (86 * done.scale) / 2;
      assert.ok(Math.abs(actualCenterX - expectedCenterX) <= 3);
    }
  });

  it('uses a calm non-spinning glide when reducedMotion is enabled', () => {
    const traj = createSpiralActivationTrajectory({
      id: 'spiral-rm',
      startX: 112,
      startY: 20,
      startScale: 0.76,
      viewportWidth: 1440,
      viewportHeight: 900,
      isRtl: false,
      companionBaseSize: 86,
      reducedMotion: true,
      startedAt: 500,
    });

    assert.equal(traj.spiralTurns, 0);
    assert.equal(traj.totalYawRad, 0);
    assert.ok(traj.totalMs <= 300);

    const mid = sampleSpiralTrajectory(traj, 500 + traj.totalMs * 0.5);
    assert.equal(mid.yawRad, 0);
    assert.equal(mid.bankZRad, 0);
    assert.equal(mid.elevationY, 0);

    const done = sampleSpiralTrajectory(traj, 500 + traj.totalMs + 10);
    assert.equal(done.done, true);
    assert.equal(done.yawRad, 0);
  });
});

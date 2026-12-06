import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canStartProductExpansion,
  computeExpansionFrame,
  computeFallbackTargetLayout,
  getExpansionTiming,
  isReturnRectVisible,
  parsePixelRadius,
  sampleCubicBezier,
  type ProductDetailOrigin,
} from './product-expansion';

const SAMPLE_ORIGIN: ProductDetailOrigin = {
  productId: 'prod-1',
  scope: 'home',
  cardRect: { left: 80, top: 240, width: 380, height: 610 },
  imageRect: { left: 80, top: 240, width: 380, height: 506 },
  cardRadius: 28,
  imageTopRadius: 28,
  imageBottomRadius: 22,
  imageSrc: '/img/prod-1.jpg',
  fallbackSrc: '/img/prod-1.jpg',
  isImageLoaded: true,
  scrollX: 0,
  scrollY: 320,
};

test('getExpansionTiming stays within luxury desktop (550-750ms), mobile (450-650ms), and reduced motion budgets', () => {
  const desktop = getExpansionTiming(1440, false);
  assert.equal(desktop.isMobile, false);
  assert.ok(desktop.openDurationMs >= 550 && desktop.openDurationMs <= 750);
  assert.ok(desktop.closeDurationMs >= 550 && desktop.closeDurationMs <= 750);

  const mobile = getExpansionTiming(390, false);
  assert.equal(mobile.isMobile, true);
  assert.ok(mobile.openDurationMs >= 450 && mobile.openDurationMs <= 650);
  assert.ok(mobile.closeDurationMs >= 450 && mobile.closeDurationMs <= 650);

  const reduced = getExpansionTiming(1440, true);
  assert.equal(reduced.reducedMotion, true);
  assert.ok(reduced.openDurationMs <= 200);
  assert.ok(reduced.closeDurationMs <= 200);
});

test('sampleCubicBezier monotonically rises from 0 to 1 with smooth editorial deceleration', () => {
  assert.equal(sampleCubicBezier(0), 0);
  assert.equal(sampleCubicBezier(1), 1);

  const early = sampleCubicBezier(0.2);
  const mid = sampleCubicBezier(0.5);
  const late = sampleCubicBezier(0.8);

  assert.ok(early > 0.2, 'ease-out should accelerate early');
  assert.ok(mid > early && late > mid && late < 1);
});

test('computeExpansionFrame matches exact origin at t=0 and exact target at t=1 without distortion', () => {
  const target = computeFallbackTargetLayout(1440, 900);

  const start = computeExpansionFrame(SAMPLE_ORIGIN, target, 0, false);
  assert.deepEqual(start.cardRect, SAMPLE_ORIGIN.cardRect);
  assert.equal(start.cardRadius, 28);
  assert.equal(start.imageRelativeRect.left, 0);
  assert.equal(start.imageRelativeRect.top, 0);
  assert.equal(start.imageRelativeRect.width, 380);
  assert.equal(start.imageRelativeRect.height, 506);
  assert.equal(start.ghostOpacity, 1);
  assert.equal(start.detailOpacity, 0);
  assert.equal(start.backdropOpacity, 0);

  const mid = computeExpansionFrame(SAMPLE_ORIGIN, target, 0.55, false);
  assert.ok(mid.cardRect.width > SAMPLE_ORIGIN.cardRect.width);
  assert.ok(mid.cardRect.width < target.cardRect.width);
  assert.ok(mid.detailOpacity > 0 && mid.detailOpacity < 1);
  assert.equal(mid.ghostOpacity, 0);

  const end = computeExpansionFrame(SAMPLE_ORIGIN, target, 1, false);
  assert.deepEqual(end.cardRect, target.cardRect);
  assert.equal(end.cardRadius, target.cardRadius);
  assert.equal(end.imageRelativeRect.width, target.imageRect.width);
  assert.equal(end.imageRelativeRect.height, target.imageRect.height);
  assert.equal(end.ghostOpacity, 0);
  assert.equal(end.detailOpacity, 1);
  assert.equal(end.detailTranslateY, 0);
  assert.equal(end.backdropOpacity, 1);
});

test('computeExpansionFrame respects reducedMotion and null origins gracefully', () => {
  const target = computeFallbackTargetLayout(390, 844);
  const reducedStart = computeExpansionFrame(SAMPLE_ORIGIN, target, 0, true);
  assert.equal(reducedStart.ghostOpacity, 0);
  assert.equal(reducedStart.backdropOpacity, 0);
  assert.ok(reducedStart.cardRect.width > target.cardRect.width * 0.95);

  const noOriginEnd = computeExpansionFrame(null, target, 1, false);
  assert.deepEqual(noOriginEnd.cardRect, target.cardRect);
  assert.equal(noOriginEnd.detailOpacity, 1);
});

test('isReturnRectVisible rejects off-screen, detached, or zero-size rects cleanly', () => {
  assert.equal(isReturnRectVisible({ left: 100, top: 200, width: 320, height: 480 }, 1440, 900), true);
  assert.equal(isReturnRectVisible({ left: 0, top: 0, width: 0, height: 0 }, 1440, 900), false);
  assert.equal(isReturnRectVisible({ left: 100, top: -900, width: 320, height: 480 }, 1440, 900), false);
  assert.equal(isReturnRectVisible({ left: 100, top: 1200, width: 320, height: 480 }, 1440, 900), false);
  assert.equal(isReturnRectVisible(null, 1440, 900), false);
});

test('canStartProductExpansion prevents duplicate opens and parsePixelRadius extracts px safely', () => {
  assert.equal(canStartProductExpansion('closed'), true);
  assert.equal(canStartProductExpansion('opening'), false);
  assert.equal(canStartProductExpansion('open'), false);
  assert.equal(canStartProductExpansion('closing'), false);

  assert.equal(parsePixelRadius('28px', 24), 28);
  assert.equal(parsePixelRadius('28px 28px 22px 22px', 24), 28);
  assert.equal(parsePixelRadius('', 24), 24);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLY_ARRIVAL_START_RATIO,
  FLY_PICKUP_END_RATIO,
  computeDynamicFlyCurve,
  evaluateCubicBezier,
  resolveFlyImageCandidate,
  sampleFlyToCartFrame,
} from './fly-to-cart';

test('computeDynamicFlyCurve anchors P0 at source center and P3 at cart center with non-linear control points', () => {
  const source = { left: 100, top: 200, width: 240, height: 320 };
  const target = { left: 680, top: 830, width: 20, height: 20 };

  const curve = computeDynamicFlyCurve(source, target, 1440, 900);
  assert.deepEqual(curve.p0, { x: 220, y: 360 });
  assert.deepEqual(curve.p3, { x: 690, y: 840 });

  // Midpoint on cubic Bezier must NOT lie on the straight chord between P0 and P3
  const mid = evaluateCubicBezier(curve, 0.5);
  const linearMidX = (curve.p0.x + curve.p3.x) / 2;
  const linearMidY = (curve.p0.y + curve.p3.y) / 2;
  const chordDeviation = Math.hypot(mid.x - linearMidX, mid.y - linearMidY);
  assert.ok(chordDeviation > 30, `Expected curved trajectory deviation > 30px, got ${chordDeviation}`);
});

test('computeDynamicFlyCurve also produces a curved arc for vertically aligned center products', () => {
  const centerSource = { left: 600, top: 220, width: 240, height: 320 };
  const centerTarget = { left: 710, top: 830, width: 20, height: 20 };

  const curve = computeDynamicFlyCurve(centerSource, centerTarget, 1440, 900);
  const mid = evaluateCubicBezier(curve, 0.5);
  assert.ok(Math.abs(mid.x - curve.p0.x) > 15);
  assert.ok(curve.p1.y < curve.p0.y);
});

test('sampleFlyToCartFrame executes pickup, flight shrink (100% -> ~20%), and cart arrival fade', () => {
  const curve = computeDynamicFlyCurve(
    { left: 120, top: 240, width: 200, height: 260 },
    { left: 700, top: 840, width: 18, height: 18 },
    1440,
    900
  );

  const start = sampleFlyToCartFrame(curve, 0);
  assert.equal(start.scale, 1);
  assert.equal(start.opacity, 1);
  assert.equal(start.hasArrived, false);

  const endPickup = sampleFlyToCartFrame(curve, FLY_PICKUP_END_RATIO - 0.001);
  assert.ok(endPickup.scale > 1.0 && endPickup.scale <= 1.06);
  assert.ok(endPickup.y < curve.p0.y);
  assert.equal(endPickup.hasArrived, false);

  const midFlight = sampleFlyToCartFrame(curve, 0.5);
  assert.ok(midFlight.scale < 0.9 && midFlight.scale > 0.2);
  assert.equal(midFlight.opacity, 1);
  assert.equal(midFlight.hasArrived, false);

  const atArrival = sampleFlyToCartFrame(curve, FLY_ARRIVAL_START_RATIO);
  assert.equal(atArrival.hasArrived, true);
  assert.ok(atArrival.scale <= 0.25 && atArrival.scale >= 0.2);
  assert.deepEqual({ x: atArrival.x, y: atArrival.y }, { x: curve.p3.x, y: curve.p3.y });

  const end = sampleFlyToCartFrame(curve, 1);
  assert.equal(end.hasArrived, true);
  assert.equal(end.opacity, 0);
  assert.ok(end.scale < 0.1);
});

test('resolveFlyImageCandidate prioritizes loaded currentSrc, tracks loading state, and rejects mismatched product IDs', () => {
  const loaded = resolveFlyImageCandidate({
    expectedProductId: 'prod-4',
    imgProductId: 'prod-4',
    currentSrc: '/_next/image?url=%2Fdress.png&w=640&q=75',
    srcAttr: '/_next/static/media/dress.png',
    fallbackSrc: '/_next/static/media/dress.png',
    complete: true,
    naturalWidth: 640,
  });
  assert.equal(loaded.matchesProduct, true);
  assert.equal(loaded.isLoaded, true);
  assert.equal(loaded.imageSrc, '/_next/image?url=%2Fdress.png&w=640&q=75');

  const stillLoading = resolveFlyImageCandidate({
    expectedProductId: 'prod-5',
    imgProductId: 'prod-5',
    currentSrc: '',
    srcAttr: '/_next/static/media/coat.png',
    fallbackSrc: '/_next/static/media/coat.png',
    complete: false,
    naturalWidth: 0,
  });
  assert.equal(stillLoading.matchesProduct, true);
  assert.equal(stillLoading.isLoaded, false);
  assert.equal(stillLoading.imageSrc, '/_next/static/media/coat.png');

  const mismatched = resolveFlyImageCandidate({
    expectedProductId: 'prod-4',
    imgProductId: 'prod-1',
    currentSrc: '/wrong-image.png',
    fallbackSrc: '/correct-fallback.png',
    complete: true,
    naturalWidth: 640,
  });
  assert.equal(mismatched.matchesProduct, false);
  assert.equal(mismatched.imageSrc, '/correct-fallback.png');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLY_TO_BIN_ARRIVAL_START_RATIO,
  FLY_TO_BIN_DETACH_END_RATIO,
  canTriggerDeleteFlight,
  computeFlyToBinCurve,
  getBagItemVariantKey,
  resolveFallbackBinTarget,
  sampleFlyToBinFrame,
} from './fly-to-bin';
import { evaluateCubicBezier } from './fly-to-cart';

test('getBagItemVariantKey and canTriggerDeleteFlight prevent duplicate flights for the same variant', () => {
  const k1 = getBagItemVariantKey('prod-1', 'Rose Pink', 'S');
  const k2 = getBagItemVariantKey('prod-1', 'rose pink', 's');
  const k3 = getBagItemVariantKey('prod-1', 'Rose Pink', 'M');

  assert.equal(k1, k2);
  assert.notEqual(k1, k3);

  const active = new Set<string>([k1]);
  assert.equal(canTriggerDeleteFlight(active, k2), false);
  assert.equal(canTriggerDeleteFlight(active, k3), true);
});

test('computeFlyToBinCurve creates a curved cubic Bezier arc toward the Burgundy Delete Bin', () => {
  const source = { left: 120, top: 260, width: 96, height: 128 };
  const target = { left: 1020, top: 720, width: 44, height: 44 };

  const curve = computeFlyToBinCurve(source, target, 1440, 900);
  assert.deepEqual(curve.p0, { x: 168, y: 324 });
  assert.deepEqual(curve.p3, { x: 1042, y: 742 });

  const mid = evaluateCubicBezier(curve, 0.5);
  const linearMidX = (curve.p0.x + curve.p3.x) / 2;
  const linearMidY = (curve.p0.y + curve.p3.y) / 2;
  const deviation = Math.hypot(mid.x - linearMidX, mid.y - linearMidY);
  assert.ok(deviation > 35, `Expected smooth curved arc deviation > 35px, got ${deviation}`);
});

test('sampleFlyToBinFrame lifts, shrinks along the arc, and arrives cleanly inside the bin', () => {
  const curve = computeFlyToBinCurve(
    { left: 100, top: 200, width: 96, height: 128 },
    { left: 980, top: 680, width: 44, height: 44 },
    1440,
    900
  );

  const start = sampleFlyToBinFrame(curve, 0);
  assert.equal(start.scale, 1);
  assert.equal(start.opacity, 1);
  assert.equal(start.hasArrived, false);

  const detach = sampleFlyToBinFrame(curve, FLY_TO_BIN_DETACH_END_RATIO - 0.002);
  assert.ok(detach.scale > 1 && detach.scale <= 1.04);
  assert.ok(detach.y < curve.p0.y);
  assert.equal(detach.hasArrived, false);

  const mid = sampleFlyToBinFrame(curve, 0.48);
  assert.ok(mid.scale < 0.9 && mid.scale > 0.22);
  assert.equal(mid.hasArrived, false);

  const arrival = sampleFlyToBinFrame(curve, FLY_TO_BIN_ARRIVAL_START_RATIO);
  assert.equal(arrival.hasArrived, true);
  assert.deepEqual({ x: arrival.x, y: arrival.y }, { x: curve.p3.x, y: curve.p3.y });

  const end = sampleFlyToBinFrame(curve, 1);
  assert.equal(end.hasArrived, true);
  assert.equal(end.opacity, 0);
  assert.ok(end.scale < 0.1);
});

test('resolveFallbackBinTarget adapts cleanly for mobile, desktop LTR, and desktop RTL', () => {
  const mobile = resolveFallbackBinTarget(390, 844, false);
  assert.equal(mobile.left + mobile.width / 2, 195);

  const desktopLtr = resolveFallbackBinTarget(1440, 900, false);
  const desktopRtl = resolveFallbackBinTarget(1440, 900, true);
  assert.ok(desktopLtr.left > 720);
  assert.ok(desktopRtl.left < 720);
});

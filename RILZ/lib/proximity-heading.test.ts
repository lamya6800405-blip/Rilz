import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROXIMITY_ACTIVATION_DISTANCE_PX,
  PROXIMITY_FADE_TRANSITION,
  PROXIMITY_HIGHLIGHT_COLOR,
  PROXIMITY_HIGHLIGHT_GRADIENT,
  PROXIMITY_HIGHLIGHT_MID_COLOR,
  PROXIMITY_RADIUS_PX,
  computeDistanceToRect,
  computeProximityTarget,
  stepProximityPosition,
} from './proximity-heading';

test('proximity radius, dusty-rose highlight tokens, and 450ms luxury curve match active nav pill', () => {
  assert.equal(PROXIMITY_RADIUS_PX, 80);
  assert.ok(PROXIMITY_ACTIVATION_DISTANCE_PX >= PROXIMITY_RADIUS_PX);
  assert.equal(PROXIMITY_FADE_TRANSITION, 'opacity 450ms cubic-bezier(0.22, 1, 0.36, 1)');
  assert.equal(PROXIMITY_HIGHLIGHT_COLOR, '#E8B9C8');
  assert.equal(PROXIMITY_HIGHLIGHT_MID_COLOR, '#DDA3B6');
  assert.ok(PROXIMITY_HIGHLIGHT_GRADIENT.includes('var(--color-selected, #E8B9C8)'));
  assert.ok(!PROXIMITY_HIGHLIGHT_GRADIENT.includes('#EC4899'));
  assert.ok(!PROXIMITY_HIGHLIGHT_GRADIENT.includes('#E11D74'));
});

test('computeDistanceToRect returns 0 inside rect and exact distance outside edges and corners', () => {
  const rect = { left: 100, top: 200, width: 300, height: 60 };

  assert.equal(computeDistanceToRect(220, 230, rect), 0);
  assert.equal(computeDistanceToRect(100, 200, rect), 0);
  assert.equal(computeDistanceToRect(100, 170, rect), 30);
  assert.equal(computeDistanceToRect(440, 230, rect), 40);
  assert.equal(computeDistanceToRect(70, 160, rect), 50); // 3-4-5 corner triangle
});

test('computeDistanceToRect guards against degenerate or non-finite inputs', () => {
  assert.equal(
    computeDistanceToRect(Number.NaN, 100, { left: 0, top: 0, width: 100, height: 40 }),
    Number.POSITIVE_INFINITY
  );
  assert.equal(
    computeDistanceToRect(50, 20, { left: 0, top: 0, width: 0, height: 40 }),
    Number.POSITIVE_INFINITY
  );
});

test('computeProximityTarget activates near or over heading and returns local coordinates', () => {
  const rect = { left: 120, top: 240, width: 400, height: 80 };

  const inside = computeProximityTarget(200, 275, rect);
  assert.equal(inside.active, true);
  assert.equal(inside.localX, 80);
  assert.equal(inside.localY, 35);
  assert.equal(inside.distance, 0);

  const nearbyAbove = computeProximityTarget(200, 240 - 45, rect);
  assert.equal(nearbyAbove.active, true);
  assert.equal(nearbyAbove.localX, 80);
  assert.equal(nearbyAbove.localY, -45);
  assert.equal(nearbyAbove.distance, 45);

  const farAway = computeProximityTarget(
    200,
    240 - (PROXIMITY_ACTIVATION_DISTANCE_PX + 25),
    rect
  );
  assert.equal(farAway.active, false);
});

test('stepProximityPosition smoothly interpolates toward target and snaps cleanly on entry', () => {
  const snapped = stepProximityPosition(-240, -240, 150, 32, 0.016, true);
  assert.deepEqual(snapped, { x: 150, y: 32, settled: true });

  const step1 = stepProximityPosition(0, 0, 100, 50, 0.016, false);
  assert.ok(step1.x > 0 && step1.x < 100);
  assert.ok(step1.y > 0 && step1.y < 50);
  assert.equal(step1.settled, false);

  const nearEnd = stepProximityPosition(99.9, 49.9, 100, 50, 0.016, false);
  assert.deepEqual(nearEnd, { x: 100, y: 50, settled: true });
});

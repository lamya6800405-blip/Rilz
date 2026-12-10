import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ATELIER_EASE,
  HEART_WAVE_DURATION_SEC,
  computePointerTilt,
  getAtelierRevealMotion,
  getAtelierToastTokens,
  getHeartWaveMotion,
  getStaggerChildDelay,
} from './atelier-motion.ts';

test('getStaggerChildDelay caps index delay cleanly and handles non-positive inputs', () => {
  assert.equal(getStaggerChildDelay(-3), 0);
  assert.equal(getStaggerChildDelay(0), 0);
  assert.equal(getStaggerChildDelay(2), 0.11);
  assert.equal(getStaggerChildDelay(20), 0.44);
});

test('getAtelierRevealMotion collapses motion completely when reducedMotion is true', () => {
  const reduced = getAtelierRevealMotion(true, 4);
  assert.deepEqual(reduced.initial, { opacity: 1, y: 0 });
  assert.deepEqual(reduced.visible, { opacity: 1, y: 0 });
  assert.equal(reduced.transition.duration, 0);
  assert.equal(reduced.transition.delay, 0);

  const normal = getAtelierRevealMotion(false, 2);
  assert.deepEqual(normal.initial, { opacity: 0, y: 18 });
  assert.deepEqual(normal.visible, { opacity: 1, y: 0 });
  assert.equal(normal.transition.duration, 0.46);
  assert.equal(normal.transition.delay, 0.11);
  assert.deepEqual(normal.transition.ease, ATELIER_EASE);
});

test('computePointerTilt respects reduced motion and invalid bounds while clamping subtle card tilt', () => {
  assert.deepEqual(
    computePointerTilt(100, 100, { left: 0, top: 0, width: 200, height: 300 }, true),
    { rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 }
  );

  assert.deepEqual(
    computePointerTilt(50, 50, { left: 0, top: 0, width: 0, height: 200 }, false),
    { rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 }
  );

  const center = computePointerTilt(100, 150, { left: 0, top: 0, width: 200, height: 300 }, false);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const topRight = computePointerTilt(250, -10, { left: 0, top: 0, width: 200, height: 300 }, false);
  assert.equal(topRight.rotateX, 3.2);
  assert.equal(topRight.rotateY, 3.2);
  assert.equal(topRight.glowX, 100);
  assert.equal(topRight.glowY, 0);
});

test('getAtelierToastTokens returns theme-matched luxury surfaces', () => {
  const light = getAtelierToastTokens('light');
  const dark = getAtelierToastTokens('dark');
  assert.equal(light.background, '#FFFDF9');
  assert.equal(light.accent, '#70263D');
  assert.equal(dark.background, '#2C2025');
  assert.equal(dark.accent, '#D99CAD');
});

test('getHeartWaveMotion uses unhurried 980ms duration and cubic-bezier(0.22, 1, 0.36, 1) curve', () => {
  const spec = getHeartWaveMotion(false);
  assert.equal(spec.enabled, true);
  assert.equal(spec.durationSec, HEART_WAVE_DURATION_SEC);
  assert.ok(spec.durationSec >= 0.85 && spec.durationSec <= 1.1);
  assert.deepEqual(spec.ease, [0.22, 1, 0.36, 1]);
  assert.equal(spec.waveAnimate.scale, 16.5);
  assert.equal(spec.waveAnimate.opacity[spec.waveAnimate.opacity.length - 1], 0);
  assert.equal(spec.borderOpacityKeyframes[spec.borderOpacityKeyframes.length - 1], 0);

  const reduced = getHeartWaveMotion(true);
  assert.equal(reduced.enabled, false);
  assert.equal(reduced.durationSec, 0);
});


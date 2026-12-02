import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatHeroLookCounter,
  getHeroLookTransitionMs,
  HERO_LOOK_IDS,
  HERO_LOOK_REDUCED_MOTION_MS,
  HERO_LOOK_TRANSITION_MS,
  HERO_MASCOT_COOLDOWN_MS,
  shouldPauseMascotForHero,
  stepHeroLookIndex,
} from './hero-editorial';

test('HERO_LOOK_IDS covers formal, evening, casual, homewear, and modest looks', () => {
  assert.deepEqual(HERO_LOOK_IDS, [
    'formal',
    'evening',
    'casual',
    'homewear',
    'modest',
  ]);
});

test('stepHeroLookIndex advances and wraps cleanly across boundaries', () => {
  assert.equal(stepHeroLookIndex(0, 1, 5), 1);
  assert.equal(stepHeroLookIndex(4, 1, 5), 0);
  assert.equal(stepHeroLookIndex(0, -1, 5), 4);
  assert.equal(stepHeroLookIndex(2, -1, 5), 1);
  assert.equal(stepHeroLookIndex(0, 1, 0), 0);
});

test('getHeroLookTransitionMs keeps lookbook fade smooth and respects reduced motion', () => {
  assert.equal(getHeroLookTransitionMs(false), HERO_LOOK_TRANSITION_MS);
  assert.equal(getHeroLookTransitionMs(true), HERO_LOOK_REDUCED_MOTION_MS);
});

test('formatHeroLookCounter formats editorial zero-padded slide counter', () => {
  assert.equal(formatHeroLookCounter(0, 5), '01 / 05');
  assert.equal(formatHeroLookCounter(4, 5), '05 / 05');
});

test('shouldPauseMascotForHero holds mascot calm during interaction and cooldown', () => {
  assert.equal(shouldPauseMascotForHero(true, null, 1000), true);
  assert.equal(shouldPauseMascotForHero(false, 1000, 1200), true);
  assert.equal(
    shouldPauseMascotForHero(false, 1000, 1000 + HERO_MASCOT_COOLDOWN_MS - 1),
    true
  );
  assert.equal(
    shouldPauseMascotForHero(false, 1000, 1000 + HERO_MASCOT_COOLDOWN_MS),
    false
  );
});

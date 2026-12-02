import test from 'node:test';
import assert from 'node:assert/strict';
import { getTopNavItemsForRole } from './catalog-logic';
import {
  buildPillLiftKeyframes,
  getActiveTopNavKey,
  resolvePillTransitionPlan,
  TOP_NAV_PILL_LIFT_TRANSITION,
  TOP_NAV_PILL_SPRING,
} from './top-nav-pill';

test('getActiveTopNavKey maps main views, womens sub-tabs, and off-bar views cleanly', () => {
  const guestNav = getTopNavItemsForRole('guest');
  assert.equal(getActiveTopNavKey('home', 'all', guestNav), 'main:home');
  assert.equal(getActiveTopNavKey('stores', 'all', guestNav), 'main:stores');
  assert.equal(getActiveTopNavKey('womens', 'dresses', guestNav), 'womens:dresses');
  assert.equal(getActiveTopNavKey('favorites', 'all', guestNav), null);
  assert.equal(getActiveTopNavKey('purchases', 'all', guestNav), null);
  assert.equal(getActiveTopNavKey('account', 'all', guestNav), null);

  const ownerNav = getTopNavItemsForRole('store_owner');
  assert.equal(getActiveTopNavKey('my-store', 'all', ownerNav), 'main:my-store');
});

test('resolvePillTransitionPlan triggers slide & raised lift only on tab switches when motion is enabled', () => {
  assert.deepEqual(
    resolvePillTransitionPlan({ previousKey: null, nextKey: 'main:home', reducedMotion: false }),
    { shouldAnimateSlide: false, shouldLift: false }
  );

  assert.deepEqual(
    resolvePillTransitionPlan({ previousKey: 'main:home', nextKey: 'main:home', reducedMotion: false }),
    { shouldAnimateSlide: false, shouldLift: false }
  );

  assert.deepEqual(
    resolvePillTransitionPlan({ previousKey: 'main:home', nextKey: 'main:stores', reducedMotion: false }),
    { shouldAnimateSlide: true, shouldLift: true }
  );

  assert.deepEqual(
    resolvePillTransitionPlan({ previousKey: 'main:home', nextKey: 'main:stores', reducedMotion: true }),
    { shouldAnimateSlide: false, shouldLift: false }
  );
});

test('buildPillLiftKeyframes preserves current mid-flight lift and settles cleanly', () => {
  assert.deepEqual(buildPillLiftKeyframes(0, 1), {
    y: [0, -2, 0],
    scale: [1, 1.05, 1],
  });
  assert.deepEqual(buildPillLiftKeyframes(-1.2, 1.03), {
    y: [-1.2, -2, 0],
    scale: [1.03, 1.05, 1],
  });
});

test('spring physics parameters target ~350-550ms soft settling with subtle overshoot', () => {
  const { stiffness, damping, mass } = TOP_NAV_PILL_SPRING;
  const omegaN = Math.sqrt(stiffness / mass);
  const criticalDamping = 2 * mass * omegaN;
  const dampingRatio = damping / criticalDamping;

  assert.ok(dampingRatio > 0.65 && dampingRatio < 0.85, `Expected subtle underdamped spring, got ${dampingRatio}`);
  assert.ok(TOP_NAV_PILL_LIFT_TRANSITION.duration >= 0.35 && TOP_NAV_PILL_LIFT_TRANSITION.duration <= 0.55);
});

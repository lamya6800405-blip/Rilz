import assert from 'node:assert/strict';
import test from 'node:test';
import { SEED_PRODUCTS, SEED_STORES } from './seed-data';
import {
  canTriggerStoreStripCard,
  computeStoreFlyFrame,
  computeStorePreviewTargetLayout,
  getHorizontalStripStores,
  getStoreFlyTiming,
  getStorePreviewHighlights,
  type StoreFlyOrigin,
} from './stores-strip';

test('getHorizontalStripStores returns only published stores preserving platform order', () => {
  const customDraft = {
    ...SEED_STORES[0],
    id: 'store-draft-1',
    status: 'pending' as const,
  };
  const customSuspended = {
    ...SEED_STORES[1],
    id: 'store-suspended-1',
    status: 'suspended' as unknown as (typeof SEED_STORES)[number]['status'],
  };
  const customPublished = {
    ...SEED_STORES[0],
    id: 'store-custom-published',
    status: 'published' as const,
  };

  const result = getHorizontalStripStores([
    customPublished,
    customDraft,
    ...SEED_STORES,
    customSuspended,
  ]);

  assert.equal(result.length, SEED_STORES.length + 1);
  assert.equal(result[0].id, 'store-custom-published');
  assert.ok(result.every((s) => s.status === 'published'));
});

test('getStorePreviewHighlights returns store products prioritizing bestsellers and exclusives', () => {
  const lumiereHighlights = getStorePreviewHighlights('store-lumiere', SEED_PRODUCTS, 3);
  assert.ok(lumiereHighlights.length > 0 && lumiereHighlights.length <= 3);
  assert.ok(lumiereHighlights.every((p) => p.storeId === 'store-lumiere'));
});

test('canTriggerStoreStripCard prevents duplicate launches while flying', () => {
  assert.equal(canTriggerStoreStripCard('closed'), true);
  assert.equal(canTriggerStoreStripCard('opening'), false);
  assert.equal(canTriggerStoreStripCard('open'), false);
  assert.equal(canTriggerStoreStripCard('closing'), false);
});

test('computeStorePreviewTargetLayout centers expanded preview across desktop and mobile viewports', () => {
  const desktop = computeStorePreviewTargetLayout(1440, 900);
  assert.equal(desktop.cardRect.width, 860);
  assert.equal(desktop.cardRect.height, 670);
  assert.equal(desktop.cardRect.left, (1440 - 860) / 2);
  assert.equal(desktop.cardRect.top, (900 - 670) / 2);
  assert.equal(desktop.coverRect.width, 860);
  assert.ok(desktop.coverRect.height >= 190 && desktop.coverRect.height <= 230);

  const mobile = computeStorePreviewTargetLayout(390, 844);
  assert.equal(mobile.cardRect.width, 390 - 28);
  assert.ok(mobile.cardRect.left >= 14);
  assert.ok(mobile.cardRect.top >= 14);
  assert.equal(mobile.cardRect.left * 2 + mobile.cardRect.width, 390);
});

test('computeStoreFlyFrame seamlessly interpolates from origin card to center and back', () => {
  const origin: StoreFlyOrigin = {
    storeId: 'store-lumiere',
    cardRect: { left: 40, top: 520, width: 340, height: 340 },
    coverRect: { left: 40, top: 520, width: 340, height: 196 },
    cardRadius: 28,
    coverTopRadius: 28,
    coverBottomRadius: 0,
    coverSrc: '/cover.jpg',
    scrollX: 0,
    scrollY: 320,
  };
  const target = computeStorePreviewTargetLayout(1440, 900);

  const start = computeStoreFlyFrame(origin, target, 0, false);
  assert.deepEqual(start.cardRect, origin.cardRect);
  assert.equal(start.cardRadius, 28);
  assert.equal(start.backdropOpacity, 0);
  assert.equal(start.cardChromeOpacity, 1);
  assert.equal(start.expandedOpacity, 0);

  const mid = computeStoreFlyFrame(origin, target, 0.5, false);
  assert.ok(mid.cardRect.width > origin.cardRect.width && mid.cardRect.width < target.cardRect.width);
  assert.ok(mid.cardRect.left > origin.cardRect.left && mid.cardRect.left < target.cardRect.left);
  assert.ok(mid.backdropOpacity > 0.5);
  assert.ok(mid.expandedOpacity > 0 && mid.expandedOpacity < 1);

  const end = computeStoreFlyFrame(origin, target, 1, false);
  assert.deepEqual(end.cardRect, target.cardRect);
  assert.equal(end.cardRadius, target.cardRadius);
  assert.equal(end.backdropOpacity, 1);
  assert.equal(end.cardChromeOpacity, 0);
  assert.equal(end.expandedOpacity, 1);
});

test('computeStoreFlyFrame respects reducedMotion and fallback without origin', () => {
  const target = computeStorePreviewTargetLayout(1280, 800);
  const timing = getStoreFlyTiming(1280, true);
  assert.ok(timing.openDurationMs <= 200);
  assert.ok(timing.closeDurationMs <= 200);

  const reducedMid = computeStoreFlyFrame(null, target, 0.5, true);
  assert.equal(reducedMid.cardChromeOpacity, 0);
  assert.ok(reducedMid.cardRect.width > target.cardRect.width * 0.95);
  assert.ok(reducedMid.expandedOpacity > 0.5);
});

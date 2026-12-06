import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_RILZ_REELS,
  buildCustomRilzReel,
  canUserAddRilzVideo,
  computeProgressPercent,
  cycleReelIndex,
  filterReelsByFeedTab,
  formatCompactCount,
  normalizeReelHashtags,
  toggleIdInList,
  validateNewReelInput,
  validateReelComment,
} from './rilz-videos';
import { SEED_PRODUCTS, SEED_STORES } from './seed-data';

test('all seed RILZ reels reference valid seed stores and products', () => {
  const storeIds = new Set(SEED_STORES.map((s) => s.id));
  const productIds = new Set(SEED_PRODUCTS.map((p) => p.id));

  assert.ok(SEED_RILZ_REELS.length >= 4);
  for (const reel of SEED_RILZ_REELS) {
    assert.ok(storeIds.has(reel.storeId), `Missing store ${reel.storeId}`);
    assert.ok(productIds.has(reel.productId), `Missing product ${reel.productId}`);
  }
});

test('filterReelsByFeedTab handles for_you, following, and latest ordering', () => {
  const all = filterReelsByFeedTab(SEED_RILZ_REELS, 'for_you', []);
  assert.equal(all.length, SEED_RILZ_REELS.length);

  const emptyFollowing = filterReelsByFeedTab(SEED_RILZ_REELS, 'following', []);
  assert.equal(emptyFollowing.length, 0);

  const lumiereFollowing = filterReelsByFeedTab(SEED_RILZ_REELS, 'following', ['store-lumiere']);
  assert.ok(lumiereFollowing.length > 0);
  assert.ok(lumiereFollowing.every((r) => r.storeId === 'store-lumiere'));

  const latest = filterReelsByFeedTab(SEED_RILZ_REELS, 'latest', []);
  assert.equal(latest.length, SEED_RILZ_REELS.length);
  for (let i = 1; i < latest.length; i += 1) {
    assert.ok(latest[i - 1].publishedOrder >= latest[i].publishedOrder);
  }
});

test('cycleReelIndex wraps smoothly in both directions and handles empty lists', () => {
  assert.equal(cycleReelIndex(0, 1, 6), 1);
  assert.equal(cycleReelIndex(5, 1, 6), 0);
  assert.equal(cycleReelIndex(0, -1, 6), 5);
  assert.equal(cycleReelIndex(2, -1, 6), 1);
  assert.equal(cycleReelIndex(0, 1, 0), 0);
});

test('toggleIdInList adds and removes IDs cleanly', () => {
  assert.deepEqual(toggleIdInList([], 'reel-1'), ['reel-1']);
  assert.deepEqual(toggleIdInList(['reel-1', 'reel-2'], 'reel-1'), ['reel-2']);
});

test('formatCompactCount formats thousands, millions, and sub-thousand totals cleanly', () => {
  assert.equal(formatCompactCount(842), '842');
  assert.equal(formatCompactCount(14299), '14.2K');
  assert.equal(formatCompactCount(14300), '14.3K');
  assert.equal(formatCompactCount(1000), '1K');
  assert.equal(formatCompactCount(1250000), '1.2M');
});

test('validateReelComment rejects blank and overly long comments', () => {
  assert.deepEqual(validateReelComment('   '), {
    valid: false,
    trimmed: '',
    reason: 'empty',
  });
  const longText = 'a'.repeat(241);
  assert.deepEqual(validateReelComment(longText), {
    valid: false,
    trimmed: longText,
    reason: 'too_long',
  });
  assert.deepEqual(validateReelComment('  Silk movement is timeless!  '), {
    valid: true,
    trimmed: 'Silk movement is timeless!',
  });
});

test('computeProgressPercent clamps progress within 0 to 100', () => {
  assert.equal(computeProgressPercent(0, 18), 0);
  assert.equal(computeProgressPercent(9, 18), 50);
  assert.equal(computeProgressPercent(25, 18), 100);
  assert.equal(computeProgressPercent(5, 0), 0);
});

test('canUserAddRilzVideo grants access exclusively to store owners', () => {
  assert.equal(canUserAddRilzVideo('store_owner'), true);
  assert.equal(canUserAddRilzVideo('guest'), false);
  assert.equal(canUserAddRilzVideo('customer'), false);
  assert.equal(canUserAddRilzVideo('admin'), false);
});

test('validateNewReelInput enforces role, video source, caption, and product linkage', () => {
  assert.deepEqual(
    validateNewReelInput({
      role: 'customer',
      videoUrl: 'blob:http://localhost:3000/abc',
      caption: 'Silk drape preview',
      productId: 'prod-1',
      storeId: 'store-lumiere',
    }),
    { valid: false, errorKey: 'unauthorized' }
  );

  assert.deepEqual(
    validateNewReelInput({
      role: 'store_owner',
      videoUrl: '   ',
      caption: 'Silk drape preview',
      productId: 'prod-1',
      storeId: 'store-lumiere',
    }),
    { valid: false, errorKey: 'missing_video' }
  );

  assert.deepEqual(
    validateNewReelInput({
      role: 'store_owner',
      videoUrl: 'not-a-valid-url',
      caption: 'Silk drape preview',
      productId: 'prod-1',
      storeId: 'store-lumiere',
    }),
    { valid: false, errorKey: 'invalid_video_url' }
  );

  assert.deepEqual(
    validateNewReelInput({
      role: 'store_owner',
      videoUrl: 'https://cdn.example.com/atelier.mp4',
      caption: 'Hi',
      productId: 'prod-1',
      storeId: 'store-lumiere',
    }),
    { valid: false, errorKey: 'missing_caption' }
  );

  assert.deepEqual(
    validateNewReelInput({
      role: 'store_owner',
      videoUrl: 'blob:http://localhost:3000/reel-1',
      caption: 'Parisian draped silk evening walk',
      productId: 'prod-1',
      storeId: 'store-lumiere',
    }),
    { valid: true }
  );
});

test('normalizeReelHashtags and buildCustomRilzReel produce clean latest-first reel records', () => {
  assert.deepEqual(normalizeReelHashtags('Silk, #Couture  silk, EveningGown'), [
    '#Silk',
    '#Couture',
    '#EveningGown',
  ]);

  const reel = buildCustomRilzReel({
    store: SEED_STORES[0],
    product: SEED_PRODUCTS[0],
    videoUrl: 'blob:http://localhost:3000/demo-video',
    caption: 'Runway backstage preview',
    hashtagsRaw: 'Atelier Silk',
    durationSeconds: 22.4,
  });

  assert.equal(reel.storeId, SEED_STORES[0].id);
  assert.equal(reel.productId, SEED_PRODUCTS[0].id);
  assert.equal(reel.customVideoUrl, 'blob:http://localhost:3000/demo-video');
  assert.deepEqual(reel.hashtags, ['#Atelier', '#Silk']);
  assert.equal(reel.durationSeconds, 22);
  assert.ok(reel.publishedOrder > SEED_RILZ_REELS[1].publishedOrder);
});

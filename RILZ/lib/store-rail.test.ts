import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS } from './seed-data';
import {
  addProductToStoreRail,
  buildDefaultStoreRailItems,
  computeRailScrollBoundaries,
  computeRailStepDelta,
  getAvailableRailCollectionTags,
  getEffectiveStoreRailConfig,
  normalizeStoreRailItems,
  removeProductFromStoreRail,
  reorderStoreRailItems,
  resolveStoreRailDisplayItems,
  sanitizePersistedStoreRailMap,
  toggleStoreRailItemEnabled,
  updateStoreRailItemTag,
} from './store-rail';
import type { Product, StoreAtelierRailItem } from './types';

test('buildDefaultStoreRailItems strictly scopes to the target store products', () => {
  const lumiereRail = buildDefaultStoreRailItems('store-lumiere', SEED_PRODUCTS);
  assert.deepEqual(
    lumiereRail.map((i) => i.productId),
    ['prod-1', 'prod-3', 'prod-6', 'prod-18', 'prod-23', 'prod-28']
  );
  assert.ok(lumiereRail.every((i) => i.enabled));

  const nourRail = buildDefaultStoreRailItems('store-nour-atelier', SEED_PRODUCTS);
  assert.deepEqual(
    nourRail.map((i) => i.productId),
    ['prod-2', 'prod-11']
  );
});

test('normalizeStoreRailItems removes cross-store and deleted product IDs without duplicating', () => {
  const raw: StoreAtelierRailItem[] = [
    { productId: 'prod-2', enabled: true, order: 0 }, // belongs to store-nour-atelier, not store-lumiere
    { productId: 'prod-3', enabled: true, order: 1 },
    { productId: 'prod-missing', enabled: true, order: 2 },
    { productId: 'prod-3', enabled: false, order: 3 }, // duplicate
    { productId: 'prod-1', enabled: true, order: 4 },
  ];

  const normalized = normalizeStoreRailItems('store-lumiere', raw, SEED_PRODUCTS);
  assert.deepEqual(normalized, [
    { productId: 'prod-3', enabled: true, order: 0 },
    { productId: 'prod-1', enabled: true, order: 1 },
  ]);
});

test('resolveStoreRailDisplayItems reflects live product price/availability updates and sequential numbering', () => {
  const modifiedProducts: Product[] = SEED_PRODUCTS.map((p) => {
    if (p.id === 'prod-3') return { ...p, price: 299 };
    if (p.id === 'prod-6') {
      return {
        ...p,
        stock: 0,
        variants: p.variants?.map((v) => ({ ...v, stock: 0 })),
      };
    }
    return p;
  });

  const savedConfig: StoreAtelierRailItem[] = [
    { productId: 'prod-6', enabled: true, order: 0, collectionTag: 'evening' },
    { productId: 'prod-1', enabled: false, order: 1, collectionTag: 'evening' },
    { productId: 'prod-3', enabled: true, order: 2, collectionTag: 'casual' },
  ];

  const displayAll = resolveStoreRailDisplayItems({
    storeId: 'store-lumiere',
    allProducts: modifiedProducts,
    savedConfig,
  });

  assert.equal(displayAll.length, 2);
  assert.equal(displayAll[0].product.id, 'prod-6');
  assert.equal(displayAll[0].formattedIndex, '01');
  assert.equal(displayAll[0].isAvailable, false);
  assert.equal(displayAll[1].product.id, 'prod-3');
  assert.equal(displayAll[1].formattedIndex, '02');
  assert.equal(displayAll[1].livePrice, 299);
  assert.equal(displayAll[1].isAvailable, true);

  const displayFiltered = resolveStoreRailDisplayItems({
    storeId: 'store-lumiere',
    allProducts: modifiedProducts,
    savedConfig,
    activeCollectionTag: 'casual',
  });
  assert.equal(displayFiltered.length, 1);
  assert.equal(displayFiltered[0].product.id, 'prod-3');
  assert.equal(displayFiltered[0].formattedIndex, '01');
});

test('reorder, add, remove, toggle, and tag updates preserve catalog isolation and sequential order', () => {
  const initial = buildDefaultStoreRailItems('store-lumiere', SEED_PRODUCTS);
  // Move prod-6 (index 2) to index 0
  const reordered = reorderStoreRailItems(initial, 2, 0);
  assert.deepEqual(
    reordered.map((i) => [i.productId, i.order]),
    [
      ['prod-6', 0],
      ['prod-1', 1],
      ['prod-3', 2],
      ['prod-18', 3],
      ['prod-23', 4],
      ['prod-28', 5],
    ]
  );

  // Removing prod-1 from rail only removes it from config, not SEED_PRODUCTS
  const removed = removeProductFromStoreRail(reordered, 'prod-1');
  assert.deepEqual(
    removed.map((i) => i.productId),
    ['prod-6', 'prod-3', 'prod-18', 'prod-23', 'prod-28']
  );

  // Adding a cross-store product is rejected
  const crossStoreAdd = addProductToStoreRail({
    storeId: 'store-lumiere',
    productId: 'prod-2',
    items: removed,
    allProducts: SEED_PRODUCTS,
  });
  assert.deepEqual(
    crossStoreAdd.map((i) => i.productId),
    ['prod-6', 'prod-3', 'prod-18', 'prod-23', 'prod-28']
  );

  // Re-adding store's own product works
  const reAdded = addProductToStoreRail({
    storeId: 'store-lumiere',
    productId: 'prod-1',
    items: crossStoreAdd,
    allProducts: SEED_PRODUCTS,
    collectionTag: 'signature',
  });
  assert.deepEqual(
    reAdded.map((i) => i.productId),
    ['prod-6', 'prod-3', 'prod-18', 'prod-23', 'prod-28', 'prod-1']
  );
  assert.equal(reAdded[5].collectionTag, 'signature');

  const toggled = toggleStoreRailItemEnabled(reAdded, 'prod-6');
  assert.equal(toggled[0].enabled, false);

  const tagged = updateStoreRailItemTag(toggled, 'prod-3', 'atelier-edit');
  assert.equal(tagged[1].collectionTag, 'atelier-edit');

  const tags = getAvailableRailCollectionTags('store-lumiere', SEED_PRODUCTS, tagged);
  assert.deepEqual(tags, ['atelier-edit', 'signature']);
});

test('getEffectiveStoreRailConfig respects explicit empty saved array', () => {
  const emptyExplicit = getEffectiveStoreRailConfig('store-lumiere', SEED_PRODUCTS, []);
  assert.deepEqual(emptyExplicit, []);
});

test('computeRailScrollBoundaries handles LTR and negative-scroll RTL boundaries accurately', () => {
  // No overflow disables both buttons
  assert.deepEqual(
    computeRailScrollBoundaries({
      scrollLeft: 0,
      scrollWidth: 600,
      clientWidth: 600,
      isRtl: false,
    }),
    { canScrollLeft: false, canScrollRight: false, hasOverflow: false }
  );

  // LTR at start: left disabled, right enabled
  assert.deepEqual(
    computeRailScrollBoundaries({
      scrollLeft: 0,
      scrollWidth: 1200,
      clientWidth: 600,
      isRtl: false,
    }),
    { canScrollLeft: false, canScrollRight: true, hasOverflow: true }
  );

  // LTR at middle: both enabled
  assert.deepEqual(
    computeRailScrollBoundaries({
      scrollLeft: 250,
      scrollWidth: 1200,
      clientWidth: 600,
      isRtl: false,
    }),
    { canScrollLeft: true, canScrollRight: true, hasOverflow: true }
  );

  // LTR at end: left enabled, right disabled
  assert.deepEqual(
    computeRailScrollBoundaries({
      scrollLeft: 600,
      scrollWidth: 1200,
      clientWidth: 600,
      isRtl: false,
    }),
    { canScrollLeft: true, canScrollRight: false, hasOverflow: true }
  );

  // RTL at start (scrollLeft = 0 on rightmost edge): right disabled, left enabled
  assert.deepEqual(
    computeRailScrollBoundaries({
      scrollLeft: 0,
      scrollWidth: 1200,
      clientWidth: 600,
      isRtl: true,
    }),
    { canScrollLeft: true, canScrollRight: false, hasOverflow: true }
  );

  // RTL at end (scrollLeft = -600 on leftmost edge): left disabled, right enabled
  assert.deepEqual(
    computeRailScrollBoundaries({
      scrollLeft: -600,
      scrollWidth: 1200,
      clientWidth: 600,
      isRtl: true,
    }),
    { canScrollLeft: false, canScrollRight: true, hasOverflow: true }
  );

  assert.equal(computeRailStepDelta('left', 500) < 0, true);
  assert.equal(computeRailStepDelta('right', 500) > 0, true);
});

test('sanitizePersistedStoreRailMap filters corrupted entries and cross-store product leaks', () => {
  const sanitized = sanitizePersistedStoreRailMap(
    {
      'store-lumiere': [
        { productId: 'prod-3', enabled: true, order: 0, collectionTag: 'casual' },
        { productId: 'prod-2', enabled: true, order: 1 }, // cross-store leak
        { bad: true },
      ],
    },
    SEED_PRODUCTS
  );

  assert.deepEqual(sanitized['store-lumiere'], [
    { productId: 'prod-3', enabled: true, order: 0, collectionTag: 'casual' },
  ]);
});

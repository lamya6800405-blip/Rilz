import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_ORDERS, SEED_PRODUCTS, SEED_STORES } from './seed-data';
import {
  computeStoreModalOriginOffset,
  filterStoreCollectionProducts,
  getProductAtelierMedia,
  getQuickSizeOptions,
  getStoreAtelierProfile,
  getStoreCardEntranceDelayMs,
  getStoreCollectionTabs,
  resolveFashionColorHex,
} from './store-atelier';

test('each seed store resolves a unique atelier profile with distinct layout and story', () => {
  const layouts = new Set<string>();
  const monograms = new Set<string>();

  for (const store of SEED_STORES) {
    const profile = getStoreAtelierProfile(store);
    assert.ok(profile, `Expected atelier profile for ${store.id}`);
    layouts.add(profile.layoutVariant);
    monograms.add(profile.monogram);
    assert.ok(profile.brandStory.en.length > 20);
    assert.ok(profile.moodBoard.length >= 2);
  }

  assert.equal(layouts.size, SEED_STORES.length);
  assert.equal(monograms.size, SEED_STORES.length);
});

test('custom user-created stores without editorial content return null profile gracefully', () => {
  const customStore = {
    ...SEED_STORES[0],
    id: 'store-custom-1234',
    slug: 'custom-boutique',
  };
  assert.equal(getStoreAtelierProfile(customStore), null);
});

test('collection tabs & filtering derive bestsellers from real orders/badges and never invent exclusives', () => {
  // Nour Atelier has prod-2 with explicit Bestseller badge, 0 exclusives
  const nourProducts = SEED_PRODUCTS.filter((p) => p.storeId === 'store-nour-atelier');
  const nourTabs = getStoreCollectionTabs(nourProducts, SEED_ORDERS);
  assert.equal(nourTabs[0].id, 'all');
  assert.equal(nourTabs[0].count, 2);
  assert.equal(nourTabs[1].id, 'bestsellers');
  assert.equal(nourTabs[1].count, 1);
  assert.equal(nourTabs[2].id, 'exclusive');
  assert.equal(nourTabs[2].count, 0);

  const nourBestsellers = filterStoreCollectionProducts({
    storeProducts: nourProducts,
    orders: SEED_ORDERS,
    collectionId: 'bestsellers',
  });
  assert.deepEqual(
    nourBestsellers.map((p) => p.id),
    ['prod-2']
  );

  const nourExclusive = filterStoreCollectionProducts({
    storeProducts: nourProducts,
    orders: SEED_ORDERS,
    collectionId: 'exclusive',
  });
  assert.equal(nourExclusive.length, 0);

  // Maison Lumière has prod-1 in SEED_ORDERS -> qualifies as real bestseller; plus Evening & Dresses/Casual categories
  const lumiereProducts = SEED_PRODUCTS.filter((p) => p.storeId === 'store-lumiere');
  const lumiereTabs = getStoreCollectionTabs(lumiereProducts, SEED_ORDERS);
  assert.equal(lumiereTabs.find((t) => t.id === 'bestsellers')?.count, 1);
  assert.equal(lumiereTabs.find((t) => t.id === 'exclusive')?.count, 0);
  assert.ok(lumiereTabs.some((t) => t.id === 'wcat:evening'));
  assert.ok(lumiereTabs.some((t) => t.id === 'wcat:casual'));

  // Azur & Sol has 0 bestsellers initially, and real Summer + Winter seasonal tabs
  const azurProducts = SEED_PRODUCTS.filter((p) => p.storeId === 'store-azur-resort');
  const azurTabs = getStoreCollectionTabs(azurProducts, SEED_ORDERS);
  assert.equal(azurTabs.find((t) => t.id === 'bestsellers')?.count, 0);
  assert.equal(azurTabs.find((t) => t.id === 'season:summer')?.count, 1);
  assert.equal(azurTabs.find((t) => t.id === 'season:winter')?.count, 1);
});

test('quick size options preserve exact real product availability and order', () => {
  assert.deepEqual(getQuickSizeOptions(['L', 'XS', 'M']), ['XS', 'M', 'L']);
  assert.deepEqual(getQuickSizeOptions(['S', 'M', 'L', 'XL']), ['S', 'M', 'L', 'XL']);
  assert.deepEqual(getQuickSizeOptions(['Adjustable']), ['Adjustable']);
});

test('alternate and detail product assets only map when genuinely available', () => {
  const gown = SEED_PRODUCTS.find((p) => p.id === 'prod-1')!;
  const summerAbaya = SEED_PRODUCTS.find((p) => p.id === 'prod-11')!;
  const watch = SEED_PRODUCTS.find((p) => p.id === 'prod-7')!;
  const crown = SEED_PRODUCTS.find((p) => p.id === 'prod-10')!;
  assert.equal(getProductAtelierMedia(gown).detailImageKey, 'atelier_lumiere_silk_craft');
  assert.equal(getProductAtelierMedia(watch).primaryEditorialImageKey, 'atelier_aurelia_horology_craft');
  assert.equal(getProductAtelierMedia(crown).primaryEditorialImageKey, 'atelier_aurelia_crown_studio');
  assert.equal(getProductAtelierMedia(summerAbaya).alternateImageKey, undefined);
  assert.equal(getProductAtelierMedia(summerAbaya).detailImageKey, undefined);
});

test('swatch resolver, cascading entrance delay, and modal origin offset behave deterministically', () => {
  assert.equal(resolveFashionColorHex('Burgundy'), '#70263D');
  assert.equal(resolveFashionColorHex('Rose Pink'), '#E8B9C8');
  assert.equal(getStoreCardEntranceDelayMs(0, false), 0);
  assert.equal(getStoreCardEntranceDelayMs(3, false), 126);
  assert.equal(getStoreCardEntranceDelayMs(3, true), 0);

  const fallbackOffset = computeStoreModalOriginOffset({
    originRect: null,
    viewportWidth: 1440,
    viewportHeight: 900,
  });
  assert.deepEqual(fallbackOffset, { x: 0, y: 12, scale: 0.97 });

  const cornerOffset = computeStoreModalOriginOffset({
    originRect: { left: 40, top: 80, width: 220, height: 140 },
    viewportWidth: 1440,
    viewportHeight: 900,
  });
  assert.equal(cornerOffset.x, -36);
  assert.equal(cornerOffset.y, -28);
  assert.equal(cornerOffset.scale, 0.965);
});

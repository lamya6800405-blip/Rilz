import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canPerformProtectedAction,
  computeCartSummary,
  computeCheckoutInvoice,
  computePlatformRevenue,
  filterAccessoriesProducts,
  filterWomensProducts,
  getDefaultViewForRole,
  getTextDirection,
  getTopNavItemsForRole,
  searchMarketplace,
} from './catalog-logic';
import { SEED_PRODUCTS, SEED_STORES } from './seed-data';

test('role navigation enforces isolation between customer, store owner, and admin', () => {
  const customerNav = getTopNavItemsForRole('customer').map((i) => i.id);
  assert.equal(customerNav.includes('my-store'), false);
  assert.equal(customerNav.includes('admin-panel'), false);
  assert.equal(customerNav[0], 'home');

  const ownerNav = getTopNavItemsForRole('store_owner').map((i) => i.id);
  assert.equal(ownerNav[0], 'my-store');
  assert.equal(ownerNav.includes('admin-panel'), false);
  assert.equal(ownerNav[1], 'home');

  const adminNav = getTopNavItemsForRole('admin').map((i) => i.id);
  assert.equal(adminNav[0], 'admin-panel');
  assert.equal(adminNav.includes('my-store'), false);

  assert.equal(getDefaultViewForRole('store_owner'), 'my-store');
  assert.equal(getDefaultViewForRole('admin'), 'admin-panel');
  assert.equal(getDefaultViewForRole('customer'), 'home');
});

test('guest mode blocks protected actions while authenticated roles are permitted', () => {
  assert.equal(canPerformProtectedAction('guest'), false);
  assert.equal(canPerformProtectedAction('customer'), true);
  assert.equal(canPerformProtectedAction('store_owner'), true);
  assert.equal(canPerformProtectedAction('admin'), true);
});

test('womens filtering respects sub-tabs, seasonal exclusion, and price bounds', () => {
  const summerItems = filterWomensProducts(SEED_PRODUCTS, {
    subTab: 'all',
    season: 'summer',
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });
  assert.ok(summerItems.some((p) => p.id === 'prod-4'));
  assert.equal(summerItems.some((p) => p.season === 'winter'), false);

  const winterItems = filterWomensProducts(SEED_PRODUCTS, {
    subTab: 'all',
    season: 'winter',
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });
  assert.ok(winterItems.some((p) => p.id === 'prod-5'));
  assert.equal(winterItems.some((p) => p.season === 'summer'), false);

  const abayas = filterWomensProducts(SEED_PRODUCTS, {
    subTab: 'abayas',
    season: 'all',
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });
  assert.ok(abayas.length >= 2);
  assert.ok(abayas.every((p) => p.womensCategory === 'abayas'));
});

test('accessories filtering supports watch, necklace, earrings, crown, wreath, and detail text', () => {
  const crowns = filterAccessoriesProducts(SEED_PRODUCTS, {
    subTab: 'details',
    detailOption: 'crown',
    color: 'all',
    specifyDetails: '',
  });
  assert.equal(crowns.length, 1);
  assert.equal(crowns[0].accessoryCategory, 'crown');

  const pearlDetail = filterAccessoriesProducts(SEED_PRODUCTS, {
    subTab: 'all',
    detailOption: 'all',
    color: 'all',
    specifyDetails: 'pearl',
  });
  assert.ok(pearlDetail.length >= 3);

  const shaylaSummer = filterWomensProducts(SEED_PRODUCTS, {
    subTab: 'hijabs',
    hijabType: 'shayla',
    season: 'summer',
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });
  assert.ok(shaylaSummer.length >= 2);
  assert.ok(shaylaSummer.every((p) => p.womensCategory === 'hijabs' && p.productTypeId === 'shayla'));
  assert.equal(shaylaSummer.some((p) => p.season === 'winter'), false);

  const modalSilkHijabs = filterWomensProducts(SEED_PRODUCTS, {
    subTab: 'hijabs',
    hijabType: 'all',
    materialIds: ['modal', 'silk'],
    season: 'all',
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });
  assert.ok(modalSilkHijabs.some((p) => p.materialId === 'modal'));
  assert.ok(modalSilkHijabs.some((p) => p.materialId === 'silk'));

  const winterBootsRubber = filterAccessoriesProducts(SEED_PRODUCTS, {
    subTab: 'shoes',
    season: 'winter',
    shoeType: 'boots',
    soleMaterialId: 'rubber',
    size: '39',
    detailOption: 'all',
    color: 'all',
    specifyDetails: '',
  });
  assert.ok(winterBootsRubber.length >= 1);
  assert.ok(winterBootsRubber.every((p) => p.productTypeId === 'boots' && p.soleMaterialId === 'rubber'));

  const everydayBagsSaffiano = filterAccessoriesProducts(SEED_PRODUCTS, {
    subTab: 'bags',
    bagType: 'everyday_bags',
    materialIds: ['saffiano_leather', 'pebbled_caviar_leather'],
    detailOption: 'all',
    color: 'all',
    specifyDetails: '',
  });
  assert.ok(everydayBagsSaffiano.length >= 2);

  // Draft products must stay hidden from customer catalog filtering
  const withDraft = [
    ...SEED_PRODUCTS,
    { ...SEED_PRODUCTS[12], id: 'prod-draft-hidden', status: 'draft' as const },
  ];
  const visibleHijabs = filterWomensProducts(withDraft, {
    subTab: 'hijabs',
    season: 'all',
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });
  assert.equal(visibleHijabs.some((p) => p.id === 'prod-draft-hidden'), false);
});

test('cart calculation applies complimentary shipping over $250 and totals accurately', () => {
  const lowTotal = computeCartSummary(
    [{ productId: 'prod-9', quantity: 1, selectedColor: 'Champagne Gold', selectedSize: 'One Size' }],
    SEED_PRODUCTS
  );
  assert.equal(lowTotal.subtotal, 120);
  assert.equal(lowTotal.shipping, 18);
  assert.equal(lowTotal.total, 138);

  const freeShipping = computeCartSummary(
    [{ productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'M' }],
    SEED_PRODUCTS
  );
  assert.equal(freeShipping.subtotal, 420);
  assert.equal(freeShipping.shipping, 0);
  assert.equal(freeShipping.total, 420);
});

test('checkout invoice computes Subtotal - Discounts + Delivery Fee + Taxes accurately without double-counting', () => {
  const itemBelowThreshold = [
    { productId: 'prod-9', quantity: 1, selectedColor: 'Champagne Gold', selectedSize: 'One Size' },
  ];
  const standardInvoice = computeCheckoutInvoice({
    cart: itemBelowThreshold,
    products: SEED_PRODUCTS,
    address: '24 Avenue Montaigne, Paris',
    deliveryMethod: 'standard',
  });
  assert.equal(standardInvoice.subtotal, 120);
  assert.equal(standardInvoice.discount, 0);
  assert.equal(standardInvoice.deliveryFeeDetermined, true);
  assert.equal(standardInvoice.deliveryFee, 18);
  assert.equal(standardInvoice.taxAmount, 0);
  assert.equal(standardInvoice.finalTotal, 138);

  const expressInvoice = computeCheckoutInvoice({
    cart: [{ productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'M' }],
    products: SEED_PRODUCTS,
    address: '24 Avenue Montaigne, Paris',
    deliveryMethod: 'express',
    discount: 20,
  });
  assert.equal(expressInvoice.subtotal, 420);
  assert.equal(expressInvoice.discount, 20);
  assert.equal(expressInvoice.deliveryFee, 28);
  assert.equal(expressInvoice.finalTotal, 428);

  // Undetermined address must not fabricate a delivery fee
  const pendingAddress = computeCheckoutInvoice({
    cart: itemBelowThreshold,
    products: SEED_PRODUCTS,
    address: '   ',
    deliveryMethod: 'standard',
  });
  assert.equal(pendingAddress.deliveryFeeDetermined, false);
  assert.equal(pendingAddress.deliveryFee, 0);
  assert.equal(pendingAddress.finalTotal, 120);
});

test('language direction and marketplace search behave accurately', () => {
  assert.equal(getTextDirection('ar'), 'rtl');
  assert.equal(getTextDirection('fr'), 'ltr');
  assert.equal(getTextDirection('en'), 'ltr');

  const results = searchMarketplace(SEED_PRODUCTS, SEED_STORES, 'Abaya');
  assert.ok(results.products.length >= 2);
  assert.ok(results.stores.length >= 1);

  assert.ok(computePlatformRevenue(SEED_STORES) > 100000);
});

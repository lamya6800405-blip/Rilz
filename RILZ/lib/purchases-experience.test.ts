import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS, SEED_STORES } from './seed-data';
import { buildConfirmedOrder } from './order-confirmation';
import {
  bagSupportsSilkGarmentBag,
  buildPreCheckoutStylingSeed,
  getBagItemBounds,
  getStoreDisplayName,
  recommendStylingPiecesForBag,
  resolveBagTabSlideDirection,
  saveBagItemToFavorites,
  updateCartItemQuantityBounded,
} from './purchases-experience';
import type { CartItem } from './types';

test('getStoreDisplayName resolves localized store name from catalog stores without hardcoding', () => {
  const lumiereProduct = SEED_PRODUCTS[0];
  assert.equal(getStoreDisplayName(lumiereProduct, SEED_STORES, 'en'), 'Maison Lumière');
  assert.equal(getStoreDisplayName(lumiereProduct, SEED_STORES, 'ar'), 'دار لوميار');
});

test('bagSupportsSilkGarmentBag only returns true when all bag stores genuinely support silk garment bags', () => {
  const lumiereCart: CartItem[] = [
    { productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'S' },
  ];
  assert.equal(bagSupportsSilkGarmentBag(lumiereCart, SEED_PRODUCTS, SEED_STORES), true);

  const mixedCart: CartItem[] = [
    { productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'S' },
    { productId: 'prod-4', quantity: 1, selectedColor: 'Cerulean', selectedSize: 'M' },
  ];
  assert.equal(bagSupportsSilkGarmentBag(mixedCart, SEED_PRODUCTS, SEED_STORES), false);
  assert.equal(bagSupportsSilkGarmentBag([], SEED_PRODUCTS, SEED_STORES), false);
});

test('updateCartItemQuantityBounded enforces min=1 and real variant stock limits', () => {
  // prod-1 Rose Pink S has stock 1
  const initial: CartItem[] = [
    { productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'S' },
  ];
  const bounds = getBagItemBounds(initial[0], SEED_PRODUCTS[0], initial);
  assert.equal(bounds.canDecrease, false);
  assert.equal(bounds.canIncrease, false);

  const triedDecrease = updateCartItemQuantityBounded({
    cart: initial,
    products: SEED_PRODUCTS,
    productId: 'prod-1',
    color: 'Rose Pink',
    size: 'S',
    delta: -1,
  });
  assert.equal(triedDecrease[0].quantity, 1);

  const triedIncreaseOverStock = updateCartItemQuantityBounded({
    cart: initial,
    products: SEED_PRODUCTS,
    productId: 'prod-1',
    color: 'Rose Pink',
    size: 'S',
    delta: 1,
  });
  assert.equal(triedIncreaseOverStock[0].quantity, 1);

  // prod-4 Cerulean S has stock 4
  const multiStockCart: CartItem[] = [
    { productId: 'prod-4', quantity: 2, selectedColor: 'Cerulean', selectedSize: 'S' },
  ];
  const incremented = updateCartItemQuantityBounded({
    cart: multiStockCart,
    products: SEED_PRODUCTS,
    productId: 'prod-4',
    color: 'Cerulean',
    size: 'S',
    delta: 1,
  });
  assert.equal(incremented[0].quantity, 3);
});

test('saveBagItemToFavorites moves piece cleanly, prevents duplicate favorites, and blocks safely for guests', () => {
  const itemA: CartItem = { productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'S' };
  const itemB: CartItem = { productId: 'prod-1', quantity: 1, selectedColor: 'Champagne', selectedSize: 'M' };
  const cart = [itemA, itemB];

  // Guest blocked without losing cart
  const guestAttempt = saveBagItemToFavorites({
    item: itemA,
    role: 'guest',
    favorites: [],
    cart,
  });
  assert.equal(guestAttempt.allowed, false);
  assert.equal(guestAttempt.nextCart.length, 2);

  // Authenticated save adds once and removes only the exact variant from cart
  const firstSave = saveBagItemToFavorites({
    item: itemA,
    role: 'customer',
    favorites: ['prod-1'],
    cart,
  });
  assert.equal(firstSave.allowed, true);
  assert.deepEqual(firstSave.nextFavorites, ['prod-1']);
  assert.equal(firstSave.nextCart.length, 1);
  assert.equal(firstSave.nextCart[0].selectedColor, 'Champagne');
});

test('recommendStylingPiecesForBag & buildPreCheckoutStylingSeed suggest 2-3 in-stock complementary pieces', () => {
  const bag: CartItem[] = [
    { productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'S' },
  ];
  const recs = recommendStylingPiecesForBag({
    cart: bag,
    catalogProducts: SEED_PRODUCTS,
    limit: 3,
  });
  assert.equal(recs.length, 3);
  assert.ok(recs.every((r) => r.product.id !== 'prod-1'));
  assert.ok(recs.every((r) => r.product.id !== 'prod-12')); // Out of stock excluded
  assert.ok(recs.some((r) => r.product.department === 'accessories'));

  const seed = buildPreCheckoutStylingSeed({
    cart: bag,
    catalogProducts: SEED_PRODUCTS,
    language: 'ar',
    assistantName: 'Lina',
  });
  assert.ok(seed);
  assert.match(seed.introMessage, /أورور/);
  assert.equal(seed.recommendations.length, 3);
});

test('gift wrapping and personalized gift note persist cleanly onto confirmed Order', () => {
  const orderWithGift = buildConfirmedOrder({
    cart: [{ productId: 'prod-4', quantity: 1, selectedColor: 'Cerulean', selectedSize: 'S' }],
    products: SEED_PRODUCTS,
    address: '10 Rue Saint-Honore, Paris',
    paymentMethod: 'card',
    total: 193,
    giftWrapping: true,
    giftNote: 'Happy Anniversary!',
    now: 1700000001000,
    randomSuffix: 5511,
  });
  assert.ok(orderWithGift);
  assert.equal(orderWithGift.giftWrapping, true);
  assert.equal(orderWithGift.giftNote, 'Happy Anniversary!');

  const orderWithoutGift = buildConfirmedOrder({
    cart: [{ productId: 'prod-4', quantity: 1, selectedColor: 'Cerulean', selectedSize: 'S' }],
    products: SEED_PRODUCTS,
    address: '10 Rue Saint-Honore, Paris',
    paymentMethod: 'cod',
    total: 193,
    giftWrapping: false,
    giftNote: 'Should not persist when unchecked',
    now: 1700000001001,
    randomSuffix: 5512,
  });
  assert.ok(orderWithoutGift);
  assert.equal(orderWithoutGift.giftWrapping, undefined);
  assert.equal(orderWithoutGift.giftNote, undefined);
});

test('resolveBagTabSlideDirection handles LTR and RTL horizontal slide directions cleanly', () => {
  assert.equal(resolveBagTabSlideDirection('bag', 'orders', false), 1);
  assert.equal(resolveBagTabSlideDirection('orders', 'bag', false), -1);
  assert.equal(resolveBagTabSlideDirection('bag', 'orders', true), -1);
  assert.equal(resolveBagTabSlideDirection('orders', 'bag', true), 1);
});

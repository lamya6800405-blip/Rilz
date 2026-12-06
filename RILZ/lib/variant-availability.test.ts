import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS } from './seed-data';
import {
  analyzeProductAvailability,
  getColorOptionStatus,
  getSizeOptionStatus,
  hasDuplicateRestockSubscription,
  isVariantAvailable,
  pickInitialAvailableVariant,
  recommendSimilarPieces,
  validateRestockEmail,
} from './variant-availability';
import type { CartItem, Product, RestockSubscription } from './types';

test('analyzeProductAvailability distinguishes available, combination_unavailable, color_unavailable, size_unavailable, and product_out_of_stock', () => {
  const gown = SEED_PRODUCTS.find((p) => p.id === 'prod-1')!;
  const summerDress = SEED_PRODUCTS.find((p) => p.id === 'prod-4')!;
  const winterCoat = SEED_PRODUCTS.find((p) => p.id === 'prod-5')!;
  const outOfStockHalo = SEED_PRODUCTS.find((p) => p.id === 'prod-12')!;

  // 1. Available variant (Rose Pink / XS)
  const avail = analyzeProductAvailability(gown, 'Rose Pink', 'XS');
  assert.equal(avail.kind, 'available');
  assert.equal(avail.isSelectedAvailable, true);
  assert.equal(avail.selectedVariantStock, 2);

  // 2. Combination unavailable (Rose Pink / M is 0, while Rose Pink has XS/S and M exists in Champagne/Ivory)
  const comboOut = analyzeProductAvailability(gown, 'Rose Pink', 'M');
  assert.equal(comboOut.kind, 'combination_unavailable');
  assert.equal(comboOut.isSelectedAvailable, false);
  assert.deepEqual(comboOut.availableSizesForActiveColor, ['XS', 'S']);
  assert.deepEqual(comboOut.availableColorsForActiveSize, ['Champagne', 'Ivory']);

  // 3. Variant price and image update when selecting Champagne / M
  const champagneM = analyzeProductAvailability(gown, 'Champagne', 'M');
  assert.equal(champagneM.kind, 'available');
  assert.equal(champagneM.effectivePrice, 435);
  assert.equal(champagneM.effectiveImageKey, 'atelier_lumiere_silk_craft');

  // 4. Entire color unavailable (Ice Blue on prod-4 has 0 across all sizes)
  const colorOut = analyzeProductAvailability(summerDress, 'Ice Blue', 'S');
  assert.equal(colorOut.kind, 'color_unavailable');
  assert.equal(colorOut.isSelectedAvailable, false);
  assert.equal(colorOut.availableSizesForActiveColor.length, 0);

  // 5. Entire size unavailable across all colors (XL on prod-5)
  const sizeOut = analyzeProductAvailability(winterCoat, 'Burgundy', 'XL');
  assert.equal(sizeOut.kind, 'size_unavailable');
  assert.equal(sizeOut.isSelectedAvailable, false);
  assert.equal(sizeOut.availableColorsForActiveSize.length, 0);

  // 6. Product completely out of stock (prod-12)
  const allOut = analyzeProductAvailability(outOfStockHalo, 'Champagne Gold', 'Adjustable');
  assert.equal(allOut.kind, 'product_out_of_stock');
  assert.equal(allOut.totalProductStock, 0);
  assert.equal(allOut.availableCombinations.length, 0);
});

test('color and size option statuses do not falsely mark partially stocked options as globally unavailable', () => {
  const gown = SEED_PRODUCTS.find((p) => p.id === 'prod-1')!;
  const summerDress = SEED_PRODUCTS.find((p) => p.id === 'prod-4')!;
  const winterCoat = SEED_PRODUCTS.find((p) => p.id === 'prod-5')!;

  // Rose Pink has XS & S in stock, so it must NOT be marked globally out even when M is selected
  const rosePinkStatus = getColorOptionStatus(gown, 'Rose Pink', 'M');
  assert.equal(rosePinkStatus.hasAnyInStock, true);
  assert.equal(rosePinkStatus.isAvailableForSelectedSize, false);

  // M on gown is out in Rose Pink, but available in Champagne & Ivory
  const sizeMStatus = getSizeOptionStatus(gown, 'M', 'Rose Pink');
  assert.equal(sizeMStatus.hasAnyInStock, true);
  assert.equal(sizeMStatus.isAvailableForSelectedColor, false);

  // Ice Blue on summerDress is globally out across all sizes
  const iceBlueStatus = getColorOptionStatus(summerDress, 'Ice Blue', 'S');
  assert.equal(iceBlueStatus.hasAnyInStock, false);

  // XL on winterCoat is globally out across all colors
  const xlCoatStatus = getSizeOptionStatus(winterCoat, 'XL', 'Burgundy');
  assert.equal(xlCoatStatus.hasAnyInStock, false);
});

test('cart quantities synchronize against remaining variant stock and block overselling', () => {
  const gown = SEED_PRODUCTS.find((p) => p.id === 'prod-1')!;
  // Rose Pink / S has stock 1
  assert.equal(isVariantAvailable(gown, 'Rose Pink', 'S', []), true);
  const cartWithOne: CartItem[] = [
    { productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'S' },
  ];
  assert.equal(isVariantAvailable(gown, 'Rose Pink', 'S', cartWithOne), false);
});

test('custom products without variants fallback gracefully to product.stock', () => {
  const customOut: Product = {
    ...SEED_PRODUCTS[0],
    id: 'custom-out',
    variants: undefined,
    stock: 0,
  };
  assert.equal(analyzeProductAvailability(customOut, 'Rose Pink', 'S').kind, 'product_out_of_stock');

  const customIn: Product = {
    ...SEED_PRODUCTS[0],
    id: 'custom-in',
    variants: undefined,
    stock: 5,
  };
  assert.equal(analyzeProductAvailability(customIn, 'Rose Pink', 'M').kind, 'available');
});

test('pickInitialAvailableVariant selects first stocked variant when initial default is empty', () => {
  const gown = SEED_PRODUCTS.find((p) => p.id === 'prod-1')!;
  const picked = pickInitialAvailableVariant(gown);
  assert.equal(picked.color, 'Rose Pink');
  assert.equal(picked.size, 'XS');

  const summerDress = SEED_PRODUCTS.find((p) => p.id === 'prod-4')!;
  const explicit = pickInitialAvailableVariant(summerDress, 'Ice Blue', 'M');
  assert.deepEqual(explicit, { color: 'Ice Blue', size: 'M' });
});

test('recommendSimilarPieces strictly returns real in-stock pieces carrying the requested size', () => {
  const gown = SEED_PRODUCTS.find((p) => p.id === 'prod-1')!;
  const recs = recommendSimilarPieces({
    product: gown,
    selectedColor: 'Rose Pink',
    selectedSize: 'M',
    catalog: SEED_PRODUCTS,
  });

  assert.ok(recs.length >= 2 && recs.length <= 3);
  assert.ok(recs.every((r) => r.product.id !== gown.id));
  assert.ok(recs.every((r) => r.matchedSize === 'M' && r.availableStock > 0));
  // Céleste Blush Velvet Evening Dress (prod-6) carries Rose Pink in M with Haute Couture silk velvet
  assert.equal(recs[0].product.id, 'prod-6');

  // Out-of-stock prod-12 recommends real in-stock Adjustable headpiece (prod-10)
  const halo = SEED_PRODUCTS.find((p) => p.id === 'prod-12')!;
  const accRecs = recommendSimilarPieces({
    product: halo,
    selectedColor: 'Champagne Gold',
    selectedSize: 'Adjustable',
    catalog: SEED_PRODUCTS,
  });
  assert.ok(accRecs.some((r) => r.product.id === 'prod-10'));
  assert.ok(accRecs.every((r) => r.availableStock > 0));

  // Unstocked size returns empty list rather than fabricating recommendations
  const none = recommendSimilarPieces({
    product: gown,
    selectedColor: 'Rose Pink',
    selectedSize: 'XXXL',
    catalog: SEED_PRODUCTS,
  });
  assert.equal(none.length, 0);
});

test('validateRestockEmail and hasDuplicateRestockSubscription validate emails and prevent duplicates', () => {
  assert.equal(validateRestockEmail(''), false);
  assert.equal(validateRestockEmail('invalid-email'), false);
  assert.equal(validateRestockEmail('client@atelier.com'), true);

  const existing: RestockSubscription[] = [
    {
      id: 'sub-1',
      productId: 'prod-1',
      color: 'Rose Pink',
      size: 'M',
      email: 'Client@Atelier.com',
      userId: 'cust-1',
      createdAt: '2026-12-02T10:00:00Z',
    },
  ];

  assert.equal(
    hasDuplicateRestockSubscription(existing, {
      productId: 'prod-1',
      color: 'rose pink',
      size: 'm',
      email: 'client@atelier.com',
    }),
    true
  );
  assert.equal(
    hasDuplicateRestockSubscription(existing, {
      productId: 'prod-1',
      color: 'Rose Pink',
      size: 'L',
      email: 'client@atelier.com',
    }),
    false
  );
});

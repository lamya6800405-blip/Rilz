import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RAIL_GARMENTS,
  RAIL_SIZE_SCALE_MAP,
  RAIL_SWATCHES,
  buildFeColorMatrixValues,
  buildRailRecolorCacheKey,
  clampRailSwingAngle,
  computeHoverTilt,
  createInitialRailDetailState,
  formatRailCounter,
  getNextRailIndex,
  getOrderedSwatchesForGarment,
  getRailSizeScale,
  hexToRgb,
  recolorImageDataPixels,
  resolveRailGarmentImage,
} from './rail-data';

test('rail catalog contains exactly 8 curated womens garments with 5 swatch variants and 5 sizes each', () => {
  assert.equal(RAIL_GARMENTS.length, 8);
  assert.equal(RAIL_SWATCHES.length, 5);
  assert.ok(RAIL_SWATCHES.some((s) => s.id === 'crimson' && s.hex === '#C41E3A'));
  for (const g of RAIL_GARMENTS) {
    assert.ok(g.price > 0);
    assert.deepEqual(g.sizes, ['XS', 'S', 'M', 'L', 'XL']);
    for (const sw of RAIL_SWATCHES) {
      assert.ok(g.variants[sw.id].front.endsWith('-front.png'));
      assert.ok(g.variants[sw.id].back.endsWith('-back.png'));
    }
  }
});

test('getOrderedSwatchesForGarment puts each product default original swatch first', () => {
  const blouse = RAIL_GARMENTS[2]; // defaultSwatch: 'champagne'
  const orderedBlouse = getOrderedSwatchesForGarment(blouse);
  assert.equal(orderedBlouse[0].id, 'champagne');
  assert.equal(orderedBlouse.length, 5);

  const gown = RAIL_GARMENTS[0]; // defaultSwatch: 'rose'
  const orderedGown = getOrderedSwatchesForGarment(gown);
  assert.equal(orderedGown[0].id, 'rose');
  assert.equal(orderedGown.length, 5);
});

test('createInitialRailDetailState resets color to defaultSwatch, size to M, and view to front', () => {
  const gown = RAIL_GARMENTS[0];
  const abaya = RAIL_GARMENTS[1];
  assert.deepEqual(createInitialRailDetailState(gown), {
    selectedColor: 'rose',
    selectedSize: 'M',
    selectedView: 'front',
  });
  assert.deepEqual(createInitialRailDetailState(abaya), {
    selectedColor: 'champagne',
    selectedSize: 'M',
    selectedView: 'front',
  });
});

test('getRailSizeScale returns exact proportional hanger scales for XS..XL', () => {
  assert.deepEqual(RAIL_SIZE_SCALE_MAP, {
    XS: 0.86,
    S: 0.93,
    M: 1.0,
    L: 1.08,
    XL: 1.15,
  });
  assert.equal(getRailSizeScale('XS'), 0.86);
  assert.equal(getRailSizeScale('S'), 0.93);
  assert.equal(getRailSizeScale('M'), 1.0);
  assert.equal(getRailSizeScale('L'), 1.08);
  assert.equal(getRailSizeScale('XL'), 1.15);
  assert.equal(getRailSizeScale(null), 1.0);
});

test('recolorImageDataPixels recolors white & shaded pixels toward Crimson Red while preserving folds and alpha', () => {
  // 3 pixels: transparent (alpha=0), bright white highlight (240), shadow fold (120)
  const pixels = new Uint8ClampedArray([
    255, 255, 255, 0, // alpha < 10 -> must stay untouched
    240, 240, 240, 255, // highlight
    120, 120, 120, 200, // fold shadow (alpha=200 must stay 200)
  ]);
  const crimson = hexToRgb('#C41E3A'); // { r: 196, g: 30, b: 58 }
  recolorImageDataPixels(pixels, crimson);

  // Transparent pixel untouched
  assert.deepEqual(Array.from(pixels.slice(0, 4)), [255, 255, 255, 0]);
  // avgL = (240 + 120) / 2 = 180.
  // Highlight shade = clamp(240/180, 0.25, 1.25) = 1.25 -> round(196*1.25)=245, round(30*1.25)=38, round(58*1.25)=73
  assert.equal(pixels[4], 245);
  assert.equal(pixels[5], 38);
  assert.equal(pixels[6], 73);
  assert.equal(pixels[7], 255);
  // Fold shadow shade = clamp(120/180, 0.25, 1.25) = 0.6667 -> round(196*2/3)=131, round(30*2/3)=20, round(58*2/3)=39
  assert.equal(pixels[8], 131);
  assert.equal(pixels[9], 20);
  assert.equal(pixels[10], 39);
  assert.equal(pixels[11], 200);
});

test('buildRailRecolorCacheKey and buildFeColorMatrixValues produce expected formats', () => {
  assert.equal(
    buildRailRecolorCacheKey('rail-03', 'crimson', 'front'),
    'rail-03-crimson-front'
  );
  const matrix = buildFeColorMatrixValues('#C41E3A');
  const nums = matrix.split(/\s+/).map(Number);
  assert.equal(nums.length, 20);
  assert.deepEqual(nums.slice(15), [0, 0, 0, 1, 0]);
});

test('resolveRailGarmentImage resolves variants[color][view] and falls back safely when missing', () => {
  const gown = RAIL_GARMENTS[0];
  assert.equal(
    resolveRailGarmentImage(gown, 'rose', 'front'),
    '/assets/rail/01-gown-front.png'
  );
  assert.equal(
    resolveRailGarmentImage(gown, 'crimson', 'back'),
    '/assets/rail/01-gown-back.png'
  );

  // Missing variant falls back cleanly to default image so garment never disappears
  const partialGarment = {
    ...gown,
    variants: {
      ...gown.variants,
      cerulean: undefined as unknown as { front: string; back: string },
    },
  };
  assert.equal(
    resolveRailGarmentImage(partialGarment, 'cerulean', 'front'),
    '/assets/rail/01-gown-front.png'
  );
});

test('formatRailCounter formats zero-padded 1-based counter strings', () => {
  assert.equal(formatRailCounter(0, 8), '01 / 08');
  assert.equal(formatRailCounter(2, 8), '03 / 08');
  assert.equal(formatRailCounter(7, 8), '08 / 08');
  assert.equal(formatRailCounter(99, 8), '08 / 08');
  assert.equal(formatRailCounter(-2, 8), '01 / 08');
});

test('clampRailSwingAngle bounds hanger swing to ±8 degrees based on drag velocity', () => {
  assert.equal(clampRailSwingAngle(0), 0);
  assert.equal(clampRailSwingAngle(10000), 8);
  assert.equal(clampRailSwingAngle(-10000), -8);
  assert.ok(clampRailSwingAngle(440) > 0 && clampRailSwingAngle(440) <= 8);
  assert.equal(clampRailSwingAngle(Number.NaN), 0);
});

test('computeHoverTilt maps normalized pointer offset smoothly within ±4 degrees', () => {
  assert.equal(computeHoverTilt(0), 0);
  assert.equal(computeHoverTilt(1), 4);
  assert.equal(computeHoverTilt(-1), -4);
  assert.equal(computeHoverTilt(2.5), 4);
  assert.equal(computeHoverTilt(-3), -4);
});

test('getNextRailIndex wraps seamlessly across all 8 garments', () => {
  assert.equal(getNextRailIndex(0, 'prev', 8), 7);
  assert.equal(getNextRailIndex(7, 'next', 8), 0);
  assert.equal(getNextRailIndex(2, 'next', 8), 3);
  assert.equal(getNextRailIndex(2, 'prev', 8), 1);
});

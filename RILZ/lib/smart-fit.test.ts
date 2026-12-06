import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS, SEED_STORES } from './seed-data';
import type { CustomerFitProfile, Product } from './types';
import {
  answerFitQuestion,
  cmToFtIn,
  cmToIn,
  ftInToCm,
  hasSavedFitMeasurements,
  hasSufficientFitInputs,
  inToCm,
  kgToLb,
  lbToKg,
  recommendProductFit,
  validateCustomerMeasurements,
} from './smart-fit';

function getProduct(id: string): Product {
  const p = SEED_PRODUCTS.find((item) => item.id === id);
  assert.ok(p, `Expected seed product ${id}`);
  return p;
}

function getStore(storeId: string) {
  return SEED_STORES.find((s) => s.id === storeId);
}

test('unit conversions round-trip accurately between metric and imperial units', () => {
  const ftIn = cmToFtIn(168);
  assert.equal(ftIn.feet, 5);
  assert.equal(ftIn.inches, 6);
  assert.ok(Math.abs(ftInToCm(5, 6) - 167.6) < 0.2);

  const lb = kgToLb(60);
  assert.ok(Math.abs(lb - 132.3) < 0.2);
  assert.ok(Math.abs(lbToKg(132.3) - 60) < 0.2);

  const inches = cmToIn(90);
  assert.ok(Math.abs(inches - 35.4) < 0.2);
  assert.ok(Math.abs(inToCm(35.4) - 89.9) < 0.2);
});

test('validateCustomerMeasurements flags unrealistic or negative inputs without fabricating fallback values', () => {
  const invalid = validateCustomerMeasurements({
    heightCm: 40,
    weightKg: -5,
    bustCm: 300,
    waistCm: 20,
    hipCm: 10,
    preferredFit: 'regular',
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.height);
  assert.ok(invalid.errors.weight);
  assert.ok(invalid.errors.bust);
  assert.ok(invalid.errors.waist);
  assert.ok(invalid.errors.hip);
  assert.equal(invalid.normalized.heightCm, undefined);
  assert.equal(invalid.normalized.weightKg, undefined);

  const partialValid = validateCustomerMeasurements({
    bustCm: 90,
    preferredFit: 'fitted',
  });
  assert.equal(partialValid.valid, true);
  assert.equal(partialValid.normalized.bustCm, 90);
  assert.equal(partialValid.normalized.heightCm, undefined);
});

test('privacy consent check strictly requires explicit opt-in consentSaved before treating profile as saved', () => {
  const unconsented: CustomerFitProfile = {
    heightCm: 165,
    weightKg: 60,
    preferredFit: 'regular',
    heightUnit: 'cm',
    weightUnit: 'kg',
    bodyUnit: 'cm',
    consentSaved: false,
    updatedAt: '2026-12-01T00:00:00.000Z',
  };
  assert.equal(hasSavedFitMeasurements(unconsented), false);

  const consentedEmpty: CustomerFitProfile = {
    preferredFit: 'regular',
    heightUnit: 'cm',
    weightUnit: 'kg',
    bodyUnit: 'cm',
    consentSaved: true,
    updatedAt: '2026-12-01T00:00:00.000Z',
  };
  assert.equal(hasSavedFitMeasurements(consentedEmpty), false);

  const consentedWithData: CustomerFitProfile = {
    ...unconsented,
    consentSaved: true,
  };
  assert.equal(hasSavedFitMeasurements(consentedWithData), true);
});

test('insufficient customer data returns null matchPercentage and asks honestly for more info', () => {
  const dress = getProduct('prod-1');
  assert.equal(hasSufficientFitInputs({ usualSize: 'M' }), false);

  const result = recommendProductFit({
    product: dress,
    store: getStore(dress.storeId),
    profile: { usualSize: 'M', preferredFit: 'regular' },
    selectedColor: 'Champagne',
  });

  assert.equal(result.status, 'insufficient_customer_data');
  assert.equal(result.recommendedSize, null);
  assert.equal(result.matchPercentage, null);
  assert.match(result.fitDescription.en, /more information/i);
});

test('missing garment sizingSpec or non-sized accessories never invent match percentages', () => {
  const dress = getProduct('prod-1');
  const unmeasuredCustom: Product = {
    ...dress,
    id: 'custom-unmeasured',
    sizingSpec: undefined,
  };
  const customResult = recommendProductFit({
    product: unmeasuredCustom,
    store: getStore(dress.storeId),
    profile: { heightCm: 166, weightKg: 60, preferredFit: 'regular' },
    selectedColor: 'Champagne',
  });
  assert.equal(customResult.status, 'insufficient_product_data');
  assert.equal(customResult.recommendedSize, null);
  assert.equal(customResult.matchPercentage, null);

  const watch = getProduct('prod-7');
  const watchResult = recommendProductFit({
    product: watch,
    store: getStore(watch.storeId),
    profile: { heightCm: 166, weightKg: 60, preferredFit: 'regular' },
    selectedColor: 'Rose Gold',
  });
  assert.equal(watchResult.status, 'non_sized_accessory');
  assert.equal(watchResult.recommendedSize, null);
  assert.equal(watchResult.matchPercentage, null);
});

test('same customer receives product-specific size recommendations across distinct garment silhouettes', () => {
  const eveningGown = getProduct('prod-1'); // tailored_french, fitted non-stretch
  const modestAbaya = getProduct('prod-2'); // relaxed_modest, oversized non-stretch
  const winterCoat = getProduct('prod-5'); // standard_european, structured non-stretch

  const shopperProfile: Partial<CustomerFitProfile> = {
    heightCm: 161,
    weightKg: 63,
    usualSize: 'M',
    preferredFit: 'regular',
    bustCm: 92,
    waistCm: 75,
    hipCm: 100,
  };

  const gownRec = recommendProductFit({
    product: eveningGown,
    store: getStore(eveningGown.storeId),
    profile: shopperProfile,
    selectedColor: 'Champagne',
  });
  const abayaRec = recommendProductFit({
    product: modestAbaya,
    store: getStore(modestAbaya.storeId),
    profile: shopperProfile,
    selectedColor: 'Champagne',
  });
  const coatRec = recommendProductFit({
    product: winterCoat,
    store: getStore(winterCoat.storeId),
    profile: shopperProfile,
    selectedColor: 'Burgundy',
  });

  assert.equal(gownRec.status, 'ready');
  assert.equal(abayaRec.status, 'ready');
  assert.equal(coatRec.status, 'ready');

  // Same shopper gets S on oversized modest abaya vs M/L on fitted silk gown and L on structured winter coat
  assert.equal(abayaRec.recommendedSize, 'S');
  assert.equal(coatRec.recommendedSize, 'L');
  assert.ok(gownRec.recommendedSize === 'M' || gownRec.recommendedSize === 'L');
  assert.notEqual(abayaRec.recommendedSize, coatRec.recommendedSize);

  assert.ok(typeof gownRec.matchPercentage === 'number' && gownRec.matchPercentage >= 70 && gownRec.matchPercentage <= 97);
  assert.ok(typeof abayaRec.matchPercentage === 'number');
  assert.ok(typeof coatRec.matchPercentage === 'number');
});

test('preferred fit setting shifts sizing recommendation when proportions sit on a size boundary', () => {
  const blazerSet = getProduct('prod-3'); // regular, non-stretch: S bust 85-89, M bust 89-93, L bust 94-99
  const baseProfile: Partial<CustomerFitProfile> = {
    heightCm: 167,
    weightKg: 63,
    bustCm: 90,
    waistCm: 72,
    hipCm: 98,
  };

  const fittedRec = recommendProductFit({
    product: blazerSet,
    store: getStore(blazerSet.storeId),
    profile: { ...baseProfile, preferredFit: 'fitted' },
    selectedColor: 'Ivory',
  });
  const looseRec = recommendProductFit({
    product: blazerSet,
    store: getStore(blazerSet.storeId),
    profile: { ...baseProfile, preferredFit: 'loose' },
    selectedColor: 'Ivory',
  });

  assert.equal(fittedRec.status, 'ready');
  assert.equal(looseRec.status, 'ready');
  const order = blazerSet.sizes;
  assert.ok(
    order.indexOf(looseRec.recommendedSize!) > order.indexOf(fittedRec.recommendedSize!),
    `Expected loose preference (${looseRec.recommendedSize}) to be larger than fitted (${fittedRec.recommendedSize})`
  );
});

test('live inventory check never recommends an unavailable size in selected color and returns purchasable alternative', () => {
  const eveningGown = getProduct('prod-1'); // Rose Pink: XS=2, S=1, M=0, L=0
  const rec = recommendProductFit({
    product: eveningGown,
    store: getStore(eveningGown.storeId),
    profile: {
      heightCm: 166,
      weightKg: 60,
      bustCm: 90,
      waistCm: 72,
      hipCm: 98,
      preferredFit: 'regular',
    },
    selectedColor: 'Rose Pink',
  });

  assert.equal(rec.idealSize, 'M');
  assert.equal(rec.status, 'alternative_for_stock');
  assert.equal(rec.recommendedSize, 'S');
  assert.ok(rec.availableInOtherShades.includes('Champagne'));
  assert.ok(rec.availabilityNote?.en.includes('S'));
});

test('cart reservation deducts remaining stock so MASA avoids recommending exhausted units', () => {
  const eveningGown = getProduct('prod-1'); // Rose Pink S has stock 1
  const rec = recommendProductFit({
    product: eveningGown,
    store: getStore(eveningGown.storeId),
    profile: {
      heightCm: 166,
      weightKg: 60,
      bustCm: 90,
      waistCm: 72,
      hipCm: 98,
      preferredFit: 'regular',
    },
    selectedColor: 'Rose Pink',
    cart: [
      { productId: 'prod-1', quantity: 1, selectedColor: 'Rose Pink', selectedSize: 'S' },
    ],
  });

  // Since S stock (1) is already in cart, only XS (stock 2) remains purchasable
  assert.equal(rec.status, 'alternative_for_stock');
  assert.equal(rec.recommendedSize, 'XS');
});

test('completely out-of-stock shade reports shade_unavailable without a purchasable size', () => {
  const summerDress = getProduct('prod-4'); // Ice Blue has 0 stock across all sizes
  const rec = recommendProductFit({
    product: summerDress,
    store: getStore(summerDress.storeId),
    profile: {
      heightCm: 166,
      weightKg: 60,
      bustCm: 90,
      waistCm: 72,
      preferredFit: 'regular',
    },
    selectedColor: 'Ice Blue',
  });

  assert.equal(rec.status, 'shade_unavailable');
  assert.equal(rec.recommendedSize, null);
  assert.ok(rec.idealSize);
  assert.ok(rec.availableInOtherShades.includes('Cerulean'));
});

test('answerFitQuestion answers fabric, waist, and size-comparison questions strictly from garment chart and refuses fabrication when missing', () => {
  const smockedDress = getProduct('prod-4');
  const rec = recommendProductFit({
    product: smockedDress,
    store: getStore(smockedDress.storeId),
    profile: {
      heightCm: 166,
      weightKg: 60,
      bustCm: 92,
      waistCm: 74,
      preferredFit: 'regular',
      bodyUnit: 'cm',
    },
    selectedColor: 'Cerulean',
  });

  const stretchAnsEn = answerFitQuestion({
    question: 'Does this fabric stretch?',
    product: smockedDress,
    recommendation: rec,
    profile: { waistCm: 74, bodyUnit: 'cm' },
    selectedColor: 'Cerulean',
    language: 'en',
  });
  assert.match(stretchAnsEn, /High stretch|smocked bodice/i);

  const waistAnsAr = answerFitQuestion({
    question: 'هل هو مريح عند الخصر؟',
    product: smockedDress,
    recommendation: rec,
    profile: { waistCm: 74, bodyUnit: 'cm' },
    selectedColor: 'Cerulean',
    language: 'ar',
  });
  assert.match(waistAnsAr, /الخصر/);

  const compareAnsFr = answerFitQuestion({
    question: 'Dois-je choisir M ou L ?',
    product: smockedDress,
    recommendation: rec,
    profile: { waistCm: 74, bodyUnit: 'cm' },
    selectedColor: 'Cerulean',
    language: 'fr',
  });
  assert.match(compareAnsFr, /M vs L/);

  // Product lacking sizingSpec must explicitly state it cannot verify details
  const unmeasured: Product = { ...smockedDress, sizingSpec: undefined };
  const honestMissing = answerFitQuestion({
    question: 'Does this fabric stretch?',
    product: unmeasured,
    recommendation: recommendProductFit({
      product: unmeasured,
      profile: { heightCm: 165, weightKg: 60, preferredFit: 'regular' },
      selectedColor: 'Cerulean',
    }),
    profile: null,
    selectedColor: 'Cerulean',
    language: 'en',
  });
  assert.match(honestMissing, /cannot verify/i);
});

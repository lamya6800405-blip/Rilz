import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAG_MATERIALS,
  BAG_TYPES,
  HIJAB_MATERIALS,
  HIJAB_TYPES,
  SHOE_MATERIALS,
  SHOE_TYPES,
  SOLE_MATERIALS,
  computeDiscountPercent,
  getLocalizedProductMaterialSummary,
  getMaterialDescriptor,
  getProductTypeDescriptor,
  getRecommendedStoresByCategory,
  getSoleMaterialDescriptor,
  requiresSoleMaterial,
} from './marketplace-taxonomy';
import type { Product, Store } from './types';

function makeStore(id: string, status: Store['status'] = 'published', rating = 4.8): Store {
  return {
    id,
    slug: id,
    name: { en: id, fr: id, ar: id },
    tagline: { en: 'Tagline', fr: 'Tagline', ar: 'وصف' },
    description: { en: 'Description', fr: 'Description', ar: 'وصف' },
    ownerName: 'Owner',
    ownerEmail: 'owner@example.com',
    accentColor: '#E8B9C8',
    bannerTone: '#FAF4EC',
    rating,
    followers: 100,
    monthlyRevenue: 1000,
    status,
    shippingPolicy: { en: 'Standard', fr: 'Standard', ar: 'قياسي' },
    returnPolicy: { en: '14 days', fr: '14 jours', ar: '14 يوماً' },
    coverImageKey: 'dress_silk_evening',
  };
}

function makeProduct(overrides: Partial<Product>): Product {
  return {
    id: 'p-1',
    storeId: 's-1',
    storeName: 'Store One',
    name: { en: 'Sample', fr: 'Exemple', ar: 'عينة' },
    description: {
      en: 'Detailed artisanal piece crafted in atelier.',
      fr: 'Pièce artisanale détaillée.',
      ar: 'قطعة حرفية مفصلة.',
    },
    department: 'womens',
    womensCategory: 'hijabs',
    productTypeId: 'shayla',
    materialId: 'modal',
    season: 'all-season',
    price: 55,
    colors: ['Warm Sand'],
    sizes: ['One Size'],
    material: { en: 'Modal', fr: 'Modal', ar: 'المودال' },
    style: { en: 'Modest', fr: 'Modeste', ar: 'محتشم' },
    length: 'standard',
    stock: 10,
    rating: 4.9,
    imageKey: 'hijab_modal_shayla',
    status: 'published',
    ...overrides,
  };
}

test('taxonomy exposes exact required types and materials across en, fr, and ar', () => {
  assert.equal(HIJAB_TYPES.length, 5);
  assert.equal(HIJAB_MATERIALS.length, 9);
  assert.equal(SHOE_TYPES.length, 3);
  assert.equal(SHOE_MATERIALS.length, 12);
  assert.equal(SOLE_MATERIALS.length, 3);
  assert.equal(BAG_TYPES.length, 3);
  assert.equal(BAG_MATERIALS.length, 14);

  const instant = getProductTypeDescriptor('instant_hijab');
  assert.equal(instant?.label.en, 'Instant / One-Piece Hijab');
  assert.equal(instant?.label.ar, 'الحجاب الجاهز / الفوري');

  const saffiano = getMaterialDescriptor('saffiano_leather', 'bags');
  assert.equal(saffiano?.groupId, 'natural_leather');
  assert.equal(saffiano?.label.fr, 'Cuir Saffiano');

  const eva = getSoleMaterialDescriptor('eva_foam');
  assert.equal(eva?.label.en, 'EVA Foam');
});

test('sole material applies exclusively to shoes', () => {
  assert.equal(requiresSoleMaterial('accessories', 'shoes'), true);
  assert.equal(requiresSoleMaterial('accessories', 'bags'), false);
  assert.equal(requiresSoleMaterial('womens', 'hijabs'), false);
});

test('computeDiscountPercent computes clean discount percentages only when discounted', () => {
  assert.equal(computeDiscountPercent(80, 100), 20);
  assert.equal(computeDiscountPercent(100, 100), null);
  assert.equal(computeDiscountPercent(100, undefined), null);
});

test('getLocalizedProductMaterialSummary resolves multi-material blends cleanly', () => {
  const blend = makeProduct({
    womensCategory: 'hijabs',
    materialId: 'silk',
    materialIds: ['silk', 'linen'],
  });
  assert.equal(getLocalizedProductMaterialSummary(blend, 'en'), 'Silk · Linen');
  assert.equal(getLocalizedProductMaterialSummary(blend, 'ar'), 'الحرير · الكتان');
});

test('getRecommendedStoresByCategory excludes empty, pending, and draft-only stores', () => {
  const stores = [
    makeStore('s-hijab-strong', 'published', 4.9),
    makeStore('s-hijab-draft-only', 'published', 5.0),
    makeStore('s-hijab-pending', 'pending', 5.0),
    makeStore('s-shoes-only', 'published', 4.8),
  ];

  const products = [
    makeProduct({ id: 'h1', storeId: 's-hijab-strong', stock: 8 }),
    makeProduct({ id: 'h2', storeId: 's-hijab-strong', productTypeId: 'khimar', materialId: 'crepe', stock: 4 }),
    makeProduct({ id: 'h-draft', storeId: 's-hijab-draft-only', status: 'draft' }),
    makeProduct({ id: 'h-pend', storeId: 's-hijab-pending', status: 'published' }),
    makeProduct({
      id: 'sh1',
      storeId: 's-shoes-only',
      department: 'accessories',
      womensCategory: undefined,
      accessoryCategory: 'shoes',
      productTypeId: 'heels',
      materialId: 'suede',
      soleMaterialId: 'rubber',
      imageKey: 'shoes_heels_flats',
    }),
  ];

  const hijabRecs = getRecommendedStoresByCategory(stores, products, 'hijabs');
  assert.equal(hijabRecs.length, 1);
  assert.equal(hijabRecs[0].store.id, 's-hijab-strong');
  assert.equal(hijabRecs[0].categoryProductCount, 2);

  const shoeRecs = getRecommendedStoresByCategory(stores, products, 'shoes');
  assert.equal(shoeRecs.length, 1);
  assert.equal(shoeRecs[0].store.id, 's-shoes-only');

  const bagRecs = getRecommendedStoresByCategory(stores, products, 'bags');
  assert.equal(bagRecs.length, 0);
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCreateStoreDraftStorageKey,
  buildPublishedStorePayload,
  checkStoreIdentityAvailability,
  computeStorePublishSummary,
  createInitialIdentityDraft,
  createInitialProductEditorDraft,
  generateStoreSlug,
  getAccessibleContrastTextColor,
  getCategoriesForDepartment,
  getSupportedSizesForDepartment,
  isValidSlugFormat,
  productToEditorDraft,
  removeDraftProduct,
  sanitizeRestoredDraftState,
  sanitizeSlugInput,
  upsertDraftProduct,
  validateImageUploadFile,
  validateProductDraft,
  validateStepOneIdentity,
} from './create-store';
import { SEED_STORES } from './seed-data';

describe('Create Store Studio — Pure Logic', () => {
  it('generates clean lowercase URL slugs and validates slug format', () => {
    assert.equal(generateStoreSlug('Maison Céleste!'), 'maison-celeste');
    assert.equal(generateStoreSlug('  Atelier   d’Or  '), 'atelier-d-or');
    assert.equal(sanitizeSlugInput('My Store 2026!!'), 'my-store-2026');

    assert.equal(isValidSlugFormat('atelier-celeste'), true);
    assert.equal(isValidSlugFormat('a'), false);
    assert.equal(isValidSlugFormat('-leading'), false);
    assert.equal(isValidSlugFormat('trailing-'), false);
    assert.equal(isValidSlugFormat('double--hyphen'), false);
  });

  it('checks real uniqueness against existing marketplace stores', () => {
    const clash = checkStoreIdentityAvailability('Maison Lumière', 'maison-lumiere', SEED_STORES);
    assert.equal(clash.nameAvailable, false);
    assert.equal(clash.slugAvailable, false);

    const unique = checkStoreIdentityAvailability('Maison Opaline', 'maison-opaline', SEED_STORES);
    assert.equal(unique.nameAvailable, true);
    assert.equal(unique.slugAvailable, true);
  });

  it('starts identity policies empty without inventing default promises and enforces required validation', () => {
    const initial = createInitialIdentityDraft();
    assert.equal(initial.shippingPolicy, '');
    assert.equal(initial.returnPolicy, '');

    const errors = validateStepOneIdentity(initial, SEED_STORES);
    assert.equal(errors.storeName, 'required');
    assert.equal(errors.slug, 'required');
    assert.equal(errors.tagline, 'required');
    assert.equal(errors.shippingPolicy, 'required');
    assert.equal(errors.returnPolicy, 'required');

    const validErrors = validateStepOneIdentity(
      {
        storeName: 'Maison Opaline',
        slug: 'maison-opaline',
        slugManuallyEdited: false,
        tagline: 'Sculpted silk silhouettes for quiet evenings',
        accentColor: '#70263D',
        logoUrl: '',
        shippingPolicy: 'Courier dispatch within 2 business days.',
        returnPolicy: 'Unworn returns accepted within 14 days.',
      },
      SEED_STORES
    );
    assert.deepEqual(validErrors, {});
  });

  it('filters categories and supported sizes strictly by department and category', () => {
    assert.deepEqual(getCategoriesForDepartment('womens'), [
      'dresses',
      'abayas',
      'hijabs',
      'casual',
      'evening',
    ]);
    assert.deepEqual(getCategoriesForDepartment('accessories'), [
      'shoes',
      'bags',
      'watch',
      'necklace',
      'earrings',
      'crown',
      'wreath',
    ]);
    assert.deepEqual(getSupportedSizesForDepartment('womens'), ['XS', 'S', 'M', 'L', 'XL']);
    assert.deepEqual(getSupportedSizesForDepartment('accessories'), [
      'One Size',
      'Adjustable',
      'S',
      'M',
    ]);
  });

  it('validates hijabs, shoes with sole material, and bags cleanly without leaking sole material onto bags', () => {
    const shoeQueue = upsertDraftProduct(
      [],
      {
        ...createInitialProductEditorDraft('accessories'),
        name: 'Velvet Winter Heel',
        price: '250',
        originalPrice: '310',
        stock: '8',
        status: 'draft',
        accessoryCategory: 'shoes',
        productTypeId: 'heels',
        materialId: 'velvet',
        materialIds: ['velvet'],
        soleMaterialId: 'eva_foam',
        sizes: ['37', '38', '39'],
      },
      'Maison Test'
    );
    assert.equal(shoeQueue[0].accessoryCategory, 'shoes');
    assert.equal(shoeQueue[0].soleMaterialId, 'eva_foam');
    assert.equal(shoeQueue[0].originalPrice, 310);
    assert.equal(shoeQueue[0].stock, 8);
    assert.equal(shoeQueue[0].status, 'draft');

    // Non-shoe bags must never store soleMaterialId even if leftover in draft state
    const bagQueue = upsertDraftProduct(
      [],
      {
        ...createInitialProductEditorDraft('accessories'),
        name: 'Saffiano Day Tote',
        price: '320',
        accessoryCategory: 'bags',
        productTypeId: 'everyday_bags',
        materialId: 'saffiano_leather',
        soleMaterialId: 'rubber',
        dimensions: '32 x 24 x 12 cm',
        sizes: ['Medium Tote'],
      },
      'Maison Test'
    );
    assert.equal(bagQueue[0].soleMaterialId, undefined);
    assert.equal(bagQueue[0].dimensions, '32 x 24 x 12 cm');
  });

  it('validates products and supports edit-in-place without duplicating queue items', () => {
    const emptyDraft = createInitialProductEditorDraft('womens');
    const errs = validateProductDraft(emptyDraft);
    assert.equal(errs.name, 'required');
    assert.equal(errs.price, 'required');

    let queue = upsertDraftProduct(
      [],
      {
        ...emptyDraft,
        name: 'Opaline Silk Dress',
        description: 'Fluid champagne silk dress.',
        price: '280',
        sizes: ['S', 'M'],
      },
      'Maison Opaline'
    );
    assert.equal(queue.length, 1);
    assert.equal(queue[0].price, 280);

    // Edit existing product in-place
    const editingDraft = productToEditorDraft(queue[0]);
    editingDraft.name = 'Opaline Silk Gown';
    editingDraft.price = '310';
    editingDraft.sizes = ['S', 'M', 'L'];

    queue = upsertDraftProduct(queue, editingDraft, 'Maison Opaline');
    assert.equal(queue.length, 1);
    assert.equal(queue[0].name.en, 'Opaline Silk Gown');
    assert.equal(queue[0].price, 310);
    assert.deepEqual(queue[0].sizes, ['S', 'M', 'L']);

    // Delete item
    queue = removeDraftProduct(queue, queue[0].id);
    assert.equal(queue.length, 0);
  });

  it('validates uploaded image MIME types and file size limits', () => {
    assert.equal(validateImageUploadFile({ type: 'image/png', size: 1024 * 500 }), 'ok');
    assert.equal(validateImageUploadFile({ type: 'image/webp', size: 1024 * 200 }), 'ok');
    assert.equal(validateImageUploadFile({ type: 'application/pdf', size: 1024 }), 'invalid_type');
    assert.equal(
      validateImageUploadFile({ type: 'image/jpeg', size: 5 * 1024 * 1024 }),
      'too_large'
    );
  });

  it('blocks publishing with an empty queue or guest role and builds clean publish payload when ready', () => {
    const identity = {
      storeName: 'Maison Opaline',
      slug: 'maison-opaline',
      slugManuallyEdited: false,
      tagline: 'Sculpted silk silhouettes for quiet evenings',
      accentColor: '#70263D',
      logoUrl: '',
      shippingPolicy: 'Courier dispatch within 2 business days.',
      returnPolicy: 'Unworn returns accepted within 14 days.',
    };

    const emptySummary = computeStorePublishSummary({
      identity,
      draftProducts: [],
      existingStores: SEED_STORES,
      role: 'store_owner',
    });
    assert.equal(emptySummary.hasMerchandise, false);
    assert.equal(emptySummary.canPublish, false);
    assert.equal(emptySummary.missingStep, 2);

    const products = upsertDraftProduct(
      [],
      {
        ...createInitialProductEditorDraft('womens'),
        name: 'Opaline Silk Gown',
        price: '310',
        sizes: ['S', 'M'],
      },
      identity.storeName
    );

    const guestSummary = computeStorePublishSummary({
      identity,
      draftProducts: products,
      existingStores: SEED_STORES,
      role: 'guest',
    });
    assert.equal(guestSummary.isAuthorizedOwner, false);
    assert.equal(guestSummary.canPublish, false);

    const readySummary = computeStorePublishSummary({
      identity,
      draftProducts: products,
      existingStores: SEED_STORES,
      role: 'store_owner',
    });
    assert.equal(readySummary.canPublish, true);
    assert.equal(readySummary.missingStep, null);

    const payload = buildPublishedStorePayload({
      identity,
      draftProducts: products,
      ownerName: 'Amira Vance',
      ownerEmail: 'amira@rilz.fashion',
    });
    assert.equal(payload.store.slug, 'maison-opaline');
    assert.equal(payload.store.status, 'published');
    assert.equal(payload.products[0].storeId, payload.store.id);
    assert.equal(payload.products[0].storeName, 'Maison Opaline');
  });

  it('computes accessible foreground ink contrast and scopes draft persistence keys safely', () => {
    assert.equal(getAccessibleContrastTextColor('#70263D'), '#FAF4EC');
    assert.equal(getAccessibleContrastTextColor('#E8B9C8'), '#261A1E');

    assert.equal(
      buildCreateStoreDraftStorageKey('Owner@Rilz.Fashion', 'store_owner'),
      'rilz_create_store_draft_v2_owner@rilz.fashion'
    );
    assert.equal(
      buildCreateStoreDraftStorageKey('', 'guest'),
      'rilz_create_store_draft_v2_guest'
    );

    const restored = sanitizeRestoredDraftState({
      step: 2,
      identity: { storeName: 'Test', slug: 'Test Slug!!', accentColor: '#70263D' },
      draftProducts: [],
    });
    assert.equal(restored?.step, 2);
    assert.equal(restored?.identity.slug, 'test-slug');
  });
});

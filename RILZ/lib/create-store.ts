import type {
  BagTypeId,
  HijabTypeId,
  Language,
  Product,
  ProductPublishStatus,
  ProductTypeId,
  ShoeTypeId,
  SoleMaterialId,
  Store,
  StructuredMaterialId,
  UserRole,
} from './types';
import {
  BAG_STANDARD_SIZES,
  HIJAB_STANDARD_SIZES,
  SHOE_EU_SIZES,
  getMaterialDescriptor,
  getProductTypeDescriptor,
  getProductTypesForCategory,
  getMaterialsForCategory,
  requiresSoleMaterial,
  supportsProductType,
} from './marketplace-taxonomy';

export type CreateStoreStep = 1 | 2 | 3;

export type ProductDepartment = 'womens' | 'accessories';
export type WomensCategory = 'dresses' | 'abayas' | 'hijabs' | 'casual' | 'evening';
export type AccessoryCategory = 'shoes' | 'bags' | 'watch' | 'necklace' | 'earrings' | 'crown' | 'wreath';
export type ProductSeason = 'summer' | 'winter' | 'all-season';

export interface StoreAccentOption {
  hex: string;
  label: Record<Language, string>;
}

export interface FashionColorOption {
  name: string;
  hex: string;
  label: Record<Language, string>;
}

export interface CreateStoreIdentityDraft {
  storeName: string;
  slug: string;
  slugManuallyEdited: boolean;
  tagline: string;
  accentColor: string;
  logoUrl: string;
  shippingPolicy: string;
  returnPolicy: string;
}

export interface ProductEditorDraft {
  id?: string;
  name: string;
  description: string;
  price: string;
  originalPrice?: string;
  stock?: string;
  status?: ProductPublishStatus;
  department: ProductDepartment;
  womensCategory: WomensCategory;
  accessoryCategory: AccessoryCategory;
  productTypeId?: ProductTypeId;
  materialId?: StructuredMaterialId;
  materialIds?: StructuredMaterialId[];
  materialComposition?: string;
  soleMaterialId?: SoleMaterialId;
  dimensions?: string;
  season: ProductSeason;
  color: string;
  sizes: string[];
  customImageUrl: string;
}

export interface CreateStoreDraftState {
  step: CreateStoreStep;
  identity: CreateStoreIdentityDraft;
  draftProducts: Product[];
}

export interface IdentityValidationErrors {
  storeName?: 'required' | 'too_short' | 'too_long' | 'duplicate_name';
  slug?: 'required' | 'invalid_format' | 'too_short' | 'too_long' | 'taken';
  tagline?: 'required' | 'too_short' | 'too_long';
  accentColor?: 'invalid_hex';
  shippingPolicy?: 'required' | 'too_short' | 'too_long';
  returnPolicy?: 'required' | 'too_short' | 'too_long';
}

export interface ProductValidationErrors {
  name?: 'required' | 'too_short' | 'too_long';
  price?: 'required' | 'invalid_price' | 'too_high';
  originalPrice?: 'invalid_original_price';
  stock?: 'invalid_stock';
  productTypeId?: 'required';
  materialId?: 'required';
  sizes?: 'required';
  color?: 'required';
  description?: 'too_long';
}

export interface StorePublishSummaryChecklist {
  hasValidNameAndUrl: boolean;
  hasTaglineAndPalette: boolean;
  hasPolicies: boolean;
  hasMerchandise: boolean;
  isAuthorizedOwner: boolean;
  canPublish: boolean;
  missingStep: CreateStoreStep | null;
}

export const STORE_NAME_MIN_LENGTH = 2;
export const STORE_NAME_MAX_LENGTH = 48;
export const SLUG_MIN_LENGTH = 2;
export const SLUG_MAX_LENGTH = 48;
export const TAGLINE_MIN_LENGTH = 6;
export const TAGLINE_MAX_LENGTH = 90;
export const POLICY_MIN_LENGTH = 6;
export const POLICY_MAX_LENGTH = 180;
export const PRODUCT_NAME_MIN_LENGTH = 2;
export const PRODUCT_NAME_MAX_LENGTH = 80;
export const PRODUCT_DESC_MAX_LENGTH = 260;
export const MAX_PRODUCT_PRICE = 50000;
export const MAX_IMAGE_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_LOGO_FILE_BYTES = 1.5 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

export const STORE_ACCENT_SWATCHES: readonly StoreAccentOption[] = [
  {
    hex: '#E8B9C8',
    label: { en: 'Blush Silk', fr: 'Soie Poudrée', ar: 'حرير وردي' },
  },
  {
    hex: '#70263D',
    label: { en: 'Nocturne Burgundy', fr: 'Bordeaux Couture', ar: 'عنابي فاخر' },
  },
  {
    hex: '#E8D5C0',
    label: { en: 'Champagne Sand', fr: 'Sable Champagne', ar: 'رملي شامبانيا' },
  },
  {
    hex: '#619DC6',
    label: { en: 'Riviera Cerulean', fr: 'Céruléen', ar: 'سماوي ناعم' },
  },
  {
    hex: '#558467',
    label: { en: 'Atelier Sage', fr: 'Sauge Atelier', ar: 'أخضر هادئ' },
  },
  {
    hex: '#D4A373',
    label: { en: 'Rose Gold', fr: 'Or Rose', ar: 'ذهب وردي' },
  },
];

export const FASHION_COLOR_SWATCHES: readonly FashionColorOption[] = [
  {
    name: 'Rose Pink',
    hex: '#E8B9C8',
    label: { en: 'Rose Pink', fr: 'Rose Poudré', ar: 'وردي ناعم' },
  },
  {
    name: 'Burgundy',
    hex: '#70263D',
    label: { en: 'Burgundy', fr: 'Bordeaux', ar: 'عنابي' },
  },
  {
    name: 'Champagne',
    hex: '#E3D1B8',
    label: { en: 'Champagne', fr: 'Champagne', ar: 'شامبانيا' },
  },
  {
    name: 'Ivory',
    hex: '#F7F1E7',
    label: { en: 'Ivory', fr: 'Ivoire', ar: 'عاجي' },
  },
  {
    name: 'Cerulean',
    hex: '#619DC6',
    label: { en: 'Cerulean', fr: 'Céruléen', ar: 'أزرق سماوي' },
  },
  {
    name: 'Forest Green',
    hex: '#4C735B',
    label: { en: 'Forest Green', fr: 'Vert Forêt', ar: 'أخضر زمردي' },
  },
  {
    name: 'Rose Gold',
    hex: '#D6A18E',
    label: { en: 'Rose Gold', fr: 'Or Rose', ar: 'ذهب وردي' },
  },
  {
    name: 'Warm Sand',
    hex: '#D8C0A3',
    label: { en: 'Warm Sand', fr: 'Sable Chaud', ar: 'رملي دافئ' },
  },
];

export const WOMENS_CATEGORIES: readonly WomensCategory[] = [
  'dresses',
  'abayas',
  'hijabs',
  'casual',
  'evening',
];

export const ACCESSORY_CATEGORIES: readonly AccessoryCategory[] = [
  'shoes',
  'bags',
  'watch',
  'necklace',
  'earrings',
  'crown',
  'wreath',
];

export const PRODUCT_SEASONS: readonly ProductSeason[] = ['summer', 'winter', 'all-season'];

export const WOMENS_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;
export const ACCESSORY_SIZES = ['One Size', 'Adjustable', 'S', 'M'] as const;

export function getSupportedSizesForProduct(
  department: ProductDepartment,
  womensCategory?: WomensCategory,
  accessoryCategory?: AccessoryCategory
): readonly string[] {
  if (department === 'womens') {
    return womensCategory === 'hijabs' ? HIJAB_STANDARD_SIZES : WOMENS_SIZES;
  }
  if (accessoryCategory === 'shoes') return SHOE_EU_SIZES;
  if (accessoryCategory === 'bags') return BAG_STANDARD_SIZES;
  return ACCESSORY_SIZES;
}

export function getSupportedSizesForDepartment(department: ProductDepartment): readonly string[] {
  return department === 'accessories' ? ACCESSORY_SIZES : WOMENS_SIZES;
}

export function getCategoriesForDepartment(
  department: ProductDepartment
): readonly (WomensCategory | AccessoryCategory)[] {
  return department === 'accessories' ? ACCESSORY_CATEGORIES : WOMENS_CATEGORIES;
}

export function getDefaultTypeForCategory(
  category: WomensCategory | AccessoryCategory
): ProductTypeId | undefined {
  if (category === 'hijabs') return 'shayla' satisfies HijabTypeId;
  if (category === 'shoes') return 'flats' satisfies ShoeTypeId;
  if (category === 'bags') return 'everyday_bags' satisfies BagTypeId;
  return undefined;
}

export function getDefaultMaterialForCategory(
  category: WomensCategory | AccessoryCategory
): StructuredMaterialId | undefined {
  if (category === 'hijabs') return 'modal';
  if (category === 'shoes') return 'full_grain_leather';
  if (category === 'bags') return 'cowhide_calfskin';
  return undefined;
}

export function createInitialIdentityDraft(): CreateStoreIdentityDraft {
  return {
    storeName: '',
    slug: '',
    slugManuallyEdited: false,
    tagline: '',
    accentColor: '#E8B9C8',
    logoUrl: '',
    shippingPolicy: '',
    returnPolicy: '',
  };
}

export function createInitialProductEditorDraft(
  department: ProductDepartment = 'womens'
): ProductEditorDraft {
  return {
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    stock: '15',
    status: 'published',
    department,
    womensCategory: 'dresses',
    accessoryCategory: 'necklace',
    productTypeId: undefined,
    materialId: undefined,
    materialIds: [],
    materialComposition: '',
    soleMaterialId: undefined,
    dimensions: '',
    season: 'all-season',
    color: 'Rose Pink',
    sizes: department === 'accessories' ? ['One Size'] : ['S', 'M', 'L'],
    customImageUrl: '',
  };
}

export function createInitialStoreDraftState(): CreateStoreDraftState {
  return {
    step: 1,
    identity: createInitialIdentityDraft(),
    draftProducts: [],
  };
}

export function generateStoreSlug(rawName: string): string {
  const asciiNormalized = rawName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  return asciiNormalized
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, SLUG_MAX_LENGTH);
}

export function sanitizeSlugInput(rawSlug: string): string {
  return rawSlug
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, SLUG_MAX_LENGTH);
}

export function isValidSlugFormat(slug: string): boolean {
  if (slug.length < SLUG_MIN_LENGTH || slug.length > SLUG_MAX_LENGTH) {
    return false;
  }
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

/**
 * Checks whether a normalized store name and slug collide with existing marketplace stores.
 */
export function checkStoreIdentityAvailability(
  storeName: string,
  slug: string,
  existingStores: Store[]
): {
  slugAvailable: boolean;
  nameAvailable: boolean;
} {
  const normalizedSlug = slug.trim().toLowerCase();
  const normalizedName = storeName.trim().toLowerCase();

  const slugTaken =
    normalizedSlug.length > 0 &&
    existingStores.some((s) => s.slug.trim().toLowerCase() === normalizedSlug);

  const nameTaken =
    normalizedName.length > 0 &&
    existingStores.some(
      (s) =>
        s.name.en.trim().toLowerCase() === normalizedName ||
        s.name.fr.trim().toLowerCase() === normalizedName ||
        s.name.ar.trim().toLowerCase() === normalizedName
    );

  return {
    slugAvailable: !slugTaken,
    nameAvailable: !nameTaken,
  };
}

export function validateStepOneIdentity(
  identity: CreateStoreIdentityDraft,
  existingStores: Store[]
): IdentityValidationErrors {
  const errors: IdentityValidationErrors = {};
  const cleanName = identity.storeName.trim();
  const cleanSlug = identity.slug.trim();
  const cleanTagline = identity.tagline.trim();
  const cleanShipping = identity.shippingPolicy.trim();
  const cleanReturn = identity.returnPolicy.trim();

  const { slugAvailable, nameAvailable } = checkStoreIdentityAvailability(
    cleanName,
    cleanSlug,
    existingStores
  );

  if (!cleanName) {
    errors.storeName = 'required';
  } else if (cleanName.length < STORE_NAME_MIN_LENGTH) {
    errors.storeName = 'too_short';
  } else if (cleanName.length > STORE_NAME_MAX_LENGTH) {
    errors.storeName = 'too_long';
  } else if (!nameAvailable) {
    errors.storeName = 'duplicate_name';
  }

  if (!cleanSlug) {
    errors.slug = 'required';
  } else if (cleanSlug.length < SLUG_MIN_LENGTH) {
    errors.slug = 'too_short';
  } else if (cleanSlug.length > SLUG_MAX_LENGTH) {
    errors.slug = 'too_long';
  } else if (!isValidSlugFormat(cleanSlug)) {
    errors.slug = 'invalid_format';
  } else if (!slugAvailable) {
    errors.slug = 'taken';
  }

  if (!cleanTagline) {
    errors.tagline = 'required';
  } else if (cleanTagline.length < TAGLINE_MIN_LENGTH) {
    errors.tagline = 'too_short';
  } else if (cleanTagline.length > TAGLINE_MAX_LENGTH) {
    errors.tagline = 'too_long';
  }

  if (!isValidHexColor(identity.accentColor)) {
    errors.accentColor = 'invalid_hex';
  }

  if (!cleanShipping) {
    errors.shippingPolicy = 'required';
  } else if (cleanShipping.length < POLICY_MIN_LENGTH) {
    errors.shippingPolicy = 'too_short';
  } else if (cleanShipping.length > POLICY_MAX_LENGTH) {
    errors.shippingPolicy = 'too_long';
  }

  if (!cleanReturn) {
    errors.returnPolicy = 'required';
  } else if (cleanReturn.length < POLICY_MIN_LENGTH) {
    errors.returnPolicy = 'too_short';
  } else if (cleanReturn.length > POLICY_MAX_LENGTH) {
    errors.returnPolicy = 'too_long';
  }

  return errors;
}

export function validateProductDraft(draft: ProductEditorDraft): ProductValidationErrors {
  const errors: ProductValidationErrors = {};
  const cleanName = draft.name.trim();
  const cleanDesc = draft.description.trim();
  const numericPrice = Number(draft.price);
  const activeCategory =
    draft.department === 'womens' ? draft.womensCategory : draft.accessoryCategory;

  if (!cleanName) {
    errors.name = 'required';
  } else if (cleanName.length < PRODUCT_NAME_MIN_LENGTH) {
    errors.name = 'too_short';
  } else if (cleanName.length > PRODUCT_NAME_MAX_LENGTH) {
    errors.name = 'too_long';
  }

  if (!draft.price.trim()) {
    errors.price = 'required';
  } else if (Number.isNaN(numericPrice) || numericPrice <= 0) {
    errors.price = 'invalid_price';
  } else if (numericPrice > MAX_PRODUCT_PRICE) {
    errors.price = 'too_high';
  }

  if (draft.originalPrice !== undefined && draft.originalPrice.trim() !== '') {
    const origNum = Number(draft.originalPrice);
    if (Number.isNaN(origNum) || origNum <= numericPrice || origNum > MAX_PRODUCT_PRICE) {
      errors.originalPrice = 'invalid_original_price';
    }
  }

  if (draft.stock !== undefined && draft.stock.trim() !== '') {
    const stockNum = Number(draft.stock);
    if (Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0 || stockNum > 9999) {
      errors.stock = 'invalid_stock';
    }
  }

  if (supportsProductType(activeCategory)) {
    const validTypes = getProductTypesForCategory(activeCategory).map((t) => t.id);
    if (!draft.productTypeId || !validTypes.includes(draft.productTypeId)) {
      errors.productTypeId = 'required';
    }
    const validMaterials = getMaterialsForCategory(activeCategory).map((m) => m.id);
    const hasValidPrimary = Boolean(draft.materialId && validMaterials.includes(draft.materialId));
    const hasValidMulti = Boolean(
      draft.materialIds && draft.materialIds.some((id) => validMaterials.includes(id))
    );
    if (!hasValidPrimary && !hasValidMulti) {
      errors.materialId = 'required';
    }
  }

  if (!draft.color.trim()) {
    errors.color = 'required';
  }

  const allowedSizes = getSupportedSizesForProduct(
    draft.department,
    draft.womensCategory,
    draft.accessoryCategory
  );
  const validSizes = draft.sizes.filter((s) => allowedSizes.includes(s));
  if (validSizes.length === 0) {
    errors.sizes = 'required';
  }

  if (cleanDesc.length > PRODUCT_DESC_MAX_LENGTH) {
    errors.description = 'too_long';
  }

  return errors;
}

export function resolveFallbackImageKey(params: {
  department: ProductDepartment;
  womensCategory: WomensCategory;
  accessoryCategory?: AccessoryCategory;
  productTypeId?: ProductTypeId;
  season: ProductSeason;
}): Product['imageKey'] {
  const { department, womensCategory, accessoryCategory, productTypeId, season } = params;
  if (department === 'accessories') {
    if (accessoryCategory === 'shoes') {
      if (productTypeId === 'boots' || season === 'winter') {
        return 'shoes_winter_boots';
      }
      return 'shoes_heels_flats';
    }
    if (accessoryCategory === 'bags') {
      if (productTypeId === 'clutch' || productTypeId === 'evening_mini_bag') {
        return 'bags_evening_clutch';
      }
      return 'bags_everyday_tote';
    }
    return 'accessories_gold_watch_jewelry';
  }
  if (womensCategory === 'hijabs') {
    if (productTypeId === 'square_hijab' || productTypeId === 'khimar') {
      return 'hijab_satin_khimar';
    }
    return 'hijab_modal_shayla';
  }
  if (womensCategory === 'abayas') {
    return 'abaya_champagne_linen';
  }
  if (womensCategory === 'casual') {
    return 'casual_parisian_set';
  }
  if (season === 'winter') {
    return 'winter_burgundy_coat';
  }
  if (season === 'summer') {
    return 'summer_cerulean_dress';
  }
  return 'dress_silk_evening';
}

export function upsertDraftProduct(
  queue: Product[],
  draft: ProductEditorDraft,
  storeName: string
): Product[] {
  const cleanName = draft.name.trim();
  const cleanStoreName = storeName.trim() || 'Your Boutique';
  const cleanDesc = draft.description.trim();
  const activeCategory =
    draft.department === 'womens' ? draft.womensCategory : draft.accessoryCategory;
  const allowedSizes = getSupportedSizesForProduct(
    draft.department,
    draft.womensCategory,
    draft.accessoryCategory
  );
  const normalizedSizes = draft.sizes.filter((s) => allowedSizes.includes(s));
  const imageKey = resolveFallbackImageKey({
    department: draft.department,
    womensCategory: draft.womensCategory,
    accessoryCategory: draft.accessoryCategory,
    productTypeId: draft.productTypeId,
    season: draft.season,
  });

  const descriptionText = cleanDesc
    ? { en: cleanDesc, fr: cleanDesc, ar: cleanDesc }
    : {
        en: `${cleanName} crafted for ${cleanStoreName}.`,
        fr: `${cleanName} créé pour ${cleanStoreName}.`,
        ar: `${cleanName} قطعة مصممة خصيصاً لمتجر ${cleanStoreName}.`,
      };

  const isStructured = supportsProductType(activeCategory);
  const categoryHint = isStructured ? activeCategory : undefined;
  const validMaterialIds = isStructured
    ? getMaterialsForCategory(activeCategory).map((m) => m.id)
    : [];
  const filteredMultiMaterials = (draft.materialIds ?? []).filter((id) =>
    validMaterialIds.includes(id)
  );
  const resolvedPrimaryMaterialId =
    draft.materialId && validMaterialIds.includes(draft.materialId)
      ? draft.materialId
      : filteredMultiMaterials[0];
  const mergedMaterialIds =
    resolvedPrimaryMaterialId && !filteredMultiMaterials.includes(resolvedPrimaryMaterialId)
      ? [resolvedPrimaryMaterialId, ...filteredMultiMaterials]
      : filteredMultiMaterials;

  const primaryMatDescriptor = resolvedPrimaryMaterialId
    ? getMaterialDescriptor(resolvedPrimaryMaterialId, categoryHint)
    : null;
  const resolvedMaterialLabel = primaryMatDescriptor
    ? primaryMatDescriptor.label
    : {
        en: draft.department === 'accessories' ? 'Artisanal Metal & Pearl' : 'Atelier Woven Fabric',
        fr: draft.department === 'accessories' ? 'Métal Doré & Perle' : 'Tissu Atelier Choisi',
        ar: draft.department === 'accessories' ? 'معدن مصقول ولؤلؤ' : 'خامة أتيليه منتقاة',
      };

  const typeDescriptor =
    isStructured && draft.productTypeId ? getProductTypeDescriptor(draft.productTypeId) : null;
  const resolvedStyleLabel = typeDescriptor
    ? typeDescriptor.label
    : {
        en: 'Boutique Exclusive',
        fr: 'Exclusivité Boutique',
        ar: 'إصدار خاص',
      };

  const isShoes = requiresSoleMaterial(draft.department, draft.accessoryCategory);
  const parsedOrigPrice =
    draft.originalPrice && draft.originalPrice.trim()
      ? Number(Number(draft.originalPrice).toFixed(2))
      : undefined;
  const parsedPrice = Number(Number(draft.price).toFixed(2));
  const parsedStock =
    draft.stock !== undefined && draft.stock.trim() !== ''
      ? Math.max(0, Math.floor(Number(draft.stock)))
      : 15;
  const cleanComposition = draft.materialComposition?.trim() ?? '';
  const cleanDimensions =
    draft.department === 'accessories' && draft.accessoryCategory === 'bags'
      ? draft.dimensions?.trim() || undefined
      : undefined;

  const productRecord: Product = {
    id: draft.id ?? `custom-prod-${Date.now()}-${queue.length}`,
    storeId: 'pending',
    storeName: cleanStoreName,
    name: { en: cleanName, fr: cleanName, ar: cleanName },
    description: descriptionText,
    department: draft.department,
    womensCategory: draft.department === 'womens' ? draft.womensCategory : undefined,
    accessoryCategory: draft.department === 'accessories' ? draft.accessoryCategory : undefined,
    accessoryOccasion:
      draft.department === 'accessories'
        ? draft.accessoryCategory === 'watch' ||
          draft.accessoryCategory === 'earrings' ||
          draft.accessoryCategory === 'shoes' ||
          draft.accessoryCategory === 'bags'
          ? 'outing'
          : 'evening'
        : undefined,
    ...(isStructured && draft.productTypeId ? { productTypeId: draft.productTypeId } : {}),
    ...(resolvedPrimaryMaterialId ? { materialId: resolvedPrimaryMaterialId } : {}),
    ...(mergedMaterialIds.length > 0 ? { materialIds: mergedMaterialIds } : {}),
    ...(cleanComposition
      ? {
          materialComposition: {
            en: cleanComposition,
            fr: cleanComposition,
            ar: cleanComposition,
          },
        }
      : {}),
    ...(isShoes && draft.soleMaterialId ? { soleMaterialId: draft.soleMaterialId } : {}),
    ...(cleanDimensions ? { dimensions: cleanDimensions } : {}),
    season: draft.season,
    price: parsedPrice,
    ...(parsedOrigPrice && parsedOrigPrice > parsedPrice ? { originalPrice: parsedOrigPrice } : {}),
    colors: [draft.color.trim()],
    sizes: normalizedSizes.length > 0 ? normalizedSizes : [allowedSizes[0]],
    material: resolvedMaterialLabel,
    style: resolvedStyleLabel,
    length:
      draft.department === 'womens' && draft.womensCategory === 'abayas'
        ? 'maxi'
        : draft.department === 'accessories' || draft.womensCategory === 'hijabs'
        ? 'standard'
        : 'midi',
    stock: Number.isFinite(parsedStock) ? parsedStock : 15,
    rating: 5.0,
    imageKey,
    status: draft.status ?? 'published',
    ...(draft.customImageUrl ? { customImageUrl: draft.customImageUrl } : {}),
  };

  if (draft.id) {
    const exists = queue.some((p) => p.id === draft.id);
    if (exists) {
      return queue.map((p) => (p.id === draft.id ? productRecord : p));
    }
  }

  return [...queue, productRecord];
}

export function productToEditorDraft(product: Product): ProductEditorDraft {
  const dept: ProductDepartment = product.department;
  const allowedSizes = getSupportedSizesForProduct(
    dept,
    product.womensCategory,
    product.accessoryCategory
  );
  const filteredSizes = product.sizes.filter((s) => allowedSizes.includes(s));

  return {
    id: product.id,
    name: product.name.en,
    description: product.description.en,
    price: String(product.price),
    originalPrice: product.originalPrice ? String(product.originalPrice) : '',
    stock: String(product.stock ?? 15),
    status: product.status ?? 'published',
    department: dept,
    womensCategory: product.womensCategory ?? 'dresses',
    accessoryCategory: product.accessoryCategory ?? 'necklace',
    productTypeId: product.productTypeId,
    materialId: product.materialId,
    materialIds: product.materialIds ?? (product.materialId ? [product.materialId] : []),
    materialComposition: product.materialComposition?.en ?? '',
    soleMaterialId: requiresSoleMaterial(dept, product.accessoryCategory)
      ? product.soleMaterialId
      : undefined,
    dimensions: product.dimensions ?? '',
    season: product.season ?? 'all-season',
    color: product.colors[0] ?? 'Rose Pink',
    sizes: filteredSizes.length > 0 ? filteredSizes : [allowedSizes[0]],
    customImageUrl: product.customImageUrl ?? '',
  };
}

export function removeDraftProduct(queue: Product[], productId: string): Product[] {
  return queue.filter((p) => p.id !== productId);
}

export function validateImageUploadFile(
  file: { type: string; size: number },
  maxBytes: number = MAX_IMAGE_FILE_BYTES
): 'ok' | 'invalid_type' | 'too_large' {
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'invalid_type';
  }
  if (file.size <= 0 || file.size > maxBytes) {
    return 'too_large';
  }
  return 'ok';
}

export function computeStorePublishSummary(params: {
  identity: CreateStoreIdentityDraft;
  draftProducts: Product[];
  existingStores: Store[];
  role: UserRole;
}): StorePublishSummaryChecklist {
  const errors = validateStepOneIdentity(params.identity, params.existingStores);
  const hasValidNameAndUrl = !errors.storeName && !errors.slug;
  const hasTaglineAndPalette = !errors.tagline && !errors.accentColor;
  const hasPolicies = !errors.shippingPolicy && !errors.returnPolicy;
  const hasMerchandise = params.draftProducts.length > 0;
  const isAuthorizedOwner = params.role !== 'guest';

  let missingStep: CreateStoreStep | null = null;
  if (!hasValidNameAndUrl || !hasTaglineAndPalette || !hasPolicies) {
    missingStep = 1;
  } else if (!hasMerchandise) {
    missingStep = 2;
  }

  return {
    hasValidNameAndUrl,
    hasTaglineAndPalette,
    hasPolicies,
    hasMerchandise,
    isAuthorizedOwner,
    canPublish:
      hasValidNameAndUrl &&
      hasTaglineAndPalette &&
      hasPolicies &&
      hasMerchandise &&
      isAuthorizedOwner,
    missingStep,
  };
}

export function buildPublishedStorePayload(params: {
  identity: CreateStoreIdentityDraft;
  draftProducts: Product[];
  ownerName: string;
  ownerEmail: string;
}): { store: Store; products: Product[] } {
  const storeId = `store-${Date.now()}`;
  const cleanStoreName = params.identity.storeName.trim();
  const cleanSlug = params.identity.slug.trim();
  const cleanTagline = params.identity.tagline.trim();
  const cleanShipping = params.identity.shippingPolicy.trim();
  const cleanReturn = params.identity.returnPolicy.trim();

  const coverImageKey = params.draftProducts[0]?.imageKey ?? 'dress_silk_evening';

  const store: Store = {
    id: storeId,
    slug: cleanSlug,
    name: { en: cleanStoreName, fr: cleanStoreName, ar: cleanStoreName },
    tagline: { en: cleanTagline, fr: cleanTagline, ar: cleanTagline },
    description: {
      en: `${cleanStoreName} — ${cleanTagline}.`,
      fr: `${cleanStoreName} — ${cleanTagline}.`,
      ar: `${cleanStoreName} — ${cleanTagline}.`,
    },
    ownerName: params.ownerName.trim() || 'RILZ Creator',
    ownerEmail: params.ownerEmail.trim() || 'creator@rilz.fashion',
    accentColor: params.identity.accentColor,
    bannerTone: '#FAF4EC',
    rating: 5.0,
    followers: 1,
    monthlyRevenue: 0,
    status: 'published',
    shippingPolicy: { en: cleanShipping, fr: cleanShipping, ar: cleanShipping },
    returnPolicy: { en: cleanReturn, fr: cleanReturn, ar: cleanReturn },
    coverImageKey,
    ...(params.identity.logoUrl ? { logoUrl: params.identity.logoUrl } : {}),
  };

  const products: Product[] = params.draftProducts.map((p) => ({
    ...p,
    storeId,
    storeName: cleanStoreName,
  }));

  return { store, products };
}

export function getAccessibleContrastTextColor(hexColor: string): '#FAF4EC' | '#261A1E' {
  const clean = hexColor.replace('#', '');
  if (clean.length !== 6) return '#261A1E';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance < 0.42 ? '#FAF4EC' : '#261A1E';
}

export function buildCreateStoreDraftStorageKey(ownerEmail: string, role: UserRole): string {
  const scope = role === 'guest' || !ownerEmail.trim() ? 'guest' : ownerEmail.trim().toLowerCase();
  return `rilz_create_store_draft_v2_${scope}`;
}

export function sanitizeRestoredDraftState(raw: unknown): CreateStoreDraftState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<CreateStoreDraftState>;
  const step: CreateStoreStep =
    candidate.step === 1 || candidate.step === 2 || candidate.step === 3 ? candidate.step : 1;

  const baseIdentity = createInitialIdentityDraft();
  const idObj = (candidate.identity ?? {}) as Partial<CreateStoreIdentityDraft>;
  const identity: CreateStoreIdentityDraft = {
    storeName: typeof idObj.storeName === 'string' ? idObj.storeName : baseIdentity.storeName,
    slug: typeof idObj.slug === 'string' ? sanitizeSlugInput(idObj.slug) : baseIdentity.slug,
    slugManuallyEdited: Boolean(idObj.slugManuallyEdited),
    tagline: typeof idObj.tagline === 'string' ? idObj.tagline : baseIdentity.tagline,
    accentColor:
      typeof idObj.accentColor === 'string' && isValidHexColor(idObj.accentColor)
        ? idObj.accentColor
        : baseIdentity.accentColor,
    logoUrl: typeof idObj.logoUrl === 'string' ? idObj.logoUrl : '',
    shippingPolicy:
      typeof idObj.shippingPolicy === 'string' ? idObj.shippingPolicy : baseIdentity.shippingPolicy,
    returnPolicy:
      typeof idObj.returnPolicy === 'string' ? idObj.returnPolicy : baseIdentity.returnPolicy,
  };

  const draftProducts = Array.isArray(candidate.draftProducts)
    ? candidate.draftProducts.filter(
        (item): item is Product =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as Product).id === 'string' &&
          typeof (item as Product).price === 'number' &&
          Boolean((item as Product).name?.en)
      )
    : [];

  return {
    step,
    identity,
    draftProducts,
  };
}

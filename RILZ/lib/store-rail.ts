import type { Product, StoreAtelierRailItem } from './types';

export interface ResolvedStoreRailDisplayItem {
  config: StoreAtelierRailItem;
  product: Product;
  displayIndex: number;
  formattedIndex: string;
  livePrice: number;
  isAvailable: boolean;
  availableStock: number;
}

export interface RailScrollBoundaryState {
  canScrollLeft: boolean;
  canScrollRight: boolean;
  hasOverflow: boolean;
}

/**
 * Computes total available stock for a product using variant inventory if present,
 * falling back to product.stock.
 */
export function getProductTotalAvailableStock(product: Product): number {
  if (product.variants && product.variants.length > 0) {
    return product.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
  }
  return Math.max(0, product.stock);
}

/**
 * Resolves the effective live display price for a product on the rail.
 * Keeps in sync automatically when base product price or variants change.
 */
export function getProductRailPrice(product: Product): number {
  return product.price;
}

/**
 * Builds default Atelier Rail items strictly from a store's own catalog products.
 */
export function buildDefaultStoreRailItems(
  storeId: string,
  allProducts: readonly Product[]
): StoreAtelierRailItem[] {
  return allProducts
    .filter((p) => p.storeId === storeId)
    .map((product, index) => ({
      productId: product.id,
      enabled: true,
      order: index,
    }));
}

/**
 * Normalizes a store's rail configuration:
 * - Drops items referencing products that don't belong to `storeId` or were deleted
 * - Deduplicates by productId (keeping earliest order)
 * - Re-indexes sequential `order` values starting at 0
 */
export function normalizeStoreRailItems(
  storeId: string,
  items: readonly StoreAtelierRailItem[],
  allProducts: readonly Product[]
): StoreAtelierRailItem[] {
  const storeProductIds = new Set(
    allProducts.filter((p) => p.storeId === storeId).map((p) => p.id)
  );
  const seen = new Set<string>();
  const sorted = [...items].sort((a, b) => a.order - b.order);

  const cleaned: StoreAtelierRailItem[] = [];
  for (const item of sorted) {
    if (!storeProductIds.has(item.productId) || seen.has(item.productId)) {
      continue;
    }
    seen.add(item.productId);
    const trimmedTag = item.collectionTag?.trim();
    cleaned.push({
      productId: item.productId,
      enabled: Boolean(item.enabled),
      order: cleaned.length,
      ...(trimmedTag ? { collectionTag: trimmedTag } : {}),
    });
  }

  return cleaned;
}

/**
 * Returns the active store rail config (either explicit saved config or derived default).
 * When an explicit saved config exists (even if emptied to [] by the owner), preserves it
 * while scrubbing any deleted or cross-store product references.
 */
export function getEffectiveStoreRailConfig(
  storeId: string,
  allProducts: readonly Product[],
  savedConfig?: readonly StoreAtelierRailItem[] | null
): StoreAtelierRailItem[] {
  if (savedConfig !== undefined && savedConfig !== null) {
    return normalizeStoreRailItems(storeId, savedConfig, allProducts);
  }
  return buildDefaultStoreRailItems(storeId, allProducts);
}

/**
 * Resolves storefront display items linked 1:1 to real store products.
 * Only enabled items appear on the customer storefront rail, numbered 01, 02, ...
 * Optional collectionTag filter restricts the visible rail subset cleanly.
 */
export function resolveStoreRailDisplayItems(params: {
  storeId: string;
  allProducts: readonly Product[];
  savedConfig?: readonly StoreAtelierRailItem[] | null;
  activeCollectionTag?: string;
}): ResolvedStoreRailDisplayItem[] {
  const { storeId, allProducts, savedConfig, activeCollectionTag = 'all' } = params;
  const effectiveConfig = getEffectiveStoreRailConfig(storeId, allProducts, savedConfig);
  const productById = new Map(
    allProducts.filter((p) => p.storeId === storeId).map((p) => [p.id, p])
  );

  const enabledItems = effectiveConfig.filter((item) => {
    if (!item.enabled) return false;
    if (activeCollectionTag !== 'all') {
      return (item.collectionTag ?? '') === activeCollectionTag;
    }
    return true;
  });

  const resolved: ResolvedStoreRailDisplayItem[] = [];
  for (const item of enabledItems) {
    const product = productById.get(item.productId);
    if (!product || product.status === 'draft') continue;
    const displayIndex = resolved.length + 1;
    const availableStock = getProductTotalAvailableStock(product);
    resolved.push({
      config: item,
      product,
      displayIndex,
      formattedIndex: String(displayIndex).padStart(2, '0'),
      livePrice: getProductRailPrice(product),
      isAvailable: availableStock > 0,
      availableStock,
    });
  }

  return resolved;
}

/**
 * Extracts distinct non-empty collection tags configured on enabled rail items.
 */
export function getAvailableRailCollectionTags(
  storeId: string,
  allProducts: readonly Product[],
  savedConfig?: readonly StoreAtelierRailItem[] | null
): string[] {
  const effective = getEffectiveStoreRailConfig(storeId, allProducts, savedConfig);
  const tags: string[] = [];
  for (const item of effective) {
    if (item.enabled && item.collectionTag && !tags.includes(item.collectionTag)) {
      tags.push(item.collectionTag);
    }
  }
  return tags;
}

/**
 * Reorders a rail list by moving `fromIndex` to `toIndex`, returning normalized order values.
 */
export function reorderStoreRailItems(
  items: readonly StoreAtelierRailItem[],
  fromIndex: number,
  toIndex: number
): StoreAtelierRailItem[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items.map((item, idx) => ({ ...item, order: idx }));
  }

  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next.map((item, idx) => ({ ...item, order: idx }));
}

/**
 * Adds a store-owned product to the rail config if not already present.
 */
export function addProductToStoreRail(params: {
  storeId: string;
  productId: string;
  items: readonly StoreAtelierRailItem[];
  allProducts: readonly Product[];
  collectionTag?: string;
}): StoreAtelierRailItem[] {
  const { storeId, productId, items, allProducts, collectionTag } = params;
  const ownsProduct = allProducts.some(
    (p) => p.id === productId && p.storeId === storeId
  );
  if (!ownsProduct) {
    return normalizeStoreRailItems(storeId, items, allProducts);
  }
  if (items.some((item) => item.productId === productId)) {
    return normalizeStoreRailItems(storeId, items, allProducts);
  }
  const trimmedTag = collectionTag?.trim();
  const next: StoreAtelierRailItem[] = [
    ...items,
    {
      productId,
      enabled: true,
      order: items.length,
      ...(trimmedTag ? { collectionTag: trimmedTag } : {}),
    },
  ];
  return normalizeStoreRailItems(storeId, next, allProducts);
}

/**
 * Removes a product from the Atelier Rail configuration ONLY (never touches catalog products).
 */
export function removeProductFromStoreRail(
  items: readonly StoreAtelierRailItem[],
  productId: string
): StoreAtelierRailItem[] {
  return items
    .filter((item) => item.productId !== productId)
    .map((item, idx) => ({ ...item, order: idx }));
}

/**
 * Toggles an item's enabled visibility on the storefront Atelier Rail.
 */
export function toggleStoreRailItemEnabled(
  items: readonly StoreAtelierRailItem[],
  productId: string
): StoreAtelierRailItem[] {
  return items.map((item, idx) =>
    item.productId === productId
      ? { ...item, enabled: !item.enabled, order: idx }
      : { ...item, order: idx }
  );
}

/**
 * Updates an item's optional collection/grouping tag.
 */
export function updateStoreRailItemTag(
  items: readonly StoreAtelierRailItem[],
  productId: string,
  collectionTag?: string
): StoreAtelierRailItem[] {
  const trimmed = collectionTag?.trim();
  return items.map((item, idx) => {
    if (item.productId !== productId) return { ...item, order: idx };
    if (!trimmed) {
      const rest = { ...item, order: idx };
      delete rest.collectionTag;
      return rest;
    }
    return { ...item, order: idx, collectionTag: trimmed };
  });
}

/**
 * Computes real horizontal scroll boundary states for `<` and `>` rail controls
 * across both LTR and RTL (Chromium/Gecko/WebKit negative RTL scrollLeft convention).
 */
export function computeRailScrollBoundaries(params: {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  isRtl: boolean;
  tolerance?: number;
}): RailScrollBoundaryState {
  const { scrollLeft, scrollWidth, clientWidth, isRtl, tolerance = 3 } = params;
  const maxScroll = Math.max(0, scrollWidth - clientWidth);

  if (maxScroll <= tolerance) {
    return {
      canScrollLeft: false,
      canScrollRight: false,
      hasOverflow: false,
    };
  }

  if (!isRtl) {
    return {
      canScrollLeft: scrollLeft > tolerance,
      canScrollRight: scrollLeft < maxScroll - tolerance,
      hasOverflow: true,
    };
  }

  // RTL: modern browsers start at scrollLeft = 0 (rightmost edge) and decrease toward -maxScroll (leftmost edge).
  if (scrollLeft <= 0) {
    return {
      canScrollRight: scrollLeft < -tolerance,
      canScrollLeft: Math.abs(scrollLeft) < maxScroll - tolerance,
      hasOverflow: true,
    };
  }

  // Fallback for legacy positive RTL scrollLeft [0 .. maxScroll] where 0 is leftmost and maxScroll is rightmost
  return {
    canScrollLeft: scrollLeft > tolerance,
    canScrollRight: scrollLeft < maxScroll - tolerance,
    hasOverflow: true,
  };
}

/**
 * Computes scrollBy delta in pixels for visual left ('left') or visual right ('right') button click.
 */
export function computeRailStepDelta(
  direction: 'left' | 'right',
  clientWidth: number
): number {
  const step = Math.max(200, Math.min(440, Math.round(clientWidth * 0.62)));
  return direction === 'left' ? -step : step;
}

/**
 * Sanitizes a persisted Record<storeId, StoreAtelierRailItem[]> map from localStorage.
 */
export function sanitizePersistedStoreRailMap(
  raw: unknown,
  allProducts: readonly Product[]
): Record<string, StoreAtelierRailItem[]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const result: Record<string, StoreAtelierRailItem[]> = {};
  for (const [storeId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    const validItems: StoreAtelierRailItem[] = list
      .filter(
        (entry): entry is StoreAtelierRailItem =>
          Boolean(entry) &&
          typeof entry === 'object' &&
          typeof (entry as StoreAtelierRailItem).productId === 'string' &&
          typeof (entry as StoreAtelierRailItem).enabled === 'boolean' &&
          typeof (entry as StoreAtelierRailItem).order === 'number'
      )
      .map((entry) => ({
        productId: entry.productId,
        enabled: entry.enabled,
        order: entry.order,
        ...(typeof entry.collectionTag === 'string' && entry.collectionTag.trim()
          ? { collectionTag: entry.collectionTag.trim() }
          : {}),
      }));
    result[storeId] = normalizeStoreRailItems(storeId, validItems, allProducts);
  }
  return result;
}

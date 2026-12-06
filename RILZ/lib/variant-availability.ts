import type {
  CartItem,
  Product,
  ProductVariant,
  RestockSubscription,
  StoreEditorialMediaKey,
} from './types';

export type AvailabilityKind =
  | 'available'
  | 'product_out_of_stock'
  | 'color_unavailable'
  | 'size_unavailable'
  | 'combination_unavailable';

export interface ResolvedVariantInfo {
  color: string;
  size: string;
  stock: number;
  remainingStock: number;
  price: number;
  imageKey: StoreEditorialMediaKey;
  customImageUrl?: string;
}

export interface AvailableVariantOption {
  color: string;
  size: string;
  stock: number;
  price: number;
  imageKey: StoreEditorialMediaKey;
  customImageUrl?: string;
}

export interface ProductAvailabilityAnalysis {
  kind: AvailabilityKind;
  isSelectedAvailable: boolean;
  selectedVariantStock: number;
  totalProductStock: number;
  effectivePrice: number;
  effectiveImageKey: StoreEditorialMediaKey;
  effectiveCustomImageUrl?: string;
  availableSizesForActiveColor: string[];
  availableColorsForActiveSize: string[];
  availableCombinations: AvailableVariantOption[];
}

export interface SimilarPieceRecommendation {
  product: Product;
  matchedColor: string;
  matchedSize: string;
  availableStock: number;
  price: number;
  imageKey: StoreEditorialMediaKey;
  customImageUrl?: string;
  score: number;
}

const normalizeToken = (val: string): string => val.trim().toLowerCase();

export function getCartQuantityForVariant(
  cart: readonly CartItem[] | undefined,
  productId: string,
  color: string,
  size: string
): number {
  if (!cart || cart.length === 0) return 0;
  const nColor = normalizeToken(color);
  const nSize = normalizeToken(size);
  let total = 0;
  for (const item of cart) {
    if (
      item.productId === productId &&
      normalizeToken(item.selectedColor) === nColor &&
      normalizeToken(item.selectedSize) === nSize
    ) {
      total += Math.max(0, item.quantity);
    }
  }
  return total;
}

export function resolveVariantRecord(
  product: Product,
  color: string,
  size: string,
  cart?: readonly CartItem[]
): ResolvedVariantInfo {
  const effectiveColor = color || product.colors[0] || 'Standard';
  const effectiveSize = size || product.sizes[0] || 'One Size';
  const nColor = normalizeToken(effectiveColor);
  const nSize = normalizeToken(effectiveSize);
  const inCart = getCartQuantityForVariant(cart, product.id, effectiveColor, effectiveSize);

  if (product.variants && product.variants.length > 0) {
    const exact = product.variants.find(
      (v) => normalizeToken(v.color) === nColor && normalizeToken(v.size) === nSize
    );
    if (exact) {
      const stock = Math.max(0, exact.stock);
      return {
        color: exact.color,
        size: exact.size,
        stock,
        remainingStock: Math.max(0, stock - inCart),
        price: exact.price ?? product.price,
        imageKey: exact.imageKey ?? product.imageKey,
        customImageUrl: exact.customImageUrl ?? product.customImageUrl,
      };
    }

    // Check if the color exists with a variant image/price even if this specific color-size pair has 0 stock
    const colorSample: ProductVariant | undefined = product.variants.find(
      (v) => normalizeToken(v.color) === nColor
    );

    return {
      color: effectiveColor,
      size: effectiveSize,
      stock: 0,
      remainingStock: 0,
      price: colorSample?.price ?? product.price,
      imageKey: colorSample?.imageKey ?? product.imageKey,
      customImageUrl: colorSample?.customImageUrl ?? product.customImageUrl,
    };
  }

  const baseStock = Math.max(0, product.stock);
  return {
    color: effectiveColor,
    size: effectiveSize,
    stock: baseStock,
    remainingStock: Math.max(0, baseStock - inCart),
    price: product.price,
    imageKey: product.imageKey,
    customImageUrl: product.customImageUrl,
  };
}

export function isVariantAvailable(
  product: Product,
  color: string,
  size: string,
  cart?: readonly CartItem[]
): boolean {
  return resolveVariantRecord(product, color, size, cart).remainingStock > 0;
}

export function getTotalAvailableProductStock(
  product: Product,
  cart?: readonly CartItem[]
): number {
  const colors = product.colors.length > 0 ? product.colors : ['Standard'];
  const sizes = product.sizes.length > 0 ? product.sizes : ['One Size'];

  if (product.variants && product.variants.length > 0) {
    let sum = 0;
    for (const c of colors) {
      for (const s of sizes) {
        sum += resolveVariantRecord(product, c, s, cart).remainingStock;
      }
    }
    return sum;
  }

  const totalCartForProduct = (cart ?? []).reduce(
    (acc, item) => (item.productId === product.id ? acc + Math.max(0, item.quantity) : acc),
    0
  );
  return Math.max(0, Math.max(0, product.stock) - totalCartForProduct);
}

export function getColorOptionStatus(
  product: Product,
  color: string,
  activeSize: string,
  cart?: readonly CartItem[]
): {
  hasAnyInStock: boolean;
  isAvailableForSelectedSize: boolean;
} {
  const sizes = product.sizes.length > 0 ? product.sizes : ['One Size'];
  let hasAnyInStock = false;
  for (const s of sizes) {
    if (resolveVariantRecord(product, color, s, cart).remainingStock > 0) {
      hasAnyInStock = true;
      break;
    }
  }
  const isAvailableForSelectedSize =
    resolveVariantRecord(product, color, activeSize, cart).remainingStock > 0;
  return {
    hasAnyInStock,
    isAvailableForSelectedSize,
  };
}

export function getSizeOptionStatus(
  product: Product,
  size: string,
  activeColor: string,
  cart?: readonly CartItem[]
): {
  hasAnyInStock: boolean;
  isAvailableForSelectedColor: boolean;
} {
  const colors = product.colors.length > 0 ? product.colors : ['Standard'];
  let hasAnyInStock = false;
  for (const c of colors) {
    if (resolveVariantRecord(product, c, size, cart).remainingStock > 0) {
      hasAnyInStock = true;
      break;
    }
  }
  const isAvailableForSelectedColor =
    resolveVariantRecord(product, activeColor, size, cart).remainingStock > 0;
  return {
    hasAnyInStock,
    isAvailableForSelectedColor,
  };
}

export function analyzeProductAvailability(
  product: Product,
  activeColor: string,
  activeSize: string,
  cart?: readonly CartItem[]
): ProductAvailabilityAnalysis {
  const colors = product.colors.length > 0 ? product.colors : ['Standard'];
  const sizes = product.sizes.length > 0 ? product.sizes : ['One Size'];
  const selected = resolveVariantRecord(product, activeColor, activeSize, cart);
  const totalProductStock = getTotalAvailableProductStock(product, cart);

  const availableCombinations: AvailableVariantOption[] = [];
  for (const c of colors) {
    for (const s of sizes) {
      const rec = resolveVariantRecord(product, c, s, cart);
      if (rec.remainingStock > 0) {
        availableCombinations.push({
          color: c,
          size: s,
          stock: rec.remainingStock,
          price: rec.price,
          imageKey: rec.imageKey,
          customImageUrl: rec.customImageUrl,
        });
      }
    }
  }

  const availableSizesForActiveColor = sizes.filter(
    (s) => resolveVariantRecord(product, activeColor, s, cart).remainingStock > 0
  );
  const availableColorsForActiveSize = colors.filter(
    (c) => resolveVariantRecord(product, c, activeSize, cart).remainingStock > 0
  );

  let kind: AvailabilityKind;
  if (selected.remainingStock > 0) {
    kind = 'available';
  } else if (totalProductStock <= 0) {
    kind = 'product_out_of_stock';
  } else if (availableSizesForActiveColor.length === 0) {
    kind = 'color_unavailable';
  } else if (availableColorsForActiveSize.length === 0) {
    kind = 'size_unavailable';
  } else {
    kind = 'combination_unavailable';
  }

  return {
    kind,
    isSelectedAvailable: selected.remainingStock > 0,
    selectedVariantStock: selected.remainingStock,
    totalProductStock,
    effectivePrice: selected.price,
    effectiveImageKey: selected.imageKey,
    effectiveCustomImageUrl: selected.customImageUrl,
    availableSizesForActiveColor,
    availableColorsForActiveSize,
    availableCombinations,
  };
}

export function pickInitialAvailableVariant(
  product: Product,
  preferredColor?: string,
  preferredSize?: string,
  cart?: readonly CartItem[]
): { color: string; size: string } {
  const firstColor = preferredColor || product.colors[0] || 'Standard';
  const firstSize = preferredSize || product.sizes[0] || 'One Size';

  if (preferredColor && preferredSize) {
    return { color: preferredColor, size: preferredSize };
  }

  if (isVariantAvailable(product, firstColor, firstSize, cart)) {
    return { color: firstColor, size: firstSize };
  }

  const colors = product.colors.length > 0 ? product.colors : ['Standard'];
  const sizes = product.sizes.length > 0 ? product.sizes : ['One Size'];

  for (const c of colors) {
    for (const s of sizes) {
      if (isVariantAvailable(product, c, s, cart)) {
        return { color: c, size: s };
      }
    }
  }

  return { color: firstColor, size: firstSize };
}

export function recommendSimilarPieces(params: {
  product: Product;
  selectedColor: string;
  selectedSize: string;
  catalog: readonly Product[];
  cart?: readonly CartItem[];
  limit?: number;
}): SimilarPieceRecommendation[] {
  const { product, selectedColor, selectedSize, catalog, cart, limit = 3 } = params;
  const targetSizeNorm = normalizeToken(selectedSize);
  const targetColorNorm = normalizeToken(selectedColor);
  const productColorsNorm = new Set(product.colors.map(normalizeToken));

  const candidates: SimilarPieceRecommendation[] = [];

  for (const candidate of catalog) {
    if (candidate.id === product.id) continue;
    // Match within the same fashion department so accessories don't replace evening gowns and vice versa
    if (candidate.department !== product.department) continue;

    // Require exact selectedSize availability on the candidate product
    const candidateSizes = candidate.sizes.length > 0 ? candidate.sizes : ['One Size'];
    const matchingSize = candidateSizes.find((s) => normalizeToken(s) === targetSizeNorm);
    if (!matchingSize) continue;

    const candidateColors = candidate.colors.length > 0 ? candidate.colors : ['Standard'];
    const stockedColorsForSize = candidateColors.filter(
      (c) => resolveVariantRecord(candidate, c, matchingSize, cart).remainingStock > 0
    );
    if (stockedColorsForSize.length === 0) continue;

    // Pick best color match for the customer's chosen shade
    const exactColorMatch = stockedColorsForSize.find(
      (c) => normalizeToken(c) === targetColorNorm
    );
    const paletteColorMatch = stockedColorsForSize.find((c) =>
      productColorsNorm.has(normalizeToken(c))
    );
    const matchedColor = exactColorMatch ?? paletteColorMatch ?? stockedColorsForSize[0];
    const resolved = resolveVariantRecord(candidate, matchedColor, matchingSize, cart);

    let score = 40;
    if (
      product.womensCategory &&
      candidate.womensCategory &&
      candidate.womensCategory === product.womensCategory
    ) {
      score += 36;
    }
    if (
      product.accessoryCategory &&
      candidate.accessoryCategory &&
      candidate.accessoryCategory === product.accessoryCategory
    ) {
      score += 36;
    }
    if (
      product.accessoryOccasion &&
      candidate.accessoryOccasion &&
      candidate.accessoryOccasion === product.accessoryOccasion
    ) {
      score += 18;
    }
    if (candidate.material.en.toLowerCase() === product.material.en.toLowerCase()) {
      score += 22;
    }
    if (candidate.style.en.toLowerCase() === product.style.en.toLowerCase()) {
      score += 16;
    }
    if (candidate.length === product.length) {
      score += 12;
    }
    if (product.season && candidate.season && candidate.season === product.season) {
      score += 12;
    }
    if (exactColorMatch) {
      score += 24;
    } else if (paletteColorMatch) {
      score += 10;
    }
    score += Math.min(8, candidate.rating);

    candidates.push({
      product: candidate,
      matchedColor,
      matchedSize: matchingSize,
      availableStock: resolved.remainingStock,
      price: resolved.price,
      imageKey: resolved.imageKey,
      customImageUrl: resolved.customImageUrl,
      score,
    });
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.product.rating - a.product.rating;
  });

  return candidates.slice(0, limit);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateRestockEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function hasDuplicateRestockSubscription(
  subscriptions: readonly RestockSubscription[],
  candidate: {
    productId: string;
    color: string;
    size: string;
    email?: string;
    userId?: string;
  }
): boolean {
  const nColor = normalizeToken(candidate.color);
  const nSize = normalizeToken(candidate.size);
  const nEmail = candidate.email ? normalizeToken(candidate.email) : '';
  const nUserId = candidate.userId ? candidate.userId.trim() : '';

  return subscriptions.some((sub) => {
    if (
      sub.productId !== candidate.productId ||
      normalizeToken(sub.color) !== nColor ||
      normalizeToken(sub.size) !== nSize
    ) {
      return false;
    }
    if (nEmail && normalizeToken(sub.email) === nEmail) {
      return true;
    }
    if (nUserId && sub.userId && sub.userId === nUserId) {
      return true;
    }
    return false;
  });
}

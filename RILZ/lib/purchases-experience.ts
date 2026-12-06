import type {
  CartItem,
  Language,
  Product,
  Store,
  StoreEditorialMediaKey,
  UserRole,
} from './types';
import {
  getTotalAvailableProductStock,
  isVariantAvailable,
  resolveVariantRecord,
} from './variant-availability';
import type { StylingRecommendationItem, StylingSessionSeed } from './order-confirmation';

export const FREE_SHIPPING_THRESHOLD = 250;

export function getStoreDisplayName(
  product: Product,
  stores: readonly Store[],
  language: Language
): string {
  const matched = stores.find((s) => s.id === product.storeId);
  if (matched) {
    return matched.name[language] || product.storeName;
  }
  return product.storeName;
}

/**
 * Checks honestly whether the marketplace/store data guarantees complimentary
 * protective silk-fabric garment bag packaging for every item currently in the bag.
 */
export function bagSupportsSilkGarmentBag(
  cart: readonly CartItem[],
  products: readonly Product[],
  stores: readonly Store[]
): boolean {
  if (cart.length === 0) return false;
  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return false;
    const store = stores.find((s) => s.id === product.storeId);
    if (!store) return false;
    const supportsByFlag = store.supportsSilkGarmentBag === true;
    const supportsByPolicy = /silk garment bag|housse en soie/i.test(store.returnPolicy.en + ' ' + store.returnPolicy.fr);
    if (!supportsByFlag && !supportsByPolicy) {
      return false;
    }
  }
  return true;
}

export interface BagItemBounds {
  minQuantity: number;
  remainingToAdd: number;
  canDecrease: boolean;
  canIncrease: boolean;
  unitPrice: number;
  lineSubtotal: number;
  imageKey: StoreEditorialMediaKey;
  customImageUrl?: string;
}

export function getBagItemBounds(
  item: CartItem,
  product: Product,
  cart: readonly CartItem[]
): BagItemBounds {
  const resolved = resolveVariantRecord(
    product,
    item.selectedColor,
    item.selectedSize,
    cart
  );
  const unitPrice = item.price ?? resolved.price ?? product.price;
  const remainingToAdd = resolved.remainingStock;

  return {
    minQuantity: 1,
    remainingToAdd,
    canDecrease: item.quantity > 1,
    canIncrease: remainingToAdd > 0,
    unitPrice,
    lineSubtotal: unitPrice * item.quantity,
    imageKey: resolved.imageKey,
    customImageUrl: item.image || resolved.customImageUrl,
  };
}

export function updateCartItemQuantityBounded(params: {
  cart: readonly CartItem[];
  products: readonly Product[];
  productId: string;
  color: string;
  size: string;
  delta: number;
}): CartItem[] {
  const { cart, products, productId, color, size, delta } = params;
  if (delta === 0) return [...cart];

  if (delta > 0) {
    const product = products.find((p) => p.id === productId);
    if (!product || !isVariantAvailable(product, color, size, cart)) {
      return [...cart];
    }
  }

  return cart.map((item) => {
    if (
      item.productId !== productId ||
      item.selectedColor !== color ||
      item.selectedSize !== size
    ) {
      return item;
    }
    const nextQty = Math.max(1, item.quantity + delta);
    return { ...item, quantity: nextQty };
  });
}

/**
 * Moves a bag item into customer favorites cleanly without duplicating an
 * already-favorited product ID or dropping the cart item when the user is a guest.
 */
export function saveBagItemToFavorites(params: {
  item: CartItem;
  role: UserRole;
  favorites: readonly string[];
  cart: readonly CartItem[];
}): {
  allowed: boolean;
  nextFavorites: string[];
  nextCart: CartItem[];
} {
  const { item, role, favorites, cart } = params;
  if (role === 'guest') {
    return {
      allowed: false,
      nextFavorites: [...favorites],
      nextCart: [...cart],
    };
  }

  const nextFavorites = favorites.includes(item.productId)
    ? [...favorites]
    : [...favorites, item.productId];

  const nextCart = cart.filter(
    (entry) =>
      !(
        entry.productId === item.productId &&
        entry.selectedColor === item.selectedColor &&
        entry.selectedSize === item.selectedSize
      )
  );

  return {
    allowed: true,
    nextFavorites,
    nextCart,
  };
}

export function resolveBagTabSlideDirection(
  prevTab: 'bag' | 'orders',
  nextTab: 'bag' | 'orders',
  isRtl: boolean
): 1 | -1 {
  if (prevTab === nextTab) return 1;
  const forward = nextTab === 'orders';
  if (isRtl) {
    return forward ? -1 : 1;
  }
  return forward ? 1 : -1;
}

const WARM_TOKENS = ['champagne', 'sand', 'ivory', 'rose', 'pearl', 'gold', 'burgundy'];
const COOL_TOKENS = ['cerulean', 'ice', 'blue', 'silver', 'ivory', 'pearl'];

function sharesBagColorPalette(bagColors: readonly string[], candidateColors: readonly string[]): boolean {
  const cLower = candidateColors.map((c) => c.toLowerCase());
  const cJoined = cLower.join(' ');
  for (const bColor of bagColors) {
    const b = bColor.toLowerCase();
    if (cLower.includes(b)) return true;
    if (WARM_TOKENS.some((tok) => b.includes(tok)) && WARM_TOKENS.some((tok) => cJoined.includes(tok))) {
      return true;
    }
    if (COOL_TOKENS.some((tok) => b.includes(tok)) && COOL_TOKENS.some((tok) => cJoined.includes(tok))) {
      return true;
    }
  }
  return false;
}

export function recommendStylingPiecesForBag(params: {
  cart: readonly CartItem[];
  catalogProducts: readonly Product[];
  limit?: number;
}): StylingRecommendationItem[] {
  const { cart, catalogProducts, limit = 3 } = params;
  if (cart.length === 0) return [];

  const inBagProductIds = new Set(cart.map((c) => c.productId));
  const bagProducts = cart
    .map((item) => ({
      item,
      product: catalogProducts.find((p) => p.id === item.productId),
    }))
    .filter((pair): pair is { item: CartItem; product: Product } => Boolean(pair.product));

  if (bagProducts.length === 0) return [];

  const bagColors = bagProducts.map((pair) => pair.item.selectedColor);
  const hasApparel = bagProducts.some((pair) => pair.product.department === 'womens');
  const hasEvening = bagProducts.some(
    (pair) =>
      pair.product.womensCategory === 'evening' ||
      pair.product.womensCategory === 'dresses' ||
      pair.product.accessoryOccasion === 'evening'
  );
  const hasSummer = bagProducts.some((pair) => pair.product.season === 'summer');
  const hasWinter = bagProducts.some((pair) => pair.product.season === 'winter');

  const scored: StylingRecommendationItem[] = [];

  for (const candidate of catalogProducts) {
    if (inBagProductIds.has(candidate.id)) continue;
    // Strict live inventory check accounting for quantities already reserved in bag
    if (getTotalAvailableProductStock(candidate, cart) <= 0) continue;

    let score = 20;
    let reason: Record<Language, string> = {
      en: 'Curated in-stock RILZ complement for your bag',
      fr: 'Pièce RILZ en stock sélectionnée pour votre panier',
      ar: 'قطعة متوفرة في RILZ تتناغم مع اختيارات حقيبتكِ',
    };

    if (hasApparel && candidate.department === 'accessories') {
      score += 50;
      if (candidate.accessoryCategory === 'necklace') {
        score += hasEvening ? 24 : 14;
        reason = {
          en: 'Lustrous pearl accent tailored for open necklines',
          fr: 'Collier perle lumineux idéal pour vos silhouettes',
          ar: 'عقد لؤلؤي ناعم يكمل أناقة إطلالتكِ',
        };
      } else if (candidate.accessoryCategory === 'watch') {
        score += 20;
        reason = {
          en: 'Slim rose-gold timepiece to anchor your look',
          fr: 'Montre fine or rose pour parfaire votre tenue',
          ar: 'ساعة ذهب وردي رفيعة تزيد الإطلالة فخامة',
        };
      } else if (candidate.accessoryCategory === 'earrings') {
        score += 18;
        reason = {
          en: 'Sculpted gold finish matching your bag palette',
          fr: 'Boucles dorées sculpturales en harmonie avec votre panier',
          ar: 'أقراط ذهبية منحوتة توازن تفاصيل الإطلالة',
        };
      } else if (candidate.accessoryCategory === 'crown' || candidate.accessoryCategory === 'wreath') {
        score += hasEvening ? 22 : 12;
        reason = {
          en: 'Artisanal pearl hairpiece for elevated occasions',
          fr: 'Ornement de coiffure aux perles pour vos occasions',
          ar: 'طوق شعر يدوي باللؤلؤ للمناسبات الراقية',
        };
      }
    } else if (!hasApparel && candidate.department === 'womens') {
      score += 48;
      reason = {
        en: 'Fluid couture silhouette to showcase your chosen accessories',
        fr: 'Silhouette couture pensée pour sublimer vos accessoires',
        ar: 'إطلالة مفصلة تبرز جمال الإكسسوارات المختارة',
      };
    } else if (
      hasApparel &&
      candidate.department === 'womens' &&
      (candidate.womensCategory === 'abayas' || /coat|cashmere/i.test(candidate.name.en))
    ) {
      score += 28;
      reason = {
        en: 'Refined outer layer to complete your ensemble',
        fr: 'Superposition raffinée pour compléter votre tenue',
        ar: 'طبقة خارجية أنيقة تكمل إطلالتكِ قبل إتمام الشراء',
      };
    }

    if (sharesBagColorPalette(bagColors, candidate.colors)) {
      score += 18;
    }
    if (hasEvening && candidate.accessoryOccasion === 'evening') {
      score += 14;
    }
    if (hasSummer && candidate.season === 'summer') {
      score += 10;
    }
    if (hasWinter && candidate.season === 'winter') {
      score += 10;
    }
    score += Math.min(5, candidate.rating);

    scored.push({
      product: candidate,
      reason,
      score,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.product.rating - a.product.rating;
  });

  return scored.slice(0, limit);
}

export function buildPreCheckoutStylingSeed(params: {
  cart: readonly CartItem[];
  catalogProducts: readonly Product[];
  language: Language;
  assistantName: string;
  limit?: number;
}): StylingSessionSeed | null {
  const { cart, catalogProducts, language, assistantName, limit = 3 } = params;
  if (cart.length === 0) return null;

  const firstItem = cart[0];
  const primaryProduct = catalogProducts.find((p) => p.id === firstItem.productId);
  if (!primaryProduct) return null;

  const recommendations = recommendStylingPiecesForBag({
    cart,
    catalogProducts,
    limit,
  });

  const primaryOrderItem = {
    productId: primaryProduct.id,
    name: primaryProduct.name,
    storeName: primaryProduct.storeName,
    price: firstItem.price ?? primaryProduct.price,
    quantity: firstItem.quantity,
    color: firstItem.selectedColor,
    size: firstItem.selectedSize,
    imageKey: primaryProduct.imageKey,
    ...(firstItem.image || primaryProduct.customImageUrl
      ? { customImageUrl: firstItem.image || primaryProduct.customImageUrl }
      : {}),
  };

  const bagItemNames = cart
    .map((ci) => catalogProducts.find((p) => p.id === ci.productId)?.name[language])
    .filter((n): n is string => Boolean(n));

  const bagSummaryLabel =
    bagItemNames.length > 1
      ? `${bagItemNames[0]} (+${bagItemNames.length - 1})`
      : bagItemNames[0] || primaryProduct.name[language];

  const introMessage =
    language === 'ar'
      ? `قبل إتمام الشراء، راجعتُ اختياراتكِ في الحقيبة («${bagSummaryLabel}») وانتقيتُ لكِ ${recommendations.length} قطع متوفرة حالياً في RILZ لإكمال الإطلالة:`
      : language === 'fr'
      ? `Avant de finaliser votre commande, ${assistantName} a analysé votre panier (« ${bagSummaryLabel} ») et sélectionné ${recommendations.length} pièces en stock pour parfaire votre tenue :`
      : `Before you complete checkout, ${assistantName} reviewed your shopping bag (${bagSummaryLabel}) and curated ${recommendations.length} in-stock RILZ pieces to pair with it:`;

  return {
    id: `precheckout-${firstItem.productId}-${Date.now()}`,
    purchasedItem: primaryOrderItem,
    introMessage,
    recommendations,
  };
}

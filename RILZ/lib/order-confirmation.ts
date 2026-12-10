import type {
  CartItem,
  Language,
  Order,
  OrderItem,
  Product,
} from './types';
import { getTotalAvailableProductStock, resolveVariantRecord } from './variant-availability';

export type OrderPaymentStatus = 'paid' | 'pending';

export interface OrderConfirmationCopy {
  title: string;
  message: string;
  statusNotice: string;
  paymentStatusLabel: string;
  orderStatusLabel: string;
  isPaymentConfirmed: boolean;
}

export interface StylingRecommendationItem {
  product: Product;
  reason: Record<Language, string>;
  score: number;
}

export interface StylingSessionSeed {
  id: string;
  purchasedItem: OrderItem;
  introMessage: string;
  recommendations: StylingRecommendationItem[];
}

export function resolveOrderPaymentStatus(order: Pick<Order, 'paymentStatus' | 'paymentMethod'>): OrderPaymentStatus {
  if (order.paymentStatus === 'paid' || order.paymentStatus === 'pending') {
    return order.paymentStatus;
  }
  return order.paymentMethod === 'card' ? 'paid' : 'pending';
}

export function getOrderStatusStepIndex(status: Order['status']): number {
  switch (status) {
    case 'confirmed':
      return 0;
    case 'preparing':
      return 1;
    case 'shipped':
      return 2;
    case 'completed':
      return 3;
    default:
      return 0;
  }
}

export function getOrderStatusLabel(status: Order['status'], language: Language): string {
  const map: Record<Order['status'], Record<Language, string>> = {
    confirmed: {
      en: 'Order Confirmed',
      fr: 'Commande confirmée',
      ar: 'تم تأكيد الطلب',
    },
    preparing: {
      en: 'Preparing in Atelier',
      fr: 'En préparation',
      ar: 'قيد التجهيز في الأتيليه',
    },
    shipped: {
      en: 'Shipped',
      fr: 'Expédiée',
      ar: 'تم الشحن',
    },
    completed: {
      en: 'Delivered',
      fr: 'Livrée',
      ar: 'تم التسليم',
    },
  };
  return map[status][language];
}

export function getOrderPaymentStatusLabel(
  paymentStatus: OrderPaymentStatus,
  language: Language
): string {
  if (paymentStatus === 'paid') {
    return language === 'ar'
      ? 'تم تأكيد الدفع'
      : language === 'fr'
      ? 'Paiement confirmé'
      : 'Payment Confirmed';
  }
  return language === 'ar'
    ? 'الدفع عند الاستلام (معلّق)'
    : language === 'fr'
    ? 'Paiement à la livraison (en attente)'
    : 'Pending (Cash on Delivery)';
}

/**
 * Generates localized confirmation copy grounded strictly in real order data.
 * Never claims an order is being prepared/packaged/shipped before the order status confirms it,
 * and never claims payment is confirmed when paymentStatus is pending (e.g. COD).
 */
export function getOrderConfirmationCopy(
  order: Pick<Order, 'orderNumber' | 'status' | 'paymentStatus' | 'paymentMethod'>,
  language: Language
): OrderConfirmationCopy {
  const paymentStatus = resolveOrderPaymentStatus(order);
  const isPaymentConfirmed = paymentStatus === 'paid';
  const orderNum = order.orderNumber;

  const title =
    language === 'ar'
      ? 'شكراً لاختياركِ RILZ'
      : language === 'fr'
      ? "Merci d'avoir choisi RILZ"
      : 'Thank You for Choosing RILZ';

  let message: string;
  if (language === 'ar') {
    if (order.status === 'confirmed') {
      message = isPaymentConfirmed
        ? `تم تأكيد طلبكِ رقم ${orderNum} وتأكيد الدفع بنجاح، وسينتقل إلى مرحلة التجهيز بعناية في الأتيليه ليصل إليكِ بأجمل صورة.`
        : `تم تأكيد طلبكِ رقم ${orderNum} بنجاح مع خيار الدفع عند الاستلام، وسيتم تحضير قطعكِ بعناية فور بدء التجهيز في الأتيليه.`;
    } else if (order.status === 'preparing') {
      message = `تم تأكيد طلبكِ رقم ${orderNum} بنجاح، وبدأت رحلتنا في تحضير قطعكِ بعناية لتصل إليكِ بأجمل صورة.`;
    } else if (order.status === 'shipped') {
      message = `طلبكِ رقم ${orderNum} في طريقه إليكِ الآن بعد تجهيزه بعناية في الأتيليه.`;
    } else {
      message = `اكتمل تسليم طلبكِ رقم ${orderNum} بنجاح. نتمنى لكِ إطلالة متألقة من RILZ.`;
    }
  } else if (language === 'fr') {
    if (order.status === 'confirmed') {
      message = isPaymentConfirmed
        ? `Votre commande n° ${orderNum} et votre paiement sont confirmés. Vos pièces sont prêtes à entrer en préparation avec le soin d'un atelier de mode.`
        : `Votre commande n° ${orderNum} est confirmée avec paiement à la livraison. Vos pièces seront préparées avec le soin d'un atelier de mode.`;
    } else if (order.status === 'preparing') {
      message = `Votre commande n° ${orderNum} est confirmée. Vos pièces sont préparées avec le soin et l'attention d'un atelier de mode.`;
    } else if (order.status === 'shipped') {
      message = `Votre commande n° ${orderNum} a été expédiée avec soin depuis l'atelier.`;
    } else {
      message = `Votre commande n° ${orderNum} a bien été livrée.`;
    }
  } else {
    if (order.status === 'confirmed') {
      message = isPaymentConfirmed
        ? `Your order #${orderNum} and payment have been successfully confirmed. Your selected pieces are scheduled for luxury atelier care and preparation.`
        : `Your order #${orderNum} has been successfully confirmed for Cash on Delivery. Your selected pieces are scheduled for luxury atelier preparation.`;
    } else if (order.status === 'preparing') {
      message = `Your order #${orderNum} has been successfully confirmed. Your selected pieces are being prepared with the care and attention of a luxury atelier.`;
    } else if (order.status === 'shipped') {
      message = `Your order #${orderNum} has been dispatched with the care of a luxury atelier.`;
    } else {
      message = `Your order #${orderNum} has been delivered. Enjoy your RILZ curation.`;
    }
  }

  const orderStatusLabel = getOrderStatusLabel(order.status, language);
  const paymentStatusLabel = getOrderPaymentStatusLabel(paymentStatus, language);
  const statusNotice = `${orderStatusLabel} · ${paymentStatusLabel}`;

  return {
    title,
    message,
    statusNotice,
    paymentStatusLabel,
    orderStatusLabel,
    isPaymentConfirmed,
  };
}

export function canSubmitCheckoutOrder(params: {
  isSubmitting: boolean;
  cartLength: number;
}): boolean {
  return !params.isSubmitting && params.cartLength > 0;
}

export function resolveVerifiedAddressCoords(address: string): { lat: number; lng: number } | undefined {
  const normalized = address.trim().toLowerCase();
  if (!normalized) return undefined;
  if (normalized.includes('montaigne') && normalized.includes('paris')) {
    return { lat: 48.8667, lng: 2.3075 };
  }
  if (normalized.includes('paris')) {
    return { lat: 48.8566, lng: 2.3522 };
  }
  if (normalized.includes('riyadh') || normalized.includes('الرياض')) {
    return { lat: 24.7136, lng: 46.6753 };
  }
  if (normalized.includes('nice')) {
    return { lat: 43.7102, lng: 7.262 };
  }
  if (normalized.includes('dubai') || normalized.includes('دبي')) {
    return { lat: 25.2048, lng: 55.2708 };
  }
  if (normalized.includes('london') || normalized.includes('لندن')) {
    return { lat: 51.5072, lng: -0.1276 };
  }
  return undefined;
}

export function buildConfirmedOrder(params: {
  cart: readonly CartItem[];
  products: readonly Product[];
  address: string;
  paymentMethod: 'card' | 'cod';
  total: number;
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  deliveryMethod?: 'standard' | 'express';
  deliveryFeeDetermined?: boolean;
  taxAmount?: number;
  giftWrapping?: boolean;
  giftNote?: string;
  customerId?: string;
  estimatedDeliveryAt?: string;
  now?: number;
  randomSuffix?: number;
}): Order | null {
  const {
    cart,
    products,
    address,
    paymentMethod,
    total,
    subtotal: providedSubtotal,
    discount: providedDiscount,
    deliveryFee: providedDeliveryFee,
    deliveryMethod = 'standard',
    deliveryFeeDetermined: providedFeeDetermined,
    taxAmount: providedTaxAmount,
    giftWrapping = false,
    giftNote = '',
    customerId,
    estimatedDeliveryAt: providedEstimatedDeliveryAt,
    now = Date.now(),
    randomSuffix,
  } = params;
  if (cart.length === 0) return null;

  let primaryStoreId: string | undefined;
  const items: OrderItem[] = cart
    .map((item): OrderItem | null => {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) return null;
      if (!primaryStoreId) primaryStoreId = prod.storeId;
      const variant = resolveVariantRecord(prod, item.selectedColor, item.selectedSize);
      return {
        productId: prod.id,
        name: prod.name,
        storeName: prod.storeName,
        price: item.price ?? variant.price ?? prod.price,
        quantity: Math.max(1, item.quantity),
        color: item.selectedColor || variant.color,
        size: item.selectedSize || variant.size,
        imageKey: variant.imageKey || prod.imageKey,
        ...(item.image || variant.customImageUrl || prod.customImageUrl
          ? { customImageUrl: item.image || variant.customImageUrl || prod.customImageUrl }
          : {}),
      };
    })
    .filter((x): x is OrderItem => x !== null);

  if (items.length === 0) return null;

  const code =
    typeof randomSuffix === 'number'
      ? Math.max(1000, Math.min(9999, Math.round(randomSuffix)))
      : Math.floor(1100 + Math.random() * 8800);

  const trimmedNote = giftNote.trim();
  const resolvedAddress = address.trim() || '24 Avenue Montaigne, Paris';
  const destinationCoords = resolveVerifiedAddressCoords(resolvedAddress);

  const itemsSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const resolvedSubtotal =
    typeof providedSubtotal === 'number' ? providedSubtotal : itemsSubtotal;
  const resolvedDiscount =
    typeof providedDiscount === 'number' ? Math.max(0, providedDiscount) : 0;
  const resolvedTax =
    typeof providedTaxAmount === 'number' ? Math.max(0, providedTaxAmount) : 0;
  const resolvedDeliveryFee =
    typeof providedDeliveryFee === 'number'
      ? Math.max(0, providedDeliveryFee)
      : Math.max(0, total - (resolvedSubtotal - resolvedDiscount) - resolvedTax);
  const resolvedFeeDetermined =
    typeof providedFeeDetermined === 'boolean'
      ? providedFeeDetermined
      : resolvedAddress.trim().length >= 5;

  const defaultEtaOffsetMs = (deliveryMethod === 'express' ? 15 : 25) * 60_000;
  const resolvedEstimatedDeliveryAt =
    providedEstimatedDeliveryAt?.trim() ||
    new Date(now + defaultEtaOffsetMs).toISOString();

  return {
    id: `ord-${now}-${code}`,
    orderNumber: `RLZ-${code}`,
    createdAt: new Date(now).toISOString().slice(0, 10),
    status: 'confirmed',
    paymentStatus: paymentMethod === 'card' ? 'paid' : 'pending',
    estimatedDeliveryAt: resolvedEstimatedDeliveryAt,
    subtotal: resolvedSubtotal,
    discount: resolvedDiscount,
    deliveryFee: resolvedDeliveryFee,
    deliveryMethod,
    deliveryFeeDetermined: resolvedFeeDetermined,
    taxAmount: resolvedTax,
    total,
    items,
    shippingAddress: resolvedAddress,
    paymentMethod,
    ...(customerId ? { customerId } : {}),
    ...(primaryStoreId ? { storeId: primaryStoreId } : {}),
    ...(destinationCoords ? { destinationCoords } : {}),
    ...(giftWrapping
      ? {
          giftWrapping: true,
          ...(trimmedNote ? { giftNote: trimmedNote } : {}),
        }
      : {}),
  };
}

export interface OrderInvoiceSummary {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  deliveryFeeDetermined: boolean;
  deliveryMethod: 'standard' | 'express';
  taxAmount: number;
  finalTotal: number;
}

export function resolveOrderInvoiceBreakdown(order: Pick<
  Order,
  | 'items'
  | 'subtotal'
  | 'discount'
  | 'deliveryFee'
  | 'deliveryMethod'
  | 'deliveryFeeDetermined'
  | 'taxAmount'
  | 'total'
  | 'shippingAddress'
>): OrderInvoiceSummary {
  const itemsSubtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subtotal = typeof order.subtotal === 'number' ? order.subtotal : itemsSubtotal;
  const discount = typeof order.discount === 'number' ? Math.max(0, order.discount) : 0;
  const taxAmount = typeof order.taxAmount === 'number' ? Math.max(0, order.taxAmount) : 0;
  const deliveryFee =
    typeof order.deliveryFee === 'number'
      ? Math.max(0, order.deliveryFee)
      : Math.max(0, order.total - Math.max(0, subtotal - discount) - taxAmount);
  const deliveryFeeDetermined =
    typeof order.deliveryFeeDetermined === 'boolean'
      ? order.deliveryFeeDetermined
      : order.shippingAddress.trim().length >= 5;
  const deliveryMethod = order.deliveryMethod === 'express' ? 'express' : 'standard';

  return {
    subtotal,
    discount,
    deliveryFee,
    deliveryFeeDetermined,
    deliveryMethod,
    taxAmount,
    finalTotal: order.total,
  };
}

export type CarouselStepAction = 'next' | 'prev' | 'reset';

export function resolveCarouselState(
  itemCount: number,
  currentIndex: number,
  action: CarouselStepAction | { goto: number }
): {
  isCarouselEnabled: boolean;
  activeIndex: number;
  direction: 1 | -1;
} {
  if (itemCount <= 1) {
    return {
      isCarouselEnabled: false,
      activeIndex: 0,
      direction: 1,
    };
  }

  const safeCurrent = Math.max(0, Math.min(itemCount - 1, Math.trunc(currentIndex)));

  if (action === 'reset') {
    return {
      isCarouselEnabled: true,
      activeIndex: 0,
      direction: 1,
    };
  }

  if (action === 'next') {
    return {
      isCarouselEnabled: true,
      activeIndex: (safeCurrent + 1) % itemCount,
      direction: 1,
    };
  }

  if (action === 'prev') {
    return {
      isCarouselEnabled: true,
      activeIndex: (safeCurrent - 1 + itemCount) % itemCount,
      direction: -1,
    };
  }

  const nextTarget = Math.max(0, Math.min(itemCount - 1, Math.trunc(action.goto)));
  return {
    isCarouselEnabled: true,
    activeIndex: nextTarget,
    direction: nextTarget >= safeCurrent ? 1 : -1,
  };
}

export function formatCarouselCounter(
  activeIndex: number,
  totalCount: number,
  language: Language
): string {
  const safeTotal = Math.max(1, totalCount);
  const safeCurrent = Math.max(1, Math.min(safeTotal, activeIndex + 1));
  const curStr = String(safeCurrent).padStart(2, '0');
  const totStr = String(safeTotal).padStart(2, '0');
  if (language === 'ar') {
    return `${curStr} من ${totStr}`;
  }
  return `${curStr} / ${totStr}`;
}

const WARM_PALETTE_TOKENS = ['champagne', 'sand', 'ivory', 'rose', 'pearl', 'gold', 'burgundy'];
const COOL_PALETTE_TOKENS = ['cerulean', 'ice', 'blue', 'silver', 'ivory', 'pearl'];

function sharesPaletteFamily(purchasedColor: string, candidateColors: readonly string[]): boolean {
  const p = purchasedColor.toLowerCase();
  const cJoined = candidateColors.join(' ').toLowerCase();
  if (candidateColors.some((c) => c.toLowerCase() === p)) return true;
  const pWarm = WARM_PALETTE_TOKENS.some((t) => p.includes(t));
  const cWarm = WARM_PALETTE_TOKENS.some((t) => cJoined.includes(t));
  if (pWarm && cWarm) return true;
  const pCool = COOL_PALETTE_TOKENS.some((t) => p.includes(t));
  const cCool = COOL_PALETTE_TOKENS.some((t) => cJoined.includes(t));
  return pCool && cCool;
}

export function recommendStylingPiecesForOrderItem(params: {
  purchasedItem: OrderItem;
  catalogProducts: readonly Product[];
  excludeProductIds?: readonly string[];
  limit?: number;
}): StylingRecommendationItem[] {
  const { purchasedItem, catalogProducts, excludeProductIds = [], limit = 3 } = params;
  const purchasedProduct = catalogProducts.find((p) => p.id === purchasedItem.productId);
  const purchasedDept = purchasedProduct?.department ?? 'womens';
  const isEveningPurchased =
    purchasedProduct?.womensCategory === 'evening' ||
    purchasedProduct?.womensCategory === 'dresses' ||
    purchasedProduct?.accessoryOccasion === 'evening' ||
    /evening|gown|silk|velvet|سهرة|soirée/i.test(purchasedItem.name.en);
  const isWinterPurchased = purchasedProduct?.season === 'winter';
  const isSummerPurchased = purchasedProduct?.season === 'summer';

  const excluded = new Set([purchasedItem.productId, ...excludeProductIds]);
  const scored: StylingRecommendationItem[] = [];

  for (const candidate of catalogProducts) {
    if (excluded.has(candidate.id)) continue;
    // Strict inventory verification: only recommend genuinely available in-stock pieces
    if (getTotalAvailableProductStock(candidate) <= 0) continue;

    let score = 20;
    let reason: Record<Language, string> = {
      en: `Harmonizes with ${purchasedItem.color} tones`,
      fr: `S'harmonise avec les nuances ${purchasedItem.color}`,
      ar: `يتناغم بأناقة مع درجات ${purchasedItem.color}`,
    };

    // Cross-department pairing is strongest for complete outfit styling
    if (purchasedDept === 'womens' && candidate.department === 'accessories') {
      score += 48;
      if (candidate.accessoryCategory === 'necklace') {
        score += isEveningPurchased ? 24 : 14;
        reason = {
          en: 'Refined neckline accent for your silhouette',
          fr: 'Accent raffiné pour sublimer votre décolleté',
          ar: 'لمسة لؤلؤية تبرز تفاصيل الإطلالة',
        };
      } else if (candidate.accessoryCategory === 'watch') {
        score += 20;
        reason = {
          en: 'Timeless rose-gold wrist pairing',
          fr: 'Association horlogère or rose intemporelle',
          ar: 'ساعة ذهب وردي تكمل الإطلالة بفخامة هادئة',
        };
      } else if (candidate.accessoryCategory === 'earrings') {
        score += 18;
        reason = {
          en: 'Sculptural gold finish for balanced proportion',
          fr: 'Finition dorée sculpturale parfaitement équilibrée',
          ar: 'أقراط ذهبية منحوتة تمنح توازناً راقياً',
        };
      } else if (candidate.accessoryCategory === 'crown' || candidate.accessoryCategory === 'wreath') {
        score += isEveningPurchased ? 22 : 10;
        reason = {
          en: 'Artisanal hairpiece for formal moments',
          fr: 'Ornement capillaire artisanal pour vos soirées',
          ar: 'تفصيل شعر يدوي راقٍ للمناسبات الخاصة',
        };
      }
    } else if (purchasedDept === 'accessories' && candidate.department === 'womens') {
      score += 48;
      reason = {
        en: `Tailored silhouette to showcase your ${purchasedItem.color} piece`,
        fr: `Silhouette pensée pour mettre en valeur votre pièce ${purchasedItem.color}`,
        ar: `إطلالة مفصّلة تبرز جمال قطعتكِ المختارة`,
      };
    } else if (purchasedDept === 'womens' && candidate.department === 'womens') {
      // Complementary layering (coat/abaya over dress, etc.)
      if (
        (purchasedProduct?.womensCategory === 'dresses' ||
          purchasedProduct?.womensCategory === 'evening') &&
        candidate.womensCategory === 'abayas'
      ) {
        score += 30;
        reason = {
          en: 'Effortless sheer & linen outer layer',
          fr: 'Superposition fluide en lin et soie',
          ar: 'طبقة خارجية انسيابية تكمّل الفستان برقي',
        };
      } else if (
        isEveningPurchased &&
        candidate.season === 'winter' &&
        /coat|cashmere|wool/i.test(candidate.name.en)
      ) {
        score += 32;
        reason = {
          en: 'Structured evening outerwear for cooler nights',
          fr: 'Manteau structuré idéal pour vos sorties du soir',
          ar: 'معطف كشمير فاخر يرافق إطلالة المساء',
        };
      }
    }

    if (sharesPaletteFamily(purchasedItem.color, candidate.colors)) {
      score += 18;
    }

    if (isEveningPurchased && candidate.accessoryOccasion === 'evening') {
      score += 16;
    }
    if (isWinterPurchased && candidate.season === 'winter') {
      score += 12;
    }
    if (isSummerPurchased && candidate.season === 'summer') {
      score += 12;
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

export function buildStylingSessionSeed(params: {
  orderId: string;
  purchasedItem: OrderItem;
  catalogProducts: readonly Product[];
  language: Language;
  assistantName: string;
  limit?: number;
}): StylingSessionSeed {
  const { orderId, purchasedItem, catalogProducts, language, assistantName, limit = 3 } = params;
  const recommendations = recommendStylingPiecesForOrderItem({
    purchasedItem,
    catalogProducts,
    limit,
  });

  const itemName = purchasedItem.name[language];
  const introMessage =
    language === 'ar'
      ? `يسعدني تنسيق إطلالتكِ مع «${itemName}» (${purchasedItem.color}) من ${purchasedItem.storeName}! اخترتُ لكِ هذه القطع المتوفرة حالياً في RILZ لتتناغم معها:`
      : language === 'fr'
      ? `Avec plaisir ! Voici ${recommendations.length} pièces actuellement en stock sur RILZ choisies par ${assistantName} pour sublimer « ${itemName} » (${purchasedItem.color}) de ${purchasedItem.storeName} :`
      : `I curated ${recommendations.length} in-stock RILZ pieces to complement your ${purchasedItem.color} ${itemName} from ${purchasedItem.storeName}:`;

  return {
    id: `style-${orderId}-${purchasedItem.productId}-${Date.now()}`,
    purchasedItem,
    introMessage,
    recommendations,
  };
}

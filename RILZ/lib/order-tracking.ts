import type {
  CourierTelemetry,
  GeoCoordinates,
  Language,
  Order,
  OrderTrackingEvent,
  Store,
  UserAccount,
} from './types';

export type OrderJourneyStageNumber = 0 | 1 | 2 | 3;

export interface ProjectedMapPoint {
  x: number;
  y: number;
}

export interface TrackingTimelineRow {
  id: string;
  stageKey: 'confirmed' | 'accepted' | 'in_transit' | 'delivered';
  title: string;
  detail: string;
  timestamp?: string;
  completed: boolean;
  active: boolean;
}

export interface EstimatedDeliveryInfo {
  available: boolean;
  hasExactTimestamp: boolean;
  targetTimestampMs: number | null;
  formatted: string | null;
  fallbackMessage: string;
}

export type DeliveryCountdownState =
  | 'unavailable'
  | 'date_only'
  | 'counting_down'
  | 'expired';

export interface EstimatedDeliveryCountdownInfo {
  state: DeliveryCountdownState;
  formattedDateTime: string | null;
  countdownText: string | null;
  targetTimestampMs: number | null;
  remainingMs: number | null;
  etaKey: string | null;
  fallbackMessage: string;
}

export interface StoreContactInfo {
  storeId: string | null;
  storeName: string;
  phone: string | null;
  telHref: string | null;
  email: string | null;
  address: string | null;
}

export interface OrderTrackingSnapshot {
  order: Order;
  store: Store | null;
  storeName: string;
  stageNumber: OrderJourneyStageNumber;
  /** Percentage [0..100] from inline-start of the 3-column stage header */
  needleStartPercent: number;
  /** Ratio [0..1] across the connector line from Stage 1 center to Stage 3 center */
  connectorFillRatio: number;
  badgeText: '•' | '1' | '2' | '3';
  stage1Active: boolean;
  stage2Active: boolean;
  stage3Active: boolean;
  awaitingStoreAcceptance: boolean;
  isDelivered: boolean;
  canCompleteOrder: boolean;
  estimatedDeliveryInfo: EstimatedDeliveryInfo;
  shouldAnimateWheels: boolean;
  shouldAnimateMarkers: boolean;
  canViewDestination: boolean;
  destinationPrivacyNote?: string;
  storeOrigin: {
    label: string;
    city: string;
    coords: GeoCoordinates;
  } | null;
  customerDestination: {
    label: string;
    address: string;
    coords: GeoCoordinates | null;
  } | null;
  mapRouteReady: boolean;
  mapUnavailableReason?: string;
  courierLocation: CourierTelemetry | null;
  liveCourierUnavailable: boolean;
  timeline: TrackingTimelineRow[];
}

export interface RectGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FlyTransformDelta {
  dx: number;
  dy: number;
  scaleX: number;
  scaleY: number;
}

export function isOrderActiveForTrackingButton(order: Pick<Order, 'status'>): boolean {
  return order.status === 'confirmed' || order.status === 'preparing' || order.status === 'shipped';
}

export function resolveOrderStore(
  order: Pick<Order, 'storeId' | 'items'>,
  stores: readonly Store[]
): Store | null {
  if (order.storeId) {
    const byId = stores.find((s) => s.id === order.storeId);
    if (byId) return byId;
  }
  const firstStoreName = order.items[0]?.storeName;
  if (firstStoreName) {
    const byName = stores.find(
      (s) =>
        s.name.en === firstStoreName ||
        s.name.fr === firstStoreName ||
        s.name.ar === firstStoreName
    );
    if (byName) return byName;
  }
  return null;
}

export function resolveStoreContactInfo(
  order: Pick<Order, 'storeId' | 'items'>,
  stores: readonly Store[],
  language: Language
): StoreContactInfo {
  const store = resolveOrderStore(order, stores);
  const storeId = store?.id ?? order.storeId ?? null;
  const storeName = store?.name[language] ?? order.items[0]?.storeName ?? 'RILZ Atelier';
  const rawPhone = store?.phone?.trim() || null;
  let telHref: string | null = null;
  if (rawPhone) {
    const normalizedDigits = rawPhone.replace(/[^\d+]/g, '');
    if (normalizedDigits.length >= 4) {
      telHref = `tel:${normalizedDigits}`;
    }
  }
  return {
    storeId,
    storeName,
    phone: rawPhone,
    telHref,
    email: store?.ownerEmail?.trim() || null,
    address: store?.location?.address ?? null,
  };
}

export function ensureActiveOrderCountdownEtas(
  orders: readonly Order[],
  nowMs: number = Date.now()
): Order[] {
  let changed = false;
  const next = orders.map((order) => {
    if (!isOrderActiveForTrackingButton(order)) {
      return order;
    }
    const existingRaw = (order.estimatedDeliveryAt ?? '').trim();
    if (existingRaw && !Number.isNaN(Date.parse(existingRaw))) {
      return order;
    }
    const durationMinutes =
      order.deliveryMethod === 'express'
        ? 15
        : order.status === 'shipped'
        ? 12
        : 25;
    changed = true;
    return {
      ...order,
      estimatedDeliveryAt: new Date(nowMs + durationMinutes * 60_000).toISOString(),
    };
  });
  return changed ? next : [...orders];
}

export function canUserViewOrderPrivateLocation(
  order: Pick<Order, 'customerId' | 'storeId' | 'items'>,
  user: Pick<UserAccount, 'id' | 'role' | 'ownedStoreId'> | null | undefined,
  store: Store | null
): boolean {
  if (!user || user.role === 'guest') {
    return Boolean(order.customerId && user?.id && order.customerId === user.id);
  }
  if (user.role === 'admin') return true;
  if (user.role === 'store_owner') {
    if (store && user.ownedStoreId === store.id) return true;
    return Boolean(order.customerId && order.customerId === user.id);
  }
  if (!order.customerId) return true;
  return order.customerId === user.id;
}

export function getEligibleActiveOrders(
  orders: readonly Order[],
  user: Pick<UserAccount, 'id' | 'role'> | null | undefined
): Order[] {
  if (!user) return [];
  return orders.filter((order) => {
    if (!isOrderActiveForTrackingButton(order)) return false;
    if (user.role === 'guest') {
      return Boolean(order.customerId && order.customerId === user.id);
    }
    if (!order.customerId) {
      return true;
    }
    return order.customerId === user.id;
  });
}

export function deriveStageNumber(order: Pick<Order, 'status' | 'storeAcceptedAt'>): OrderJourneyStageNumber {
  if (order.status === 'completed') return 3;
  if (order.status === 'shipped') return 2;
  if (order.status === 'preparing') return 1;
  if (order.status === 'confirmed' && Boolean(order.storeAcceptedAt)) return 1;
  return 0;
}

function isValidCoordinatePair(coords: GeoCoordinates | null | undefined): coords is GeoCoordinates {
  if (!coords) return false;
  return (
    typeof coords.lat === 'number' &&
    typeof coords.lng === 'number' &&
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    Math.abs(coords.lat) <= 90 &&
    Math.abs(coords.lng) <= 180
  );
}

export function canCustomerCompleteOrder(order: Pick<Order, 'status'>): boolean {
  // Strictly available ONLY before Stage 2 ('shipped' / "On Its Way") and never once shipped or completed
  return order.status === 'confirmed' || order.status === 'preparing';
}

export function completeCustomerOrder(
  order: Order,
  nowIso: string = new Date().toISOString()
): Order {
  if (!canCustomerCompleteOrder(order)) {
    return order;
  }
  const displayStamp = nowIso.slice(0, 16).replace('T', ' ');
  const existingEvents: OrderTrackingEvent[] = order.trackingEvents ? [...order.trackingEvents] : [];
  return {
    ...order,
    status: 'completed',
    storeAcceptedAt: order.storeAcceptedAt ?? displayStamp,
    deliveredAt: order.deliveredAt ?? displayStamp,
    courierLocation: undefined,
    trackingEvents: [
      ...existingEvents,
      {
        id: `evt-customer-complete-${Date.now()}-${existingEvents.length + 1}`,
        stage: 'delivered',
        label: {
          en: 'Order Marked Complete by Customer',
          fr: 'Commande confirmée reçue par la cliente',
          ar: 'تم تأكيد استلام الطلب من العميلة',
        },
        timestamp: displayStamp,
      },
    ],
  };
}

export function formatEstimatedDeliveryTime(
  order: Pick<Order, 'estimatedDeliveryAt' | 'estimatedDelivery'>,
  language: Language,
  timeZone?: string
): EstimatedDeliveryInfo {
  const fallbackMessage =
    language === 'ar'
      ? 'سيتوفر وقت التوصيل المتوقع قريباً.'
      : language === 'fr'
      ? 'L’heure de livraison estimée sera disponible prochainement.'
      : 'Estimated delivery time will be available soon.';

  const raw = (order.estimatedDeliveryAt ?? order.estimatedDelivery ?? '').trim();
  if (!raw) {
    return {
      available: false,
      hasExactTimestamp: false,
      targetTimestampMs: null,
      formatted: null,
      fallbackMessage,
    };
  }

  const locale = language === 'ar' ? 'ar-SA' : language === 'fr' ? 'fr-FR' : 'en-US';
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);

  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const localDate = new Date(year, month - 1, day);
    if (
      !Number.isNaN(localDate.getTime()) &&
      localDate.getFullYear() === year &&
      localDate.getMonth() === month - 1 &&
      localDate.getDate() === day
    ) {
      const formatter = new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return {
        available: true,
        hasExactTimestamp: false,
        targetTimestampMs: null,
        formatted: formatter.format(localDate),
        fallbackMessage,
      };
    }
    return {
      available: false,
      hasExactTimestamp: false,
      targetTimestampMs: null,
      formatted: null,
      fallbackMessage,
    };
  }

  const normalizedIso = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw)
    ? raw.replace(' ', 'T')
    : raw;
  const parsed = new Date(normalizedIso);
  if (Number.isNaN(parsed.getTime())) {
    return {
      available: false,
      hasExactTimestamp: false,
      targetTimestampMs: null,
      formatted: null,
      fallbackMessage,
    };
  }

  const formatOptions: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    ...(timeZone ? { timeZone } : {}),
  };

  const formatter = new Intl.DateTimeFormat(locale, formatOptions);
  return {
    available: true,
    hasExactTimestamp: true,
    targetTimestampMs: parsed.getTime(),
    formatted: formatter.format(parsed),
    fallbackMessage,
  };
}

export function formatCountdownDuration(remainingMs: number, _language?: Language): string {
  const totalSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (hours >= 1) {
    const hh = String(hours).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  return `${mm}:${ss}`;
}

export function shouldShowTrackingCountdown(order: Pick<Order, 'status'>): boolean {
  return isOrderActiveForTrackingButton(order);
}

export function computeEstimatedDeliveryCountdown(
  order: Pick<Order, 'estimatedDeliveryAt' | 'estimatedDelivery'>,
  language: Language,
  nowMs: number = Date.now(),
  timeZone?: string
): EstimatedDeliveryCountdownInfo {
  const info = formatEstimatedDeliveryTime(order, language, timeZone);
  const rawKey = (order.estimatedDeliveryAt ?? order.estimatedDelivery ?? '').trim() || null;

  if (!info.available) {
    return {
      state: 'unavailable',
      formattedDateTime: null,
      countdownText: null,
      targetTimestampMs: null,
      remainingMs: null,
      etaKey: null,
      fallbackMessage: info.fallbackMessage,
    };
  }

  if (!info.hasExactTimestamp || info.targetTimestampMs === null) {
    return {
      state: 'date_only',
      formattedDateTime: info.formatted,
      countdownText: null,
      targetTimestampMs: null,
      remainingMs: null,
      etaKey: rawKey,
      fallbackMessage: info.fallbackMessage,
    };
  }

  const remainingMs = info.targetTimestampMs - nowMs;
  if (remainingMs <= 0) {
    const expiredText = '00:00';
    return {
      state: 'expired',
      formattedDateTime: info.formatted,
      countdownText: expiredText,
      targetTimestampMs: info.targetTimestampMs,
      remainingMs: 0,
      etaKey: rawKey,
      fallbackMessage: info.fallbackMessage,
    };
  }

  return {
    state: 'counting_down',
    formattedDateTime: info.formatted,
    countdownText: formatCountdownDuration(remainingMs, language),
    targetTimestampMs: info.targetTimestampMs,
    remainingMs,
    etaKey: rawKey,
    fallbackMessage: info.fallbackMessage,
  };
}

export function canCustomerConfirmArrival(
  order: Pick<Order, 'status' | 'estimatedDeliveryAt' | 'estimatedDelivery'>,
  nowMs: number = Date.now()
): boolean {
  if (!isOrderActiveForTrackingButton(order)) {
    return false;
  }
  const eta = formatEstimatedDeliveryTime(order, 'en');
  return eta.hasExactTimestamp && eta.targetTimestampMs !== null && eta.targetTimestampMs <= nowMs;
}

export function confirmCustomerOrderArrival(
  order: Order,
  nowIso: string = new Date().toISOString(),
  nowMs?: number
): Order {
  const parsedNow = Date.parse(nowIso);
  const effectiveNowMs =
    typeof nowMs === 'number' && Number.isFinite(nowMs)
      ? nowMs
      : Number.isFinite(parsedNow)
      ? parsedNow
      : Date.now();

  if (!canCustomerConfirmArrival(order, effectiveNowMs)) {
    return order;
  }

  const displayStamp = nowIso.slice(0, 16).replace('T', ' ');
  const existingEvents: OrderTrackingEvent[] = order.trackingEvents ? [...order.trackingEvents] : [];
  return {
    ...order,
    status: 'completed',
    storeAcceptedAt: order.storeAcceptedAt ?? displayStamp,
    dispatchedAt: order.dispatchedAt ?? displayStamp,
    deliveredAt: order.deliveredAt ?? displayStamp,
    courierLocation: undefined,
    trackingAcknowledgedDelivered: true,
    trackingEvents: [
      ...existingEvents,
      {
        id: `evt-customer-arrival-${Date.now()}-${existingEvents.length + 1}`,
        stage: 'delivered',
        label: {
          en: 'Delivery Confirmed by Customer',
          fr: 'Réception confirmée par la cliente',
          ar: 'أكدت العميلة استلام الطلب',
        },
        timestamp: displayStamp,
      },
    ],
  };
}

export function deriveOrderTrackingSnapshot(params: {
  order: Order;
  stores: readonly Store[];
  user: Pick<UserAccount, 'id' | 'role' | 'ownedStoreId'> | null | undefined;
  language: Language;
  isPanelOpen: boolean;
  reducedMotion: boolean;
  isPageVisible?: boolean;
  timeZone?: string;
}): OrderTrackingSnapshot {
  const {
    order,
    stores,
    user,
    language,
    isPanelOpen,
    reducedMotion,
    isPageVisible = true,
    timeZone,
  } = params;

  const store = resolveOrderStore(order, stores);
  const storeName = store?.name[language] ?? order.items[0]?.storeName ?? 'RILZ Atelier';
  const stageNumber = deriveStageNumber(order);

  const needleStartPercent =
    stageNumber === 0 ? 16.6667 : stageNumber === 1 ? 16.6667 : stageNumber === 2 ? 50 : 83.3333;
  const connectorFillRatio =
    stageNumber === 0 ? 0 : stageNumber === 1 ? 0.04 : stageNumber === 2 ? 0.5 : 1;
  const badgeText: '•' | '1' | '2' | '3' =
    stageNumber === 0 ? '•' : stageNumber === 1 ? '1' : stageNumber === 2 ? '2' : '3';

  const stage1Active = stageNumber >= 1;
  const stage2Active = stageNumber >= 2;
  const stage3Active = stageNumber === 3;
  const awaitingStoreAcceptance = stageNumber === 0;
  const isDelivered = stageNumber === 3;
  const canCompleteOrder = canCustomerCompleteOrder(order);
  const estimatedDeliveryInfo = formatEstimatedDeliveryTime(order, language, timeZone);

  const animationsPermitted = isPanelOpen && !reducedMotion && isPageVisible;
  const shouldAnimateWheels = animationsPermitted && stageNumber === 2;
  const shouldAnimateMarkers = animationsPermitted;

  const canViewDestination = canUserViewOrderPrivateLocation(order, user, store);

  const storeOrigin =
    store?.location && isValidCoordinatePair(store.location.coords)
      ? {
          label: store.location.label[language],
          city: store.location.city,
          coords: store.location.coords,
        }
      : null;

  const validDestCoords =
    canViewDestination && isValidCoordinatePair(order.destinationCoords)
      ? order.destinationCoords
      : null;

  const customerDestination = canViewDestination
    ? {
        label:
          language === 'ar'
            ? 'وجهة العميلة'
            : language === 'fr'
            ? 'Adresse de livraison'
            : 'Customer Destination',
        address: order.shippingAddress,
        coords: validDestCoords,
      }
    : null;

  const destinationPrivacyNote = !canViewDestination
    ? language === 'ar'
      ? 'عنوان التوصيل الدقيق محمي ولا يظهر إلا لصاحبة الطلب بعد تسجيل الدخول.'
      : language === 'fr'
      ? "L'adresse exacte est protégée et visible uniquement par la cliente authentifiée."
      : 'Exact delivery address and map pin are private and visible only to the authenticated order owner.'
    : undefined;

  const mapRouteReady = Boolean(storeOrigin && customerDestination?.coords);

  let mapUnavailableReason: string | undefined;
  if (!canViewDestination) {
    mapUnavailableReason = destinationPrivacyNote;
  } else if (!storeOrigin && !customerDestination?.coords) {
    mapUnavailableReason =
      language === 'ar'
        ? 'إحداثيات المتجر ووجهة التوصيل غير متوفرة حالياً على الخريطة، بينما تبقى مراحل الطلب محدثة بدقة.'
        : language === 'fr'
        ? "Les coordonnées de la boutique et de livraison ne sont pas encore disponibles ; l'avancement des étapes reste exact."
        : 'Store and destination map coordinates are currently unavailable for this order, while verified stage progress remains active.';
  } else if (!storeOrigin) {
    mapUnavailableReason =
      language === 'ar'
        ? 'موقع المتجر الجغرافي غير محدد حالياً لعرض مسار الخريطة.'
        : language === 'fr'
        ? "Les coordonnées de la boutique sont indisponibles pour afficher l'itinéraire."
        : 'Store origin coordinates are unavailable to render the map route.';
  } else if (!customerDestination?.coords) {
    mapUnavailableReason =
      language === 'ar'
        ? 'لم يتم تحديد إحداثيات العنوان المدخل على الخريطة بعد؛ تبقى حالة الطلب وتفاصيل الشحن متاحة أدناه.'
        : language === 'fr'
        ? "Les coordonnées exactes de cette adresse ne sont pas encore géolocalisées ; le suivi des étapes reste disponible."
        : 'Map coordinates are unavailable for this shipping address; verified order status and timeline remain up to date.';
  }

  const validCourier =
    stageNumber === 2 &&
    order.courierLocation &&
    isValidCoordinatePair(order.courierLocation)
      ? order.courierLocation
      : null;

  const liveCourierUnavailable = stageNumber === 2 && !validCourier;

  const timeline: TrackingTimelineRow[] = [
    {
      id: `${order.id}-stage-1`,
      stageKey: 'accepted',
      title:
        language === 'ar'
          ? `تم القبول من ${storeName}`
          : language === 'fr'
          ? `Acceptée par ${storeName}`
          : `Accepted by ${storeName}`,
      detail: stage1Active
        ? language === 'ar'
          ? 'تم اعتماد طلبكِ وبدء التجهيز بعناية داخل الأتيليه.'
          : language === 'fr'
          ? "Votre commande a été acceptée et préparée avec soin à l'atelier."
          : 'Your order has been accepted and prepared with atelier care.'
        : language === 'ar'
        ? 'الطلب مؤكد وبانتظار موافقة المتجر.'
        : language === 'fr'
        ? 'Commande confirmée, en attente de validation par la boutique.'
        : 'Order confirmed and awaiting store acceptance.',
      timestamp: order.storeAcceptedAt,
      completed: stage1Active,
      active: stageNumber === 1,
    },
    {
      id: `${order.id}-stage-2`,
      stageKey: 'in_transit',
      title:
        language === 'ar'
          ? 'بدء التوصيل'
          : language === 'fr'
          ? 'Livraison en cours'
          : 'Delivery Started',
      detail: stage2Active
        ? language === 'ar'
          ? 'طرد RILZ الخاص بكِ في طريقه إليكِ الآن.'
          : language === 'fr'
          ? 'Votre colis RILZ est actuellement en route vers votre adresse.'
          : 'Your RILZ package is on its way.'
        : language === 'ar'
        ? 'سيبدأ التوصيل فور تسليم الطرد للمندوب.'
        : language === 'fr'
        ? "L'acheminement débutera dès la remise au transporteur."
        : 'Dispatch will begin once the atelier hands over your parcel.',
      timestamp: order.dispatchedAt,
      completed: stage2Active,
      active: stageNumber === 2,
    },
    {
      id: `${order.id}-stage-3`,
      stageKey: 'delivered',
      title:
        language === 'ar'
          ? 'تم تسليم الطلب'
          : language === 'fr'
          ? 'Commande livrée'
          : 'Order Delivered',
      detail: stage3Active
        ? language === 'ar'
          ? 'وصل طلبكِ بأمان. نتمنى لكِ إطلالة متألقة من RILZ.'
          : language === 'fr'
          ? 'Votre commande est bien arrivée. Merci de faire confiance à RILZ.'
          : 'Your order has arrived safely. Enjoy your RILZ piece.'
        : estimatedDeliveryInfo.available && estimatedDeliveryInfo.formatted
        ? language === 'ar'
          ? `الوصول المتوقع: ${estimatedDeliveryInfo.formatted}`
          : language === 'fr'
          ? `Livraison estimée : ${estimatedDeliveryInfo.formatted}`
          : `Estimated arrival: ${estimatedDeliveryInfo.formatted}`
        : language === 'ar'
        ? 'سيتم تحديث هذا السجل فور تأكيد التسليم.'
        : language === 'fr'
        ? 'Mise à jour dès confirmation de la livraison.'
        : 'Updates automatically once delivery is confirmed.',
      timestamp: order.deliveredAt,
      completed: stage3Active,
      active: stageNumber === 3,
    },
  ];

  // Append any real custom tracking checkpoints recorded on the order
  if (Array.isArray(order.trackingEvents) && order.trackingEvents.length > 0) {
    for (const evt of order.trackingEvents) {
      timeline.push({
        id: evt.id,
        stageKey: evt.stage,
        title: evt.label[language],
        detail: evt.detail ? evt.detail[language] : '',
        timestamp: evt.timestamp,
        completed: true,
        active: false,
      });
    }
  }

  return {
    order,
    store,
    storeName,
    stageNumber,
    needleStartPercent,
    connectorFillRatio,
    badgeText,
    stage1Active,
    stage2Active,
    stage3Active,
    awaitingStoreAcceptance,
    isDelivered,
    canCompleteOrder,
    estimatedDeliveryInfo,
    shouldAnimateWheels,
    shouldAnimateMarkers,
    canViewDestination,
    destinationPrivacyNote,
    storeOrigin,
    customerDestination,
    mapRouteReady,
    mapUnavailableReason,
    courierLocation: validCourier,
    liveCourierUnavailable,
    timeline,
  };
}

export function projectMapPoints(params: {
  origin: GeoCoordinates;
  destination: GeoCoordinates;
  courier?: GeoCoordinates | null;
  width: number;
  height: number;
  pad?: number;
}): {
  originPoint: ProjectedMapPoint;
  destinationPoint: ProjectedMapPoint;
  courierPoint: ProjectedMapPoint | null;
} {
  const { origin, destination, courier, width, height, pad = 64 } = params;
  const allPoints: GeoCoordinates[] = [origin, destination, ...(courier ? [courier] : [])];
  const minLng = Math.min(...allPoints.map((p) => p.lng));
  const maxLng = Math.max(...allPoints.map((p) => p.lng));
  const minLat = Math.min(...allPoints.map((p) => p.lat));
  const maxLat = Math.max(...allPoints.map((p) => p.lat));

  const usableW = Math.max(40, width - pad * 2);
  const usableH = Math.max(40, height - pad * 2);
  const rawSpanLng = maxLng - minLng;
  const rawSpanLat = maxLat - minLat;

  // Preserve visual legibility when origin and destination are close (same district)
  const spanLng = Math.max(rawSpanLng, 0.008);
  const spanLat = Math.max(rawSpanLat, 0.006);
  const centerLng = (minLng + maxLng) / 2;
  const centerLat = (minLat + maxLat) / 2;

  const project = (pt: GeoCoordinates): ProjectedMapPoint => {
    const normX = (pt.lng - (centerLng - spanLng / 2)) / spanLng;
    const normY = 1 - (pt.lat - (centerLat - spanLat / 2)) / spanLat;
    const x = Math.round((pad + normX * usableW) * 10) / 10;
    const y = Math.round((pad + normY * usableH) * 10) / 10;
    return {
      x: Math.max(pad * 0.7, Math.min(width - pad * 0.7, x)),
      y: Math.max(pad * 0.7, Math.min(height - pad * 0.7, y)),
    };
  };

  return {
    originPoint: project(origin),
    destinationPoint: project(destination),
    courierPoint: courier ? project(courier) : null,
  };
}

export function computeFlyFromButtonTransform(
  buttonRect: RectGeometry,
  modalRect: RectGeometry
): FlyTransformDelta {
  const safeModalW = Math.max(1, modalRect.width);
  const safeModalH = Math.max(1, modalRect.height);
  const btnCenterX = buttonRect.left + buttonRect.width / 2;
  const btnCenterY = buttonRect.top + buttonRect.height / 2;
  const modalCenterX = modalRect.left + safeModalW / 2;
  const modalCenterY = modalRect.top + safeModalH / 2;

  return {
    dx: Math.round((btnCenterX - modalCenterX) * 10) / 10,
    dy: Math.round((btnCenterY - modalCenterY) * 10) / 10,
    scaleX: Math.max(0.06, Math.min(1, buttonRect.width / safeModalW)),
    scaleY: Math.max(0.06, Math.min(1, buttonRect.height / safeModalH)),
  };
}

export interface FloatingTrackButtonLayout {
  left: number;
  top: number | null;
  size: number;
}

export function computeFloatingTrackButtonPosition(params: {
  navRect: Pick<RectGeometry, 'left' | 'width' | 'height'> & { top?: number };
  viewportWidth: number;
  isRtl: boolean;
  gap?: number;
  edgeMargin?: number;
}): FloatingTrackButtonLayout {
  const { navRect, viewportWidth, isRtl, gap = 12, edgeMargin = 10 } = params;
  // Match the visual proportion of BottomNavBar's 44px circular navigation buttons (+2px outer border)
  const size = Math.max(44, Math.min(48, Math.round((navRect.height || 60) - 14)));
  const navRight = navRect.left + navRect.width;
  const rawLeft = isRtl ? navRect.left - gap - size : navRight + gap;
  const maxLeft = Math.max(edgeMargin, viewportWidth - size - edgeMargin);
  const clampedLeft = Math.round(Math.max(edgeMargin, Math.min(maxLeft, rawLeft)) * 10) / 10;
  const top =
    typeof navRect.top === 'number'
      ? Math.round((navRect.top + (navRect.height - size) / 2) * 10) / 10
      : null;

  return {
    left: clampedLeft,
    top,
    size,
  };
}

export type OwnerOrderAction =
  | { type: 'accept' }
  | {
      type: 'dispatch';
      trackingNumber?: string;
      estimatedDelivery?: string;
      estimatedDeliveryAt?: string;
      courierLocation?: CourierTelemetry;
    }
  | {
      type: 'update_eta';
      estimatedDeliveryAt?: string;
      estimatedDelivery?: string;
    }
  | {
      type: 'update_courier';
      courierLocation: CourierTelemetry;
    }
  | { type: 'deliver' };

export function applyOwnerOrderAction(
  order: Order,
  action: OwnerOrderAction,
  nowIso: string = new Date().toISOString()
): Order {
  const displayStamp = nowIso.slice(0, 16).replace('T', ' ');
  const existingEvents: OrderTrackingEvent[] = order.trackingEvents ? [...order.trackingEvents] : [];

  if (action.type === 'accept') {
    return {
      ...order,
      status: 'preparing',
      storeAcceptedAt: order.storeAcceptedAt ?? displayStamp,
    };
  }

  if (action.type === 'dispatch') {
    return {
      ...order,
      status: 'shipped',
      storeAcceptedAt: order.storeAcceptedAt ?? displayStamp,
      dispatchedAt: order.dispatchedAt ?? displayStamp,
      ...(action.trackingNumber ? { trackingNumber: action.trackingNumber } : {}),
      ...(action.estimatedDelivery ? { estimatedDelivery: action.estimatedDelivery } : {}),
      ...(action.estimatedDeliveryAt ? { estimatedDeliveryAt: action.estimatedDeliveryAt } : {}),
      ...(action.courierLocation ? { courierLocation: action.courierLocation } : {}),
    };
  }

  if (action.type === 'update_eta') {
    return {
      ...order,
      estimatedDeliveryAt: action.estimatedDeliveryAt,
      ...(action.estimatedDelivery !== undefined
        ? { estimatedDelivery: action.estimatedDelivery }
        : {}),
    };
  }

  if (action.type === 'update_courier') {
    if (order.status !== 'shipped') return order;
    return {
      ...order,
      courierLocation: action.courierLocation,
      trackingEvents: [
        ...existingEvents,
        {
          id: `evt-${Date.now()}-${existingEvents.length + 1}`,
          stage: 'in_transit',
          label: {
            en: 'Courier Checkpoint Verified',
            fr: 'Point de passage vérifié',
            ar: 'تم تحديث نقطة عبور المندوب',
          },
          detail: action.courierLocation.note,
          timestamp: action.courierLocation.updatedAt,
        },
      ],
    };
  }

  return {
    ...order,
    status: 'completed',
    storeAcceptedAt: order.storeAcceptedAt ?? displayStamp,
    dispatchedAt: order.dispatchedAt ?? displayStamp,
    deliveredAt: order.deliveredAt ?? displayStamp,
    courierLocation: undefined,
  };
}

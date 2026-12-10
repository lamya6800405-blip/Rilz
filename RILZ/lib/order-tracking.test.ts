import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_ORDERS, SEED_PRODUCTS, SEED_STORES } from './seed-data';
import { buildConfirmedOrder } from './order-confirmation';
import {
  applyOwnerOrderAction,
  canCustomerCompleteOrder,
  canCustomerConfirmArrival,
  canUserViewOrderPrivateLocation,
  completeCustomerOrder,
  computeEstimatedDeliveryCountdown,
  computeFloatingTrackButtonPosition,
  computeFlyFromButtonTransform,
  confirmCustomerOrderArrival,
  deriveOrderTrackingSnapshot,
  deriveStageNumber,
  ensureActiveOrderCountdownEtas,
  formatEstimatedDeliveryTime,
  getEligibleActiveOrders,
  isOrderActiveForTrackingButton,
  projectMapPoints,
  resolveStoreContactInfo,
  shouldShowTrackingCountdown,
} from './order-tracking';
import type { Order, Store, UserAccount } from './types';

const CUSTOMER_USER: UserAccount = {
  id: 'user-customer',
  name: 'Zakaria Baker',
  email: 'zakaria@example.com',
  role: 'customer',
  avatarInitials: 'ZB',
  googleConnected: true,
};

const OTHER_CUSTOMER: UserAccount = {
  id: 'user-customer-other',
  name: 'Nadia Karim',
  email: 'nadia@example.com',
  role: 'customer',
  avatarInitials: 'NK',
  googleConnected: true,
};

const GUEST_USER: UserAccount = {
  id: 'guest-host',
  name: 'Guest Host',
  email: '',
  role: 'guest',
  avatarInitials: 'G',
  googleConnected: false,
};

test('floating tracking button eligibility shows only active orders owned by the active user', () => {
  assert.equal(getEligibleActiveOrders(SEED_ORDERS, GUEST_USER).length, 0);
  const customerActive = getEligibleActiveOrders(SEED_ORDERS, CUSTOMER_USER);
  assert.equal(customerActive.length, 1);
  assert.equal(customerActive[0].id, 'ord-1042');

  const deliveredOrder: Order = { ...SEED_ORDERS[0], status: 'completed' };
  assert.equal(isOrderActiveForTrackingButton(deliveredOrder), false);
  assert.equal(getEligibleActiveOrders([deliveredOrder], CUSTOMER_USER).length, 0);
});

test('newly placed checkout order keeps stage at 0 (awaiting acceptance) until store accepts', () => {
  const newOrder = buildConfirmedOrder({
    cart: [
      {
        productId: 'prod-1',
        quantity: 1,
        selectedColor: 'Rose Pink',
        selectedSize: 'S',
      },
    ],
    products: SEED_PRODUCTS,
    address: '24 Avenue Montaigne, Paris',
    paymentMethod: 'card',
    total: 420,
    customerId: CUSTOMER_USER.id,
    now: 1730000000000,
    randomSuffix: 2025,
  });
  assert.ok(newOrder);
  assert.equal(newOrder.status, 'confirmed');
  assert.equal(newOrder.storeId, 'store-lumiere');
  assert.deepEqual(newOrder.destinationCoords, { lat: 48.8667, lng: 2.3075 });

  // Eligible immediately after purchase for floating tracking button
  assert.equal(isOrderActiveForTrackingButton(newOrder), true);

  // Stage 01 must NOT become active before the store actually accepts
  const beforeAccept = deriveOrderTrackingSnapshot({
    order: newOrder,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'en',
    isPanelOpen: true,
    reducedMotion: false,
  });
  assert.equal(beforeAccept.stageNumber, 0);
  assert.equal(beforeAccept.awaitingStoreAcceptance, true);
  assert.equal(beforeAccept.stage1Active, false);
  assert.equal(beforeAccept.badgeText, '•');
  assert.equal(beforeAccept.timeline[0].timestamp, undefined);

  // After store owner accepts -> Stage 01 active
  const accepted = applyOwnerOrderAction(newOrder, { type: 'accept' }, '2026-12-05T10:20:00Z');
  assert.equal(deriveStageNumber(accepted), 1);
  const afterAccept = deriveOrderTrackingSnapshot({
    order: accepted,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'en',
    isPanelOpen: true,
    reducedMotion: false,
  });
  assert.equal(afterAccept.stage1Active, true);
  assert.equal(afterAccept.stage2Active, false);
  assert.equal(afterAccept.badgeText, '1');
  assert.equal(afterAccept.needleStartPercent, 16.6667);
  assert.equal(afterAccept.timeline[0].timestamp, '2026-12-05 10:20');
  assert.equal(afterAccept.shouldAnimateWheels, false);
});

test('Stage 02 wheel animation runs ONLY when shipped, modal is open, visible, and reducedMotion is false', () => {
  const shipped = SEED_ORDERS[0];

  const openAnimated = deriveOrderTrackingSnapshot({
    order: shipped,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'en',
    isPanelOpen: true,
    reducedMotion: false,
    isPageVisible: true,
  });
  assert.equal(openAnimated.stageNumber, 2);
  assert.equal(openAnimated.badgeText, '2');
  assert.equal(openAnimated.needleStartPercent, 50);
  assert.equal(openAnimated.shouldAnimateWheels, true);
  assert.equal(openAnimated.shouldAnimateMarkers, true);
  // Seed order has no fabricated courier GPS by default -> honest notice
  assert.equal(openAnimated.courierLocation, null);
  assert.equal(openAnimated.liveCourierUnavailable, true);

  const closedModal = deriveOrderTrackingSnapshot({
    order: shipped,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'en',
    isPanelOpen: false,
    reducedMotion: false,
  });
  assert.equal(closedModal.shouldAnimateWheels, false);
  assert.equal(closedModal.shouldAnimateMarkers, false);

  const reduced = deriveOrderTrackingSnapshot({
    order: shipped,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'en',
    isPanelOpen: true,
    reducedMotion: true,
  });
  assert.equal(reduced.shouldAnimateWheels, false);
  assert.equal(reduced.shouldAnimateMarkers, false);

  const hiddenTab = deriveOrderTrackingSnapshot({
    order: shipped,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'en',
    isPanelOpen: true,
    reducedMotion: false,
    isPageVisible: false,
  });
  assert.equal(hiddenTab.shouldAnimateWheels, false);
});

test('completed delivery moves needle to Stage 03, stops wheels, and removes active floating button eligibility', () => {
  const delivered = applyOwnerOrderAction(
    SEED_ORDERS[0],
    { type: 'deliver' },
    '2026-11-22T17:45:00Z'
  );
  assert.equal(isOrderActiveForTrackingButton(delivered), false);

  const snap = deriveOrderTrackingSnapshot({
    order: delivered,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'ar',
    isPanelOpen: true,
    reducedMotion: false,
  });
  assert.equal(snap.stageNumber, 3);
  assert.equal(snap.stage3Active, true);
  assert.equal(snap.isDelivered, true);
  assert.equal(snap.badgeText, '3');
  assert.equal(snap.needleStartPercent, 83.3333);
  assert.equal(snap.connectorFillRatio, 1);
  assert.equal(snap.shouldAnimateWheels, false);
  assert.equal(snap.timeline[2].timestamp, '2026-11-22 17:45');
});

test('privacy gate withholds private address and map coordinates from guests or unrelated users', () => {
  const order = SEED_ORDERS[0];
  assert.equal(canUserViewOrderPrivateLocation(order, GUEST_USER, SEED_STORES[0]), false);
  assert.equal(canUserViewOrderPrivateLocation(order, OTHER_CUSTOMER, SEED_STORES[0]), false);
  assert.equal(canUserViewOrderPrivateLocation(order, CUSTOMER_USER, SEED_STORES[0]), true);

  const guestView = deriveOrderTrackingSnapshot({
    order,
    stores: SEED_STORES,
    user: GUEST_USER,
    language: 'en',
    isPanelOpen: true,
    reducedMotion: false,
  });
  assert.equal(guestView.canViewDestination, false);
  assert.equal(guestView.customerDestination, null);
  assert.equal(guestView.mapRouteReady, false);
  assert.ok(guestView.mapUnavailableReason);
});

test('real courier telemetry updates show trolley marker and fallback triggers gracefully when coordinates are absent', () => {
  const withTelemetry = applyOwnerOrderAction(SEED_ORDERS[0], {
    type: 'update_courier',
    courierLocation: {
      lat: 48.8682,
      lng: 2.314,
      updatedAt: '2026-11-21 15:10',
      note: {
        en: 'Approaching Rond-Point des Champs-Élysées',
        fr: 'À proximité du Rond-Point des Champs-Élysées',
        ar: 'يقترب المندوب من جادة الشانزليزيه',
      },
    },
  });

  const snapWithTelemetry = deriveOrderTrackingSnapshot({
    order: withTelemetry,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'en',
    isPanelOpen: true,
    reducedMotion: false,
  });
  assert.equal(snapWithTelemetry.liveCourierUnavailable, false);
  assert.ok(snapWithTelemetry.courierLocation);
  assert.equal(snapWithTelemetry.mapRouteReady, true);

  const projected = projectMapPoints({
    origin: snapWithTelemetry.storeOrigin!.coords,
    destination: snapWithTelemetry.customerDestination!.coords!,
    courier: snapWithTelemetry.courierLocation,
    width: 600,
    height: 300,
  });
  assert.ok(projected.courierPoint);
  assert.ok(projected.originPoint.x >= 40 && projected.originPoint.x <= 560);
  assert.ok(projected.destinationPoint.y >= 40 && projected.destinationPoint.y <= 260);

  // Unknown custom address without coordinates -> honest fallback
  const unknownAddressOrder: Order = {
    ...SEED_ORDERS[0],
    destinationCoords: undefined,
    shippingAddress: 'Private Villa 9',
  };
  const fallbackSnap = deriveOrderTrackingSnapshot({
    order: unknownAddressOrder,
    stores: SEED_STORES,
    user: CUSTOMER_USER,
    language: 'fr',
    isPanelOpen: true,
    reducedMotion: false,
  });
  assert.equal(fallbackSnap.mapRouteReady, false);
  assert.ok(fallbackSnap.mapUnavailableReason);
});

test('computeFlyFromButtonTransform calculates exact button-to-modal FLIP transform deltas', () => {
  const delta = computeFlyFromButtonTransform(
    { left: 1280, top: 780, width: 58, height: 58 },
    { left: 280, top: 100, width: 800, height: 640 }
  );
  assert.equal(delta.dx, 629);
  assert.equal(delta.dy, 389);
  assert.ok(delta.scaleX > 0.06 && delta.scaleX < 0.1);
});

test('computeFloatingTrackButtonPosition matches bottom-nav circular proportions and vertical centering in LTR & RTL across breakpoints', () => {
  // Desktop 1366px LTR: nav centered [560..806], height 62 -> size 48, gap 12 -> left 818, top 827
  const desktopLtr = computeFloatingTrackButtonPosition({
    navRect: { left: 560, top: 820, width: 246, height: 62 },
    viewportWidth: 1366,
    isRtl: false,
    gap: 12,
  });
  assert.equal(desktopLtr.left, 818);
  assert.equal(desktopLtr.size, 48);
  assert.equal(desktopLtr.top, 827);
  assert.ok(desktopLtr.left > 560 + 246);

  // Tablet 768px RTL: nav centered [261..507], height 62 -> size 48, gap 12 -> left 201
  const tabletRtl = computeFloatingTrackButtonPosition({
    navRect: { left: 261, top: 920, width: 246, height: 62 },
    viewportWidth: 768,
    isRtl: true,
    gap: 12,
  });
  assert.equal(tabletRtl.left, 201);
  assert.equal(tabletRtl.size, 48);
  assert.equal(tabletRtl.top, 927);
  assert.ok(tabletRtl.left + tabletRtl.size < 261);

  // Mobile 390px LTR: shifted nav [46..276], height 58 -> size 44, gap 10 -> left 286, fits inside 390 - 10
  const mobileLtr = computeFloatingTrackButtonPosition({
    navRect: { left: 46, top: 774, width: 230, height: 58 },
    viewportWidth: 390,
    isRtl: false,
    gap: 10,
  });
  assert.equal(mobileLtr.left, 286);
  assert.equal(mobileLtr.size, 44);
  assert.equal(mobileLtr.top, 781);
  assert.ok(mobileLtr.left + mobileLtr.size <= 380);
});

test('Complete Order button is permitted in Stage 0/1 and strictly disappears at Stage 2 (shipped) and Stage 3 (completed)', () => {
  const confirmed: Order = { ...SEED_ORDERS[0], status: 'confirmed' };
  const preparing: Order = { ...SEED_ORDERS[0], status: 'preparing' };
  const shipped: Order = { ...SEED_ORDERS[0], status: 'shipped' };
  const completed: Order = { ...SEED_ORDERS[0], status: 'completed' };

  assert.equal(canCustomerCompleteOrder(confirmed), true);
  assert.equal(canCustomerCompleteOrder(preparing), true);
  assert.equal(canCustomerCompleteOrder(shipped), false);
  assert.equal(canCustomerCompleteOrder(completed), false);

  const completedFromPreparing = completeCustomerOrder(preparing, '2026-12-05T14:00:00Z');
  assert.equal(completedFromPreparing.status, 'completed');
  assert.equal(completedFromPreparing.deliveredAt, '2026-12-05 14:00');
  assert.equal(isOrderActiveForTrackingButton(completedFromPreparing), false);
  assert.equal(canCustomerCompleteOrder(completedFromPreparing), false);

  // Guard: calling completeCustomerOrder on shipped order leaves status unchanged
  const blockedShipped = completeCustomerOrder(shipped, '2026-12-05T14:00:00Z');
  assert.equal(blockedShipped.status, 'shipped');
});

test('formatEstimatedDeliveryTime formats valid timestamps in locale/timezone and provides honest fallback when absent', () => {
  const missingEn = formatEstimatedDeliveryTime({}, 'en');
  assert.equal(missingEn.available, false);
  assert.equal(missingEn.formatted, null);
  assert.equal(missingEn.fallbackMessage, 'Estimated delivery time will be available soon.');

  const missingFr = formatEstimatedDeliveryTime({ estimatedDelivery: '' }, 'fr');
  assert.equal(missingFr.available, false);
  assert.match(missingFr.fallbackMessage, /prochainement/i);

  const missingAr = formatEstimatedDeliveryTime({}, 'ar');
  assert.equal(missingAr.available, false);
  assert.match(missingAr.fallbackMessage, /قريباً/);

  const dateOnly = formatEstimatedDeliveryTime({ estimatedDelivery: '2026-11-24' }, 'en');
  assert.equal(dateOnly.available, true);
  assert.ok(dateOnly.formatted?.includes('2026'));

  const isoTimestamp = formatEstimatedDeliveryTime(
    { estimatedDeliveryAt: '2026-11-24T16:30:00Z' },
    'en',
    'UTC'
  );
  assert.equal(isoTimestamp.available, true);
  assert.equal(isoTimestamp.hasExactTimestamp, true);
  assert.ok(isoTimestamp.targetTimestampMs !== null);
  assert.ok(isoTimestamp.formatted && isoTimestamp.formatted.length > 8);
});

test('computeEstimatedDeliveryCountdown formats HH:MM:SS / MM:SS, persists across reopens, and avoids fake expiry for date-only ETAs', () => {
  const etaIso = '2026-12-06T12:00:00Z';
  const etaMs = Date.parse(etaIso);

  const enCountdown = computeEstimatedDeliveryCountdown(
    { estimatedDeliveryAt: etaIso },
    'en',
    etaMs - 90_000,
    'UTC'
  );
  assert.equal(enCountdown.state, 'counting_down');
  assert.equal(enCountdown.countdownText, '01:30');
  assert.equal(enCountdown.etaKey, etaIso);

  // Simulating reopen/refresh 12s later decrements cleanly without resetting
  const afterReopen = computeEstimatedDeliveryCountdown(
    { estimatedDeliveryAt: etaIso },
    'en',
    etaMs - 78_000,
    'UTC'
  );
  assert.equal(afterReopen.countdownText, '01:18');

  const frCountdown = computeEstimatedDeliveryCountdown(
    { estimatedDeliveryAt: etaIso },
    'fr',
    etaMs - 2 * 3600_000 - 15 * 60_000,
    'UTC'
  );
  assert.equal(frCountdown.state, 'counting_down');
  assert.equal(frCountdown.countdownText, '02:15:00');

  const arCountdown = computeEstimatedDeliveryCountdown(
    { estimatedDeliveryAt: etaIso },
    'ar',
    etaMs - 30_000,
    'UTC'
  );
  assert.equal(arCountdown.state, 'counting_down');
  assert.equal(arCountdown.countdownText, '00:30');

  const expired = computeEstimatedDeliveryCountdown(
    { estimatedDeliveryAt: etaIso },
    'en',
    etaMs,
    'UTC'
  );
  assert.equal(expired.state, 'expired');
  assert.equal(expired.remainingMs, 0);
  assert.equal(expired.countdownText, '00:00');

  const dateOnly = computeEstimatedDeliveryCountdown(
    { estimatedDelivery: '2026-11-24' },
    'en',
    Date.parse('2026-12-06T00:00:00Z'),
    'UTC'
  );
  assert.equal(dateOnly.state, 'date_only');
  assert.equal(dateOnly.countdownText, null);
  assert.equal(dateOnly.targetTimestampMs, null);

  const unavailable = computeEstimatedDeliveryCountdown({}, 'en');
  assert.equal(unavailable.state, 'unavailable');
  assert.match(unavailable.fallbackMessage, /available soon/i);
});

test('canCustomerConfirmArrival & confirmCustomerOrderArrival allow post-ETA confirmation even when shipped and block delivered or cancelled orders', () => {
  const etaIso = '2026-12-06T12:00:00Z';
  const etaMs = Date.parse(etaIso);
  const shippedWithEta: Order = {
    ...SEED_ORDERS[0],
    status: 'shipped',
    estimatedDeliveryAt: etaIso,
  };

  assert.equal(shouldShowTrackingCountdown(shippedWithEta), true);
  assert.equal(shouldShowTrackingCountdown({ status: 'completed' }), false);
  assert.equal(shouldShowTrackingCountdown({ status: 'cancelled' as Order['status'] }), false);

  // Pre-expiry: cannot confirm arrival yet, and status never auto-changes
  assert.equal(canCustomerConfirmArrival(shippedWithEta, etaMs - 10_000), false);
  const blockedEarly = confirmCustomerOrderArrival(
    shippedWithEta,
    '2026-12-06T11:59:50Z',
    etaMs - 10_000
  );
  assert.equal(blockedEarly.status, 'shipped');

  // Date-only orders without exact timestamp never trigger arrival confirmation
  assert.equal(canCustomerConfirmArrival(SEED_ORDERS[0], etaMs + 1_000_000), false);

  // At/after expiry: canCustomerConfirmArrival becomes true even though status is 'shipped'
  assert.equal(canCustomerConfirmArrival(shippedWithEta, etaMs), true);
  assert.equal(canCustomerCompleteOrder(shippedWithEta), false);

  const confirmedArrival = confirmCustomerOrderArrival(
    shippedWithEta,
    '2026-12-06T12:01:00Z',
    etaMs + 60_000
  );
  assert.equal(confirmedArrival.status, 'completed');
  assert.equal(confirmedArrival.deliveredAt, '2026-12-06 12:01');
  assert.equal(confirmedArrival.trackingAcknowledgedDelivered, true);
  assert.equal(isOrderActiveForTrackingButton(confirmedArrival), false);
  assert.equal(shouldShowTrackingCountdown(confirmedArrival), false);
  assert.equal(canCustomerConfirmArrival(confirmedArrival, etaMs + 120_000), false);
  assert.ok(
    confirmedArrival.trackingEvents?.some((evt) => evt.label.en === 'Delivery Confirmed by Customer')
  );
});

test('resolveStoreContactInfo surfaces real store phone/telHref and storeId when available and avoids fabricating phone numbers', () => {
  const lumiereContact = resolveStoreContactInfo(SEED_ORDERS[0], SEED_STORES, 'en');
  assert.equal(lumiereContact.storeName, 'Maison Lumière');
  assert.equal(lumiereContact.storeId, 'store-lumiere');
  assert.equal(lumiereContact.phone, '+33 1 42 68 55 10');
  assert.equal(lumiereContact.telHref, 'tel:+33142685510');
  assert.equal(lumiereContact.email, 'camille@maisonlumiere.rilz');

  const storeWithoutPhone: Store = {
    ...SEED_STORES[0],
    id: 'store-no-phone',
    phone: undefined,
    ownerEmail: 'contact@nophone.rilz',
  };
  const customOrder: Order = { ...SEED_ORDERS[0], storeId: 'store-no-phone' };
  const honestFallback = resolveStoreContactInfo(customOrder, [storeWithoutPhone], 'fr');
  assert.equal(honestFallback.storeId, 'store-no-phone');
  assert.equal(honestFallback.phone, null);
  assert.equal(honestFallback.telHref, null);
  assert.equal(honestFallback.email, 'contact@nophone.rilz');
});

test('applyOwnerOrderAction persists real estimatedDeliveryAt via update_eta and dispatch', () => {
  const etaIso = '2026-12-07T15:30:00.000Z';
  const confirmed: Order = { ...SEED_ORDERS[0], status: 'confirmed', estimatedDeliveryAt: undefined };
  const updatedEta = applyOwnerOrderAction(confirmed, {
    type: 'update_eta',
    estimatedDeliveryAt: etaIso,
  });
  assert.equal(updatedEta.estimatedDeliveryAt, etaIso);

  const dispatchedWithEta = applyOwnerOrderAction(
    { ...SEED_ORDERS[0], status: 'preparing', estimatedDeliveryAt: undefined },
    { type: 'dispatch', trackingNumber: 'RLZ-9999', estimatedDeliveryAt: etaIso },
    '2026-12-06T10:00:00Z'
  );
  assert.equal(dispatchedWithEta.status, 'shipped');
  assert.equal(dispatchedWithEta.trackingNumber, 'RLZ-9999');
  assert.equal(dispatchedWithEta.estimatedDeliveryAt, etaIso);
});

test('ensureActiveOrderCountdownEtas backfills live ISO ETAs only for active orders without exact timestamps', () => {
  const nowMs = Date.parse('2026-12-08T10:00:00.000Z');
  const existingEta = '2026-12-08T10:05:00.000Z';

  const shippedMissingEta: Order = { ...SEED_ORDERS[0], status: 'shipped', estimatedDeliveryAt: undefined };
  const confirmedExpressMissingEta: Order = {
    ...SEED_ORDERS[0],
    id: 'ord-exp',
    status: 'confirmed',
    deliveryMethod: 'express',
    estimatedDeliveryAt: undefined,
  };
  const activeWithExistingEta: Order = {
    ...SEED_ORDERS[0],
    id: 'ord-keep',
    status: 'preparing',
    estimatedDeliveryAt: existingEta,
  };
  const completedOrder: Order = {
    ...SEED_ORDERS[0],
    id: 'ord-done',
    status: 'completed',
    estimatedDeliveryAt: undefined,
  };

  const normalized = ensureActiveOrderCountdownEtas(
    [shippedMissingEta, confirmedExpressMissingEta, activeWithExistingEta, completedOrder],
    nowMs
  );

  // Shipped without ETA gets 12 minutes
  assert.equal(normalized[0].estimatedDeliveryAt, new Date(nowMs + 12 * 60_000).toISOString());
  assert.equal(shouldShowTrackingCountdown(normalized[0]), true);

  // Express confirmed without ETA gets 15 minutes
  assert.equal(normalized[1].estimatedDeliveryAt, new Date(nowMs + 15 * 60_000).toISOString());
  assert.equal(shouldShowTrackingCountdown(normalized[1]), true);

  // Existing valid ETA is preserved untouched
  assert.equal(normalized[2].estimatedDeliveryAt, existingEta);

  // Completed orders are not backfilled
  assert.equal(normalized[3].estimatedDeliveryAt, undefined);
});

test('buildConfirmedOrder assigns live countdown estimatedDeliveryAt by delivery method', () => {
  const nowMs = Date.parse('2026-12-08T12:00:00.000Z');
  const sampleProduct = SEED_PRODUCTS[0];

  const standardOrder = buildConfirmedOrder({
    cart: [
      {
        productId: sampleProduct.id,
        quantity: 1,
        selectedColor: sampleProduct.colors[0] || 'Obsidian',
        selectedSize: sampleProduct.sizes[0] || 'M',
      },
    ],
    products: SEED_PRODUCTS,
    address: '24 Avenue Montaigne, Paris',
    paymentMethod: 'card',
    deliveryMethod: 'standard',
    total: sampleProduct.price,
    now: nowMs,
    randomSuffix: 2048,
  });

  assert.ok(standardOrder);
  assert.equal(
    standardOrder.estimatedDeliveryAt,
    new Date(nowMs + 25 * 60_000).toISOString()
  );
  assert.equal(shouldShowTrackingCountdown(standardOrder), true);

  const expressOrder = buildConfirmedOrder({
    cart: [
      {
        productId: sampleProduct.id,
        quantity: 1,
        selectedColor: sampleProduct.colors[0] || 'Obsidian',
        selectedSize: sampleProduct.sizes[0] || 'M',
      },
    ],
    products: SEED_PRODUCTS,
    address: '24 Avenue Montaigne, Paris',
    paymentMethod: 'card',
    deliveryMethod: 'express',
    total: sampleProduct.price + 20,
    now: nowMs,
    randomSuffix: 3099,
  });

  assert.ok(expressOrder);
  assert.equal(
    expressOrder.estimatedDeliveryAt,
    new Date(nowMs + 15 * 60_000).toISOString()
  );
  const countdown = computeEstimatedDeliveryCountdown(expressOrder, 'en', nowMs + 5_000);
  assert.equal(countdown.state, 'counting_down');
  assert.equal(countdown.countdownText, '14:55');
});

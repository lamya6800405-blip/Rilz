import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_ORDERS, SEED_PRODUCTS, SEED_STORES } from './seed-data';
import { buildConfirmedOrder } from './order-confirmation';
import {
  applyOwnerOrderAction,
  canCustomerCompleteOrder,
  canUserViewOrderPrivateLocation,
  completeCustomerOrder,
  computeFloatingTrackButtonPosition,
  computeFlyFromButtonTransform,
  deriveOrderTrackingSnapshot,
  deriveStageNumber,
  formatEstimatedDeliveryTime,
  getEligibleActiveOrders,
  isOrderActiveForTrackingButton,
  projectMapPoints,
} from './order-tracking';
import type { Order, UserAccount } from './types';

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

test('computeFloatingTrackButtonPosition keeps button directly beside bottom nav in LTR & RTL across breakpoints', () => {
  // Desktop 1366px LTR: nav centered [560..806], gap 12px -> left 818px
  const desktopLtr = computeFloatingTrackButtonPosition({
    navRect: { left: 560, width: 246, height: 62 },
    viewportWidth: 1366,
    isRtl: false,
    gap: 12,
  });
  assert.equal(desktopLtr.left, 818);
  assert.equal(desktopLtr.size, 62);
  assert.ok(desktopLtr.left > 560 + 246);

  // Tablet 768px RTL: nav centered [261..507], gap 12px -> left 187px
  const tabletRtl = computeFloatingTrackButtonPosition({
    navRect: { left: 261, width: 246, height: 62 },
    viewportWidth: 768,
    isRtl: true,
    gap: 12,
  });
  assert.equal(tabletRtl.left, 187);
  assert.ok(tabletRtl.left + tabletRtl.size < 261);

  // Mobile 390px LTR: shifted nav [46..276], gap 10px -> left 286px, fits inside 390 - 10
  const mobileLtr = computeFloatingTrackButtonPosition({
    navRect: { left: 46, width: 230, height: 58 },
    viewportWidth: 390,
    isRtl: false,
    gap: 10,
  });
  assert.equal(mobileLtr.left, 286);
  assert.equal(mobileLtr.size, 58);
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
  assert.equal(missingEn.fallbackMessage, 'Your estimated delivery time will be available soon.');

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
  assert.ok(isoTimestamp.formatted && isoTimestamp.formatted.length > 8);
});

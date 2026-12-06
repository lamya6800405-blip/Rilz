import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS } from './seed-data';
import {
  buildConfirmedOrder,
  buildStylingSessionSeed,
  canSubmitCheckoutOrder,
  formatCarouselCounter,
  getOrderConfirmationCopy,
  getOrderStatusStepIndex,
  recommendStylingPiecesForOrderItem,
  resolveCarouselState,
  resolveOrderPaymentStatus,
} from './order-confirmation';
import type { CartItem } from './types';

describe('Order Confirmation & Trust Logic', () => {
  it('distinguishes card paid status from Cash on Delivery pending payment status', () => {
    const cardCart: CartItem[] = [
      {
        productId: 'prod-1',
        quantity: 1,
        selectedColor: 'Rose Pink',
        selectedSize: 'S',
      },
    ];
    const cardOrder = buildConfirmedOrder({
      cart: cardCart,
      products: SEED_PRODUCTS,
      address: '24 Avenue Montaigne, Paris',
      paymentMethod: 'card',
      total: 420,
      now: 1700000000000,
      randomSuffix: 2048,
    });
    assert.ok(cardOrder);
    assert.equal(cardOrder.status, 'confirmed');
    assert.equal(cardOrder.paymentStatus, 'paid');
    assert.equal(resolveOrderPaymentStatus(cardOrder), 'paid');

    const codOrder = buildConfirmedOrder({
      cart: cardCart,
      products: SEED_PRODUCTS,
      address: 'Riyadh Al Olaya',
      paymentMethod: 'cod',
      total: 420,
      now: 1700000000001,
      randomSuffix: 2049,
    });
    assert.ok(codOrder);
    assert.equal(codOrder.status, 'confirmed');
    assert.equal(codOrder.paymentStatus, 'pending');
    assert.equal(resolveOrderPaymentStatus(codOrder), 'pending');
  });

  it('generates accurate AR/EN/FR confirmation copy respecting payment & status accuracy', () => {
    const confirmedCod = {
      orderNumber: 'RLZ-4510',
      status: 'confirmed' as const,
      paymentStatus: 'pending' as const,
      paymentMethod: 'cod' as const,
    };

    const arCod = getOrderConfirmationCopy(confirmedCod, 'ar');
    assert.equal(arCod.title, 'شكراً لاختياركِ RILZ');
    assert.match(arCod.message, /RLZ-4510/);
    assert.equal(arCod.isPaymentConfirmed, false);
    assert.match(arCod.paymentStatusLabel, /عند الاستلام/);

    const enCard = getOrderConfirmationCopy(
      {
        orderNumber: 'RLZ-4511',
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentMethod: 'card',
      },
      'en'
    );
    assert.equal(enCard.title, 'Thank You for Choosing RILZ');
    assert.match(enCard.message, /#RLZ-4511/);
    assert.equal(enCard.isPaymentConfirmed, true);
    // Must not falsely claim already shipped when status is confirmed
    assert.doesNotMatch(enCard.message, /dispatched|shipped/i);

    const frCard = getOrderConfirmationCopy(
      {
        orderNumber: 'RLZ-4512',
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentMethod: 'card',
      },
      'fr'
    );
    assert.equal(frCard.title, "Merci d'avoir choisi RILZ");
    assert.match(frCard.message, /RLZ-4512/);
  });

  it('guards against duplicate submission or empty cart order creation', () => {
    assert.equal(canSubmitCheckoutOrder({ isSubmitting: true, cartLength: 2 }), false);
    assert.equal(canSubmitCheckoutOrder({ isSubmitting: false, cartLength: 0 }), false);
    assert.equal(canSubmitCheckoutOrder({ isSubmitting: false, cartLength: 1 }), true);
    assert.equal(
      buildConfirmedOrder({
        cart: [],
        products: SEED_PRODUCTS,
        address: 'Paris',
        paymentMethod: 'card',
        total: 0,
      }),
      null
    );
  });

  it('maps order status steps strictly without advancing ahead of backend state', () => {
    assert.equal(getOrderStatusStepIndex('confirmed'), 0);
    assert.equal(getOrderStatusStepIndex('preparing'), 1);
    assert.equal(getOrderStatusStepIndex('shipped'), 2);
    assert.equal(getOrderStatusStepIndex('completed'), 3);
  });

  it('preserves customImageUrl and multi-quantity line items', () => {
    const order = buildConfirmedOrder({
      cart: [
        {
          productId: 'prod-4',
          quantity: 3,
          selectedColor: 'Cerulean',
          selectedSize: 'S',
          price: 175,
          image: 'data:image/png;base64,CUSTOM',
        },
      ],
      products: SEED_PRODUCTS,
      address: 'Dubai Marina',
      paymentMethod: 'card',
      total: 525,
      now: 1700000000002,
      randomSuffix: 3321,
    });
    assert.ok(order);
    assert.equal(order.items.length, 1);
    assert.equal(order.items[0].quantity, 3);
    assert.equal(order.items[0].customImageUrl, 'data:image/png;base64,CUSTOM');
  });
});

describe('Multi-Product Carousel Navigation & Counter', () => {
  it('disables carousel for single-product orders (even with quantity > 1)', () => {
    const single = resolveCarouselState(1, 0, 'next');
    assert.equal(single.isCarouselEnabled, false);
    assert.equal(single.activeIndex, 0);
  });

  it('handles circular next/prev wrapping and localized counters for multiple items', () => {
    const nextFromLast = resolveCarouselState(3, 2, 'next');
    assert.equal(nextFromLast.isCarouselEnabled, true);
    assert.equal(nextFromLast.activeIndex, 0);
    assert.equal(nextFromLast.direction, 1);

    const prevFromFirst = resolveCarouselState(3, 0, 'prev');
    assert.equal(prevFromFirst.activeIndex, 2);
    assert.equal(prevFromFirst.direction, -1);

    assert.equal(formatCarouselCounter(0, 3, 'en'), '01 / 03');
    assert.equal(formatCarouselCounter(1, 3, 'fr'), '02 / 03');
    assert.equal(formatCarouselCounter(2, 3, 'ar'), '03 من 03');
  });
});

describe('Post-Purchase Styling Recommendations', () => {
  it('recommends 2–3 in-stock complementary pieces and excludes out-of-stock or self items', () => {
    const order = buildConfirmedOrder({
      cart: [
        {
          productId: 'prod-1',
          quantity: 1,
          selectedColor: 'Rose Pink',
          selectedSize: 'S',
        },
      ],
      products: SEED_PRODUCTS,
      address: 'Paris',
      paymentMethod: 'card',
      total: 420,
      now: 1700000000005,
      randomSuffix: 7781,
    });
    assert.ok(order);

    const recs = recommendStylingPiecesForOrderItem({
      purchasedItem: order.items[0],
      catalogProducts: SEED_PRODUCTS,
      limit: 3,
    });

    assert.equal(recs.length, 3);
    // Must not recommend the purchased gown itself
    assert.ok(recs.every((r) => r.product.id !== 'prod-1'));
    // Must never recommend out-of-stock prod-12 (stock: 0 across all variants)
    assert.ok(recs.every((r) => r.product.id !== 'prod-12'));
    // Must favor complementary accessories (necklace / crown / watch / earrings) for an evening gown
    assert.ok(recs.some((r) => r.product.department === 'accessories'));

    const seed = buildStylingSessionSeed({
      orderId: order.id,
      purchasedItem: order.items[0],
      catalogProducts: SEED_PRODUCTS,
      language: 'en',
      assistantName: 'Lina',
    });
    assert.equal(seed.recommendations.length, 3);
    assert.match(seed.introMessage, /Rose Pink/);
  });
});

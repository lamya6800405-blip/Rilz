'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { AtelierProximityText } from './AtelierProximityText';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Package,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import type { Language, Order, OrderItem } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { STORE_EDITORIAL_IMAGES } from '@/lib/media';
import {
  formatCarouselCounter,
  getOrderConfirmationCopy,
  resolveCarouselState,
  resolveOrderInvoiceBreakdown,
} from '@/lib/order-confirmation';
import { formatEstimatedDeliveryTime } from '@/lib/order-tracking';

interface OrderConfirmationModalProps {
  order: Order | null;
  language: Language;
  t: Translations;
  reducedMotion: boolean;
  onTrackOrder: (orderId: string) => void;
  onStylePiece: (order: Order, item: OrderItem) => void;
  onReturnToAtelier: () => void;
  onDismiss: () => void;
}

export function OrderConfirmationModal({
  order,
  language,
  t,
  reducedMotion,
  onTrackOrder,
  onStylePiece,
  onReturnToAtelier,
  onDismiss,
}: OrderConfirmationModalProps) {
  return (
    <AnimatePresence>
      {order && order.items.length > 0 && (
        <OrderConfirmationDialog
          key={order.id}
          order={order}
          language={language}
          t={t}
          reducedMotion={reducedMotion}
          onTrackOrder={onTrackOrder}
          onStylePiece={onStylePiece}
          onReturnToAtelier={onReturnToAtelier}
          onDismiss={onDismiss}
        />
      )}
    </AnimatePresence>
  );
}

interface OrderConfirmationDialogProps extends Omit<OrderConfirmationModalProps, 'order'> {
  order: Order;
}

function OrderConfirmationDialog({
  order,
  language,
  t,
  reducedMotion,
  onTrackOrder,
  onStylePiece,
  onReturnToAtelier,
  onDismiss,
}: OrderConfirmationDialogProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const navLockUntilRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const items = order.items;
  const itemCount = items.length;
  const isCarouselEnabled = itemCount > 1;
  const safeIndex = Math.max(0, Math.min(Math.max(0, itemCount - 1), activeIndex));
  const activeItem = items[safeIndex];

  const stepCarousel = useCallback(
    (action: 'next' | 'prev') => {
      if (!isCarouselEnabled) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now < navLockUntilRef.current) return;
      navLockUntilRef.current = now + 180;

      setActiveIndex((prev) => {
        const next = resolveCarouselState(itemCount, prev, action);
        setSlideDirection(next.direction);
        return next.activeIndex;
      });
    },
    [isCarouselEnabled, itemCount]
  );

  // Keyboard support: Escape closes, Left/Right steps carousel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
        return;
      }
      if (!isCarouselEnabled) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepCarousel(language === 'ar' ? 'prev' : 'next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepCarousel(language === 'ar' ? 'next' : 'prev');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCarouselEnabled, language, stepCarousel, onDismiss]);

  if (!activeItem) return null;

  const copy = getOrderConfirmationCopy(order, language);
  const invoice = resolveOrderInvoiceBreakdown(order);
  const estDelivery = formatEstimatedDeliveryTime(order, language);
  const confT = t.purchases.confirmation;
  const itemKey = `${order.id}-${safeIndex}-${activeItem.productId}`;
  const isImageBroken = Boolean(brokenImages[itemKey]);
  const lineSubtotal = activeItem.price * activeItem.quantity;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isCarouselEnabled || e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isCarouselEnabled || touchStartXRef.current === null || touchStartYRef.current === null) {
      return;
    }
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy) * 1.15) {
      return;
    }
    if (dx < 0) {
      stepCarousel(language === 'ar' ? 'prev' : 'next');
    } else {
      stepCarousel(language === 'ar' ? 'next' : 'prev');
    }
  };

  const cardMotionProps = reducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0, transition: { duration: 0.1 } },
        transition: { duration: 0.12 },
      }
    : {
        initial: { opacity: 0, y: 18, scale: 0.98 },
        animate: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.54, ease: [0.22, 1, 0.36, 1] as const },
        },
        exit: {
          opacity: 0,
          y: 10,
          scale: 0.985,
          transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const },
        },
      };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reducedMotion ? 0.1 : 0.16 } }}
      transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[var(--color-overlay)] backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="atelier-order-confirmation-title"
      data-testid="order-confirmation-overlay"
      onClick={onDismiss}
    >
      <div className="min-h-full flex items-center justify-center p-3 sm:p-6">
        <motion.article
          {...cardMotionProps}
          onClick={(e) => e.stopPropagation()}
          data-testid="order-confirmation-card"
          className="relative w-full max-w-[780px] rounded-[28px] sm:rounded-[34px] bg-[#FFFDF9] dark:bg-[var(--color-modal)] border border-[rgba(112,38,61,0.22)] dark:border-[rgba(223,158,177,0.24)] shadow-[var(--shadow-lg)] overflow-hidden text-[var(--color-text-primary)]"
        >
          {/* Subtle top atelier hairline in muted gold */}
          <div
            aria-hidden="true"
            className="h-[1px] w-full opacity-75"
            style={{
              background:
                'linear-gradient(90deg, transparent 4%, rgba(188, 148, 96, 0.55) 50%, transparent 96%)',
            }}
          />

          {/* Dismiss X button */}
          <button
            type="button"
            onClick={onDismiss}
            aria-label={confT.closeLabel}
            data-testid="order-confirmation-close"
            className="absolute top-4 end-4 z-20 w-9 h-9 rounded-full flex items-center justify-center bg-[#FAF4EC]/85 dark:bg-[var(--color-surface-elevated)] border border-[rgba(112,38,61,0.14)] dark:border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-accent)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>

          <div className="px-5 py-6 sm:px-9 sm:py-8 space-y-6">
            {/* Editorial Header with Atelier Medallion + Single Sparkle */}
            <header className="text-center space-y-3 pt-1">
              <div className="relative inline-flex items-center justify-center">
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.44, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="w-12 h-12 rounded-full bg-[#FAF4EC] dark:bg-[var(--color-surface-elevated)] border border-[rgba(112,38,61,0.24)] dark:border-[rgba(223,158,177,0.28)] flex items-center justify-center shadow-[var(--shadow-sm)]"
                >
                  <ShoppingBag
                    className="w-5 h-5 text-[#70263D] dark:text-[#DF9EB1]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </motion.div>

                {/* Single-play understated atelier sparkle */}
                <motion.span
                  aria-hidden="true"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.4, rotate: -14 }}
                  animate={{ opacity: 0.92, scale: 1, rotate: 0 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.52, delay: 0.28, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="absolute -top-1 -end-1.5 text-[#B88B58] dark:text-[#E8C59B] pointer-events-none"
                >
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                </motion.span>
              </div>

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.34, delay: 0.14, ease: [0.22, 1, 0.36, 1] }
                }
                className="space-y-2"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--color-text-muted)] tabular-nums">
                  {confT.eyebrow} · #{order.orderNumber}
                </p>
                <h1
                  id="atelier-order-confirmation-title"
                  className="font-display text-3xl sm:text-[2.15rem] font-semibold tracking-tight text-[var(--color-text-primary)] leading-tight"
                >
                  <AtelierProximityText>{copy.title}</AtelierProximityText>
                </h1>
                <p
                  data-testid="order-confirmation-message"
                  className="text-sm sm:text-[15px] leading-relaxed text-[var(--color-text-secondary)] max-w-xl mx-auto"
                >
                  {copy.message}
                </p>
              </motion.div>
            </header>

            {/* Staggered Purchased Product Showcase (Single Piece OR Multi-Piece Carousel) */}
            <motion.section
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.4, delay: 0.22, ease: [0.22, 1, 0.36, 1] }
              }
              aria-label={t.purchases.tracking.itemsHeading}
              className="rounded-[24px] bg-[#FAF4EC]/90 dark:bg-[var(--color-background-secondary)] border border-[rgba(112,38,61,0.14)] dark:border-[var(--color-border)] p-4 sm:p-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-center">
                {/* Product Photography Frame */}
                <div
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                  data-testid="order-confirmation-media"
                  className="sm:col-span-5 relative aspect-[4/4.6] max-h-[300px] sm:max-h-[310px] w-full rounded-[18px] overflow-hidden bg-[#F2E5D6] dark:bg-[var(--color-surface-elevated)] border border-[rgba(112,38,61,0.1)] dark:border-[var(--color-border-subtle)] select-none"
                >
                  {/* Top-Right Carousel Controls (ONLY rendered when 2+ distinct items exist) */}
                  {isCarouselEnabled && (
                    <div
                      dir="ltr"
                      data-testid="order-carousel-controls"
                      className="absolute top-3 right-3 z-20 flex items-center gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => stepCarousel('prev')}
                        aria-label={confT.prevPieceAria}
                        data-testid="order-carousel-prev"
                        className="w-9 h-9 rounded-full bg-[#FAF4EC]/92 hover:bg-[#FFFDF9] border border-[rgba(112,38,61,0.22)] shadow-[0_2px_10px_rgba(38,26,30,0.14)] flex items-center justify-center text-[#70263D] transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70263D]"
                      >
                        <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepCarousel('next')}
                        aria-label={confT.nextPieceAria}
                        data-testid="order-carousel-next"
                        className="w-9 h-9 rounded-full bg-[#FAF4EC]/92 hover:bg-[#FFFDF9] border border-[rgba(112,38,61,0.22)] shadow-[0_2px_10px_rgba(38,26,30,0.14)] flex items-center justify-center text-[#70263D] transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70263D]"
                      >
                        <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  )}

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={itemKey}
                      initial={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: slideDirection * 18 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: -slideDirection * 18 }
                      }
                      transition={
                        reducedMotion
                          ? { duration: 0.1 }
                          : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="relative w-full h-full"
                    >
                      {isImageBroken ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center text-[var(--color-text-muted)]">
                          <ShoppingBag className="w-8 h-8 opacity-55" strokeWidth={1.4} />
                          <span className="font-display text-sm font-medium">
                            {activeItem.storeName}
                          </span>
                        </div>
                      ) : activeItem.customImageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={activeItem.customImageUrl}
                          alt={activeItem.name[language]}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [itemKey]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Image
                          src={
                            STORE_EDITORIAL_IMAGES[activeItem.imageKey] ??
                            STORE_EDITORIAL_IMAGES.dress_silk_evening
                          }
                          alt={activeItem.name[language]}
                          fill
                          sizes="(max-width: 640px) 100vw, 300px"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [itemKey]: true }))
                          }
                          className="object-cover"
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Purchased Piece Specifications */}
                <div className="sm:col-span-7 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[var(--color-text-muted)] truncate">
                        {activeItem.storeName}
                      </p>
                      {isCarouselEnabled && (
                        <span
                          data-testid="order-carousel-counter"
                          className="text-xs font-semibold tabular-nums tracking-wider text-[var(--color-text-accent)] shrink-0"
                        >
                          {formatCarouselCounter(safeIndex, itemCount, language)}
                        </span>
                      )}
                    </div>

                    <h2
                      data-testid="order-confirmation-item-name"
                      className="font-display text-2xl sm:text-[1.65rem] font-semibold text-[var(--color-text-primary)] leading-snug"
                    >
                      {activeItem.name[language]}
                    </h2>
                  </div>

                  {/* Clean Editorial Metadata Lines (No cluttered pill spam) */}
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-2 border-t border-[rgba(112,38,61,0.1)] dark:border-[var(--color-border-subtle)] text-xs sm:text-[13px]">
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                        {confT.colorLabel}
                      </dt>
                      <dd className="font-semibold text-[var(--color-text-primary)] mt-0.5">
                        {activeItem.color}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                        {confT.sizeLabel}
                      </dt>
                      <dd className="font-semibold text-[var(--color-text-primary)] mt-0.5">
                        {activeItem.size}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                        {confT.qtyLabel}
                      </dt>
                      <dd
                        data-testid="order-confirmation-item-qty"
                        className="font-semibold tabular-nums text-[var(--color-text-primary)] mt-0.5"
                      >
                        ×{activeItem.quantity}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                        {activeItem.quantity > 1
                          ? `${confT.unitPriceLabel} · ${confT.itemSubtotalLabel}`
                          : confT.unitPriceLabel}
                      </dt>
                      <dd className="font-semibold tabular-nums text-[var(--color-text-accent)] mt-0.5">
                        {t.common.currency}
                        {activeItem.price}
                        {activeItem.quantity > 1 && (
                          <span className="text-[var(--color-text-primary)] font-bold">
                            {' '}
                            · {t.common.currency}
                            {lineSubtotal}
                          </span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {isCarouselEnabled && (
                    <p className="text-[11px] text-[var(--color-text-muted)] pt-1">
                      {confT.swipeHint}
                    </p>
                  )}
                </div>
              </div>
            </motion.section>

            {/* Compact Trust Summary + Expandable Delivery/Payment Details */}
            <motion.section
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.36, delay: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
              className="space-y-3"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3.5 border-y border-[var(--color-border)] text-xs">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    {t.purchases.orderNumber}
                  </p>
                  <p
                    data-testid="order-confirmation-number"
                    className="font-semibold tabular-nums text-[var(--color-text-primary)] mt-0.5"
                  >
                    #{order.orderNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    {confT.orderDateLabel}
                  </p>
                  <p className="font-semibold tabular-nums text-[var(--color-text-primary)] mt-0.5">
                    {order.createdAt}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    {confT.orderStatusLabel}
                  </p>
                  <p
                    data-testid="order-confirmation-status"
                    className="font-semibold text-[var(--color-text-accent)] mt-0.5"
                  >
                    {copy.orderStatusLabel}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    {confT.paymentStatusLabel}
                  </p>
                  <p
                    data-testid="order-confirmation-payment-status"
                    className={`font-semibold mt-0.5 ${
                      copy.isPaymentConfirmed
                        ? 'text-[var(--color-text-primary)]'
                        : 'text-[var(--color-warning-text)]'
                    }`}
                  >
                    {copy.paymentStatusLabel}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setDetailsOpen((prev) => !prev)}
                  aria-expanded={detailsOpen}
                  data-testid="order-confirmation-details-toggle"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-accent)] transition-colors cursor-pointer"
                >
                  <span>{detailsOpen ? confT.detailsToggleHide : confT.detailsToggleShow}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      detailsOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.6}
                  />
                </button>

                <div className="flex items-baseline gap-2">
                  <span className="text-xs uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                    {t.purchases.total}
                  </span>
                  <span
                    data-testid="order-confirmation-total"
                    className="font-display text-2xl font-semibold tabular-nums text-[var(--color-text-accent)]"
                  >
                    {t.common.currency}
                    {order.total}
                  </span>
                </div>
              </div>

              {detailsOpen && (
                <div
                  data-testid="order-confirmation-details-panel"
                  className="rounded-[18px] bg-[#FAF4EC]/75 dark:bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] px-4 py-3 text-xs grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                      {t.purchases.addressLabel}
                    </p>
                    <p className="font-medium text-[var(--color-text-primary)] mt-0.5">
                      {order.shippingAddress}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                      {t.purchases.paymentMethodLabel}
                    </p>
                    <p className="font-medium text-[var(--color-text-primary)] mt-0.5">
                      {order.paymentMethod === 'card' ? t.purchases.payCard : t.purchases.payCod}
                    </p>
                  </div>
                  {order.trackingNumber && (
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                        {t.purchases.tracking.trackingNumberLabel}
                      </p>
                      <p className="font-semibold tabular-nums text-[var(--color-text-primary)] mt-0.5">
                        {order.trackingNumber}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
                      {t.purchases.tracking.estimatedDeliveryLabel}
                    </p>
                    <p className="font-semibold text-[var(--color-text-primary)] mt-0.5">
                      {estDelivery.available && estDelivery.formatted
                        ? estDelivery.formatted
                        : estDelivery.fallbackMessage}
                    </p>
                  </div>
                  <div
                    data-testid="order-confirmation-invoice-breakdown"
                    className="sm:col-span-2 pt-2.5 border-t border-[var(--color-border-subtle)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--color-text-secondary)]">
                        {t.purchases.subtotal}
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                        {t.common.currency}
                        {invoice.subtotal}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--color-text-secondary)]">
                        {t.purchases.discounts}
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                        {invoice.discount > 0
                          ? `-${t.common.currency}${invoice.discount}`
                          : `${t.common.currency}0`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--color-text-secondary)]">
                        {t.purchases.deliveryFee} (
                        {invoice.deliveryMethod === 'express'
                          ? t.purchases.expressDeliveryOption
                          : t.purchases.standardDeliveryOption}
                        )
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                        {!invoice.deliveryFeeDetermined
                          ? t.purchases.deliveryFeePendingAddress
                          : invoice.deliveryFee === 0
                          ? t.purchases.free
                          : `${t.common.currency}${invoice.deliveryFee}`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--color-text-secondary)]">
                        {t.purchases.taxesAndFees}
                      </span>
                      <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                        {t.common.currency}
                        {invoice.taxAmount}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </motion.section>

            {/* Three Post-Purchase Actions */}
            <motion.footer
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.36, delay: 0.34, ease: [0.22, 1, 0.36, 1] }
              }
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1"
            >
              <button
                type="button"
                onClick={() => onTrackOrder(order.id)}
                data-testid="order-action-track"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-3 text-xs sm:text-sm font-semibold shadow-[var(--shadow-sm)] transition-colors cursor-pointer"
              >
                <Package className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>{confT.trackOrderBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onStylePiece(order, activeItem)}
                data-testid="order-action-style"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--color-brand-secondary-soft)] hover:bg-[var(--color-selected)] text-[var(--color-text-primary)] hover:text-[var(--color-ink-on-pink)] border border-[var(--color-brand-secondary)] px-5 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>{confT.stylePieceBtn}</span>
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)] shrink-0" strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={onReturnToAtelier}
                data-testid="order-action-return"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-brand-primary-hover)] text-[var(--color-button-secondary-text)] px-5 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Store className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{confT.returnAtelierBtn}</span>
              </button>
            </motion.footer>
          </div>
        </motion.article>
      </div>
    </motion.div>
  );
}

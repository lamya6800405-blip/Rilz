'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Home,
  Package,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import type { Language, Order, Store as StoreType, UserAccount } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import {
  computeFlyFromButtonTransform,
  deriveOrderTrackingSnapshot,
  type FlyTransformDelta,
  type OrderTrackingSnapshot,
  type RectGeometry,
} from '@/lib/order-tracking';
import {
  getOrderStatusLabel,
  resolveOrderInvoiceBreakdown,
} from '@/lib/order-confirmation';
import { InteractiveDeliveryMap } from './InteractiveDeliveryMap';

interface SmartOrderTrackingModalProps {
  open: boolean;
  orders: Order[];
  selectedOrderId: string | null;
  onSelectOrderId: (orderId: string) => void;
  stores: StoreType[];
  user: UserAccount | null;
  language: Language;
  t: Translations;
  reducedMotion: boolean;
  anchorButtonRef: React.RefObject<HTMLButtonElement | null>;
  originRect?: RectGeometry | null;
  onCompleteOrder?: (orderId: string) => void;
  onClose: () => void;
}

export function SmartOrderTrackingModal(props: SmartOrderTrackingModalProps) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted || !props.open) return null;

  return <SmartOrderTrackingDialog {...props} />;
}

function SmartOrderTrackingDialog({
  orders,
  selectedOrderId,
  onSelectOrderId,
  stores,
  user,
  language,
  t,
  reducedMotion,
  anchorButtonRef,
  originRect,
  onCompleteOrder,
  onClose,
}: SmartOrderTrackingModalProps) {
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [closingPhase, setClosingPhase] = useState(false);
  const [closeFlyDelta, setCloseFlyDelta] = useState<FlyTransformDelta | null>(null);
  const [confirmCompleteOrderId, setConfirmCompleteOrderId] = useState<string | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const closingGuardRef = useRef(false);
  const closeFallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setIsPageVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Lock background page scroll while tracking dialog is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (closeFallbackTimerRef.current !== null) {
        window.clearTimeout(closeFallbackTimerRef.current);
      }
    };
  }, []);

  const activeOrder = useMemo(() => {
    if (orders.length === 0) return null;
    if (selectedOrderId) {
      const match = orders.find((o) => o.id === selectedOrderId);
      if (match) return match;
    }
    return orders[0];
  }, [orders, selectedOrderId]);

  const snapshot = useMemo<OrderTrackingSnapshot | null>(() => {
    if (!activeOrder) return null;
    return deriveOrderTrackingSnapshot({
      order: activeOrder,
      stores,
      user,
      language,
      isPanelOpen: !closingPhase,
      reducedMotion,
      isPageVisible,
    });
  }, [activeOrder, stores, user, language, closingPhase, reducedMotion, isPageVisible]);

  // Deterministic render-1 fly-from-button delta so opening animation never jumps or flickers
  const initialFlyDelta = useMemo<FlyTransformDelta | null>(() => {
    if (reducedMotion || !originRect || originRect.width <= 0 || originRect.height <= 0) {
      return null;
    }
    if (typeof window === 'undefined') return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = vw >= 640 ? 24 : 12;
    const modalW = Math.min(820, Math.max(280, vw - pad * 2));
    const modalH = Math.min(Math.round(vh * 0.88), 720);
    const estimatedModalRect: RectGeometry = {
      left: (vw - modalW) / 2,
      top: (vh - modalH) / 2,
      width: modalW,
      height: modalH,
    };
    return computeFlyFromButtonTransform(originRect, estimatedModalRect);
  }, [originRect, reducedMotion]);

  const finishClose = useCallback(() => {
    if (closeFallbackTimerRef.current !== null) {
      window.clearTimeout(closeFallbackTimerRef.current);
      closeFallbackTimerRef.current = null;
    }
    onClose();
  }, [onClose]);

  const handleRequestClose = useCallback(() => {
    if (closingGuardRef.current) return;
    closingGuardRef.current = true;

    if (reducedMotion || !cardRef.current) {
      finishClose();
      return;
    }

    const liveBtnEl = anchorButtonRef.current;
    const liveBtnRectRaw = liveBtnEl?.getBoundingClientRect();
    const targetBtnRect: RectGeometry | null =
      liveBtnRectRaw && liveBtnRectRaw.width > 0 && liveBtnRectRaw.height > 0
        ? {
            left: liveBtnRectRaw.left,
            top: liveBtnRectRaw.top,
            width: liveBtnRectRaw.width,
            height: liveBtnRectRaw.height,
          }
        : originRect ?? null;

    const modalRectRaw = cardRef.current.getBoundingClientRect();
    if (targetBtnRect && modalRectRaw.width > 0 && modalRectRaw.height > 0) {
      setCloseFlyDelta(
        computeFlyFromButtonTransform(targetBtnRect, {
          left: modalRectRaw.left,
          top: modalRectRaw.top,
          width: modalRectRaw.width,
          height: modalRectRaw.height,
        })
      );
    }

    setClosingPhase(true);
    closeFallbackTimerRef.current = window.setTimeout(() => {
      finishClose();
    }, 560);
  }, [reducedMotion, anchorButtonRef, originRect, finishClose]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleRequestClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleRequestClose]);

  if (!snapshot) return null;

  const isRtl = language === 'ar';
  const invoice = resolveOrderInvoiceBreakdown(snapshot.order);
  const trackingT = t.purchases.tracking;

  const buildCollapsedKeyframe = (delta: FlyTransformDelta | null) =>
    delta
      ? {
          opacity: 0.14,
          x: delta.dx,
          y: delta.dy,
          scaleX: delta.scaleX,
          scaleY: delta.scaleY,
          borderRadius: 999,
        }
      : {
          opacity: 0,
          x: 0,
          y: 28,
          scaleX: 0.94,
          scaleY: 0.94,
          borderRadius: 32,
        };

  const openCollapsedTransform = buildCollapsedKeyframe(initialFlyDelta);
  const closeCollapsedTransform = buildCollapsedKeyframe(closeFlyDelta ?? initialFlyDelta);

  const expandedTransform = {
    opacity: 1,
    x: 0,
    y: 0,
    scaleX: 1,
    scaleY: 1,
    borderRadius: 32,
  };

  const showCompleteConfirm =
    snapshot.canCompleteOrder && confirmCompleteOrderId === snapshot.order.id;

  return createPortal(
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rilz-smart-tracking-title"
      data-testid="smart-order-tracking-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Frosted Editorial Backdrop */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: closingPhase ? 0 : 1 }}
        transition={{ duration: reducedMotion ? 0.12 : 0.34, ease: [0.22, 1, 0.36, 1] }}
        onClick={handleRequestClose}
        className="fixed inset-0 bg-[var(--color-overlay)] backdrop-blur-[5px]"
      />

      {/* Cinematic Fly-From-Button / Fly-To-Button Atelier Tracking Card */}
      <motion.article
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        initial={reducedMotion ? { opacity: 0 } : openCollapsedTransform}
        animate={
          reducedMotion
            ? { opacity: closingPhase ? 0 : 1 }
            : closingPhase
            ? closeCollapsedTransform
            : expandedTransform
        }
        transition={
          reducedMotion
            ? { duration: 0.14 }
            : {
                duration: closingPhase ? 0.44 : 0.54,
                ease: [0.22, 1, 0.36, 1],
              }
        }
        onAnimationComplete={() => {
          if (closingPhase) {
            finishClose();
          }
        }}
        data-testid="smart-order-tracking-card"
        className="relative z-10 w-full max-w-[820px] max-h-[90vh] overflow-y-auto rounded-[32px] bg-[#FFFDF9] dark:bg-[var(--color-modal)] border border-[rgba(112,38,61,0.24)] dark:border-[rgba(223,158,177,0.26)] shadow-[var(--shadow-lg)] text-[var(--color-text-primary)] origin-center will-change-transform"
      >
        {/* Top Muted Gold Hairline */}
        <div
          aria-hidden="true"
          className="h-[1px] w-full opacity-75"
          style={{
            background:
              'linear-gradient(90deg, transparent 4%, rgba(188, 148, 96, 0.6) 50%, transparent 96%)',
          }}
        />

        <div className="p-5 sm:p-7 space-y-5">
          {/* Header */}
          <header className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#70263D] dark:text-[#E8B9C8]">
                <Package className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>{trackingT.title}</span>
              </div>
              <h2
                id="rilz-smart-tracking-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)] leading-tight"
              >
                {snapshot.storeName} · #{snapshot.order.orderNumber}
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                {getOrderStatusLabel(snapshot.order.status, language)}
                {snapshot.order.trackingNumber ? ` · ${snapshot.order.trackingNumber}` : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRequestClose}
              aria-label={trackingT.closeTrackingAria}
              data-testid="smart-tracking-close-btn"
              className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center bg-[#FAF4EC] dark:bg-[var(--color-surface-elevated)] border border-[rgba(112,38,61,0.18)] text-[var(--color-text-secondary)] hover:text-[#70263D] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </header>

          {/* Compact Multi-Order Switcher ONLY when multiple selectable orders exist */}
          {orders.length > 1 && (
            <div
              data-testid="tracking-order-selector"
              className="flex flex-wrap items-center gap-2 rounded-[20px] bg-[#FAF4EC] dark:bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] px-3.5 py-2"
            >
              <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--color-text-muted)]">
                {trackingT.activeOrdersLabel}:
              </span>
              {orders.map((ord) => {
                const isSelected = ord.id === snapshot.order.id;
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => {
                      setConfirmCompleteOrderId(null);
                      onSelectOrderId(ord.id);
                    }}
                    data-testid={`tracking-order-pill-${ord.id}`}
                    className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#70263D] text-[#FAF4EC]'
                        : 'bg-[#FFFDF9] dark:bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    #{ord.orderNumber}
                  </button>
                );
              })}
            </div>
          )}

          {/* Staggered Content Reveal */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: closingPhase ? 0 : 1, y: closingPhase ? 6 : 0 }}
            transition={
              reducedMotion
                ? { duration: 0.1 }
                : { duration: 0.34, delay: closingPhase ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }
            }
            className="space-y-5"
          >
            {/* THREE-STAGE HORIZONTAL JOURNEY + REDESIGNED SEWING NEEDLE PROGRESS POINTER */}
            <section
              aria-label={trackingT.needleAriaLabel}
              className="rounded-[24px] bg-[#FAF4EC] dark:bg-[var(--color-background-secondary)] border border-[rgba(112,38,61,0.16)] p-4 sm:p-5 space-y-4"
            >
              {snapshot.awaitingStoreAcceptance && (
                <p
                  data-testid="tracking-awaiting-acceptance"
                  className="text-center text-xs font-medium text-[#70263D] dark:text-[#E8B9C8]"
                >
                  {trackingT.awaitingAcceptanceLabel}
                </p>
              )}

              {/* 3 Stage Visual Nodes */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 items-start">
                {/* STAGE 01 — Accepted by Store */}
                <div
                  data-testid="tracking-stage-1"
                  data-active={snapshot.stage1Active ? 'true' : 'false'}
                  className={`flex flex-col items-center text-center gap-2 transition-opacity ${
                    snapshot.stage1Active ? 'opacity-100' : 'opacity-55'
                  }`}
                >
                  <div
                    className={`relative w-12 h-12 rounded-full flex items-center justify-center border-[1.5px] transition-colors ${
                      snapshot.stage1Active
                        ? 'bg-[#FFFDF9] dark:bg-[#2B1F24] border-[#70263D] text-[#70263D] dark:border-[#E8B9C8] dark:text-[#E8B9C8] shadow-xs'
                        : 'bg-[#F2E5D6] dark:bg-[#241A1E] border-[#70263D]/25 text-[#735C63]'
                    }`}
                  >
                    <Store className="w-5 h-5" strokeWidth={1.55} />
                    <span className="absolute -bottom-1 -end-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#E8B9C8] border border-[#70263D] text-[#70263D]">
                      <ShoppingBag className="w-2.5 h-2.5" strokeWidth={1.7} />
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="block text-[10px] font-bold tracking-[0.16em] text-[#70263D] dark:text-[#E8B9C8] tabular-nums">
                      01
                    </span>
                    <p className="text-xs sm:text-[13px] font-semibold text-[var(--color-text-primary)] leading-snug">
                      {trackingT.stage1Title}
                    </p>
                  </div>
                </div>

                {/* STAGE 02 — On Its Way (RILZ Shopping Trolley + Wheel Rotation ONLY when active in transit) */}
                <div
                  data-testid="tracking-stage-2"
                  data-active={snapshot.stage2Active ? 'true' : 'false'}
                  className={`flex flex-col items-center text-center gap-2 transition-opacity ${
                    snapshot.stage2Active ? 'opacity-100' : 'opacity-55'
                  }`}
                >
                  <motion.div
                    animate={
                      snapshot.shouldAnimateWheels
                        ? { x: isRtl ? [0, -3, 0] : [0, 3, 0] }
                        : { x: 0 }
                    }
                    transition={
                      snapshot.shouldAnimateWheels
                        ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                        : { duration: 0.15 }
                    }
                    className={`relative w-14 h-12 rounded-[18px] flex flex-col items-center justify-center border-[1.5px] transition-colors ${
                      snapshot.stage2Active
                        ? 'bg-[#E8B9C8]/45 dark:bg-[#3A2730] border-[#70263D] dark:border-[#E8B9C8] shadow-xs'
                        : 'bg-[#F2E5D6] dark:bg-[#241A1E] border-[#70263D]/25'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <ShoppingBag
                        className="w-4 h-4 text-[#70263D] dark:text-[#E8B9C8]"
                        strokeWidth={1.6}
                      />
                      <span className="text-[9px] font-bold tracking-[0.12em] text-[#70263D] dark:text-[#E8B9C8]">
                        RILZ
                      </span>
                    </div>
                    <div className="flex items-center justify-between w-7 mt-0.5">
                      {[0, 1].map((wheelIdx) => (
                        <motion.span
                          key={wheelIdx}
                          data-testid={`trolley-wheel-${wheelIdx}`}
                          data-spinning={snapshot.shouldAnimateWheels ? 'true' : 'false'}
                          animate={snapshot.shouldAnimateWheels ? { rotate: 360 } : { rotate: 0 }}
                          transition={
                            snapshot.shouldAnimateWheels
                              ? { duration: 1.2, repeat: Infinity, ease: 'linear' }
                              : { duration: 0.15 }
                          }
                          className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#70263D] dark:border-[#E8B9C8] border-t-transparent"
                        />
                      ))}
                    </div>
                  </motion.div>
                  <div className="space-y-0.5">
                    <span className="block text-[10px] font-bold tracking-[0.16em] text-[#70263D] dark:text-[#E8B9C8] tabular-nums">
                      02
                    </span>
                    <p className="text-xs sm:text-[13px] font-semibold text-[var(--color-text-primary)] leading-snug">
                      {trackingT.stage2Title}
                    </p>
                  </div>
                </div>

                {/* STAGE 03 — Delivered */}
                <div
                  data-testid="tracking-stage-3"
                  data-active={snapshot.stage3Active ? 'true' : 'false'}
                  className={`flex flex-col items-center text-center gap-2 transition-opacity ${
                    snapshot.stage3Active ? 'opacity-100' : 'opacity-55'
                  }`}
                >
                  <div
                    className={`relative w-12 h-12 rounded-full flex items-center justify-center border-[1.5px] transition-colors ${
                      snapshot.stage3Active
                        ? 'bg-[#70263D] border-[#70263D] text-[#FFFDF9] shadow-sm'
                        : 'bg-[#F2E5D6] dark:bg-[#241A1E] border-[#70263D]/25 text-[#735C63]'
                    }`}
                  >
                    <Home className="w-5 h-5" strokeWidth={1.55} />
                    <span className="absolute -bottom-1 -end-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#FFFDF9] border border-[#70263D] text-[#70263D]">
                      <ShoppingBag className="w-2.5 h-2.5" strokeWidth={1.7} />
                    </span>
                    {snapshot.stage3Active && (
                      <motion.span
                        initial={reducedMotion ? false : { opacity: 0, scale: 0.4, rotate: -15 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute -top-1.5 -end-1.5 text-[#B88B58] dark:text-[#E8C59B]"
                      >
                        <Sparkles className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </motion.span>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <span className="block text-[10px] font-bold tracking-[0.16em] text-[#70263D] dark:text-[#E8B9C8] tabular-nums">
                      03
                    </span>
                    <p className="text-xs sm:text-[13px] font-semibold text-[var(--color-text-primary)] leading-snug">
                      {trackingT.stage3Title}
                    </p>
                  </div>
                </div>
              </div>

              {/* SIGNATURE HORIZONTAL TRACK + REDESIGNED CRISP SEWING NEEDLE POINTER + STAGE BADGE */}
              <div className="relative h-16 pt-2 select-none">
                {/* Track Background Rail spanning center of Stage 1 (16.67%) to center of Stage 3 (83.33%) */}
                <div
                  aria-hidden="true"
                  className="absolute top-[13px] h-[2.5px] rounded-full bg-[#70263D]/18 dark:bg-[#E8B9C8]/22"
                  style={{ insetInlineStart: '16.6667%', insetInlineEnd: '16.6667%' }}
                >
                  <motion.div
                    initial={false}
                    animate={{ width: `${snapshot.connectorFillRatio * 100}%` }}
                    transition={
                      reducedMotion
                        ? { duration: 0.1 }
                        : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="h-full rounded-full bg-[#70263D] dark:bg-[#F4D3DF]"
                  />
                </div>

                {/* Stage Anchor Dots along rail */}
                {[16.6667, 50, 83.3333].map((pos, idx) => {
                  const reached = snapshot.stageNumber >= idx + 1;
                  return (
                    <span
                      key={pos}
                      aria-hidden="true"
                      style={{ insetInlineStart: `${pos}%` }}
                      className={`absolute top-[9.5px] -translate-x-1/2 rtl:translate-x-1/2 w-2.5 h-2.5 rounded-full border border-[#FAF4EC] dark:border-[#241A1E] transition-colors ${
                        reached
                          ? 'bg-[#70263D] dark:bg-[#F4D3DF]'
                          : 'bg-[#D7C3B1] dark:bg-[#574248]'
                      }`}
                    />
                  );
                })}

                {/* Smoothly Animated Larger Atelier Sewing Needle + Stage Number Badge */}
                <motion.div
                  data-testid="tracking-sewing-needle"
                  data-stage-number={snapshot.stageNumber}
                  initial={false}
                  animate={
                    isRtl
                      ? { right: `${snapshot.needleStartPercent}%` }
                      : { left: `${snapshot.needleStartPercent}%` }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0.1 }
                      : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="absolute top-0 pointer-events-none"
                >
                  <div className="-translate-x-1/2 rtl:translate-x-1/2 flex flex-col items-center">
                    {/* Larger, High-Contrast Polished Atelier Sewing Needle (CSS Geometry) */}
                    <div
                      dir="ltr"
                      aria-hidden="true"
                      className={`flex items-center drop-shadow-[0_2px_4px_rgba(38,26,30,0.24)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${
                        isRtl ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      {/* Silk trailing thread */}
                      <span className="w-5 h-[2px] rounded-full bg-[#C87D96] dark:bg-[#E8B9C8]" />
                      {/* Elongated needle eye */}
                      <span className="w-3.5 h-2 rounded-full border-[1.75px] border-[#70263D] dark:border-[#F4D3DF] bg-[#FFFDF9] dark:bg-[#261A1E]" />
                      {/* Tapered polished shaft with crisp metallic highlight */}
                      <span className="relative w-9 h-[3.5px] bg-[#70263D] dark:bg-[#F4D3DF] flex items-center">
                        <span className="w-full h-[1px] bg-[#FFFDF9]/55 dark:bg-[#FFFDF9]/45" />
                      </span>
                      {/* Crisp directional arrowhead tip */}
                      <span
                        className={`w-0 h-0 border-y-[4.5px] border-y-transparent ${
                          isRtl
                            ? 'border-r-[10px] border-r-[#70263D] dark:border-r-[#F4D3DF]'
                            : 'border-l-[10px] border-l-[#70263D] dark:border-l-[#F4D3DF]'
                        }`}
                      />
                    </div>

                    {/* High-Contrast Circular Stage Number Indicator Directly Beneath Needle */}
                    <span
                      data-testid="tracking-stage-badge"
                      className="mt-1.5 inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#FFFDF9] dark:bg-[#261A1E] border-[1.75px] border-[#70263D] dark:border-[#F4D3DF] text-xs font-bold tabular-nums text-[#70263D] dark:text-[#F4D3DF] shadow-sm"
                    >
                      {snapshot.badgeText}
                    </span>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Prominent Estimated Delivery Time Banner (Real / Formatted OR Honest Fallback) */}
            <div
              data-testid="tracking-estimated-delivery"
              className="rounded-[20px] bg-[#FAF4EC] dark:bg-[var(--color-background-secondary)] border border-[rgba(112,38,61,0.16)] px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
            >
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#70263D] dark:text-[#E8B9C8]">
                <Clock className="w-4 h-4 shrink-0" strokeWidth={1.65} />
                <span>{trackingT.estimatedDeliveryLabel}</span>
              </div>
              <p
                data-testid="tracking-estimated-delivery-value"
                className={`text-xs sm:text-sm ${
                  snapshot.estimatedDeliveryInfo.available
                    ? 'font-semibold text-[var(--color-text-primary)]'
                    : 'font-medium text-[var(--color-text-secondary)]'
                }`}
              >
                {snapshot.estimatedDeliveryInfo.available &&
                snapshot.estimatedDeliveryInfo.formatted
                  ? snapshot.estimatedDeliveryInfo.formatted
                  : snapshot.estimatedDeliveryInfo.fallbackMessage}
              </p>
            </div>

            {/* Delivered Celebration Banner ONLY after verified completion */}
            {snapshot.isDelivered && (
              <div
                data-testid="tracking-delivered-banner"
                className="rounded-[20px] bg-[#E6F0EA] dark:bg-[#22332A] border border-[#3F6F56]/35 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#274A38] dark:text-[#CFE5D7]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                <span>{trackingT.deliveredBanner}</span>
              </div>
            )}

            {/* Customer Order Completion CTA — STRICTLY visible ONLY before Stage 2 ('shipped') */}
            {snapshot.canCompleteOrder && onCompleteOrder && (
              <div className="rounded-[22px] bg-[#FAF4EC] dark:bg-[var(--color-background-secondary)] border border-[rgba(112,38,61,0.2)] p-4 space-y-3">
                {!showCompleteConfirm ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {trackingT.completeOrderConfirmDesc}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmCompleteOrderId(snapshot.order.id)}
                      data-testid="tracking-complete-order-btn"
                      className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2.5 text-xs font-semibold transition-colors shadow-xs cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{trackingT.completeOrderBtn}</span>
                    </button>
                  </div>
                ) : (
                  <div
                    data-testid="tracking-complete-confirm-box"
                    className="space-y-2.5"
                  >
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {trackingT.completeOrderConfirmTitle}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {trackingT.completeOrderConfirmDesc}
                    </p>
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setConfirmCompleteOrderId(null)}
                        data-testid="tracking-complete-cancel-btn"
                        className="rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-4 py-2 text-xs font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] transition-colors cursor-pointer"
                      >
                        {trackingT.completeOrderCancelAction}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmCompleteOrderId(null);
                          onCompleteOrder(snapshot.order.id);
                        }}
                        data-testid="tracking-complete-confirm-btn"
                        className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {trackingT.completeOrderConfirmAction}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Interactive RILZ Atelier Delivery Map */}
            <InteractiveDeliveryMap
              snapshot={snapshot}
              language={language}
              t={t}
              reducedMotion={reducedMotion}
            />

            {/* Transparent Final Invoice Summary */}
            <section
              data-testid="tracking-invoice-summary"
              className="rounded-[22px] bg-[#FAF4EC]/85 dark:bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] p-4 sm:p-5 space-y-2.5 text-xs"
            >
              <div className="flex items-center gap-2 pb-2 border-b border-[var(--color-border-subtle)]">
                <ReceiptText
                  className="w-4 h-4 text-[#70263D] dark:text-[#E8B9C8]"
                  strokeWidth={1.6}
                />
                <h3 className="text-xs uppercase tracking-[0.14em] font-semibold text-[var(--color-text-muted)]">
                  {trackingT.invoiceSummaryTitle}
                </h3>
              </div>

              <div className="space-y-1.5">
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
                  <span
                    data-testid="tracking-invoice-delivery-fee"
                    className="font-semibold tabular-nums text-[var(--color-text-primary)]"
                  >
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

                <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[var(--color-border-subtle)]">
                  <span className="text-sm font-bold text-[var(--color-text-primary)]">
                    {t.purchases.total}
                  </span>
                  <span
                    data-testid="tracking-invoice-total"
                    className="text-base font-bold tabular-nums text-[var(--color-text-accent)]"
                  >
                    {t.common.currency}
                    {invoice.finalTotal}
                  </span>
                </div>
              </div>
            </section>

            {/* Verified Order Timeline Below Invoice */}
            <section className="rounded-[22px] bg-[#FAF4EC]/75 dark:bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs uppercase tracking-[0.14em] font-semibold text-[var(--color-text-muted)]">
                  {trackingT.timelineHeading}
                </h3>
                {snapshot.canViewDestination && (
                  <span className="text-xs text-[var(--color-text-secondary)] truncate max-w-[260px]">
                    {snapshot.order.shippingAddress}
                  </span>
                )}
              </div>

              <div className="space-y-2.5" data-testid="tracking-timeline-list">
                {snapshot.timeline.map((row) => (
                  <div
                    key={row.id}
                    data-testid={`tracking-timeline-row-${row.stageKey}`}
                    className={`flex items-start justify-between gap-3 rounded-[16px] px-3.5 py-2.5 border text-xs ${
                      row.active
                        ? 'bg-[#FFFDF9] dark:bg-[var(--color-surface)] border-[#70263D]/35'
                        : row.completed
                        ? 'bg-[#FFFDF9]/75 dark:bg-[var(--color-surface)]/70 border-[var(--color-border-subtle)]'
                        : 'bg-transparent border-[var(--color-border-subtle)] opacity-65'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                          row.completed
                            ? 'bg-[#70263D] dark:bg-[#E8B9C8]'
                            : 'bg-[var(--color-border)]'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--color-text-primary)]">
                          {row.title}
                        </p>
                        {row.detail && (
                          <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 leading-relaxed">
                            {row.detail}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-[11px] tabular-nums text-[var(--color-text-muted)] flex items-center gap-1">
                      <Clock className="w-3 h-3 opacity-70" strokeWidth={1.5} />
                      <span>
                        {row.timestamp ? row.timestamp : trackingT.timestampPending}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        </div>
      </motion.article>
    </div>,
    document.body
  );
}

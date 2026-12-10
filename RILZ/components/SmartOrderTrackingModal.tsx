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
import { AtelierProximityText } from './AtelierProximityText';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Home,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import type { Language, Order, Store as StoreType, UserAccount } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import {
  canCustomerConfirmArrival,
  computeEstimatedDeliveryCountdown,
  computeFlyFromButtonTransform,
  deriveOrderTrackingSnapshot,
  resolveStoreContactInfo,
  shouldShowTrackingCountdown,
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
  dismissedArrivalKeys?: string[];
  onDismissArrivalKey?: (arrivalKey: string) => void;
  onCompleteOrder?: (orderId: string) => void;
  onConfirmOrderArrival?: (orderId: string) => boolean | void;
  onClose: () => void;
}

type ArrivalDialogStep = 'prompt' | 'confirm_received' | 'not_received';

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
  dismissedArrivalKeys = [],
  onDismissArrivalKey,
  onCompleteOrder,
  onConfirmOrderArrival,
  onClose,
}: SmartOrderTrackingModalProps) {
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [closingPhase, setClosingPhase] = useState(false);
  const [closeFlyDelta, setCloseFlyDelta] = useState<FlyTransformDelta | null>(null);
  const [closeTargetRect, setCloseTargetRect] = useState<RectGeometry | null>(null);
  const [confirmCompleteOrderId, setConfirmCompleteOrderId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [localDismissedKeys, setLocalDismissedKeys] = useState<string[]>([]);
  const [manualArrivalOrderId, setManualArrivalOrderId] = useState<string | null>(null);
  const [arrivalStep, setArrivalStep] = useState<ArrivalDialogStep>('prompt');
  const [isSubmittingArrival, setIsSubmittingArrival] = useState(false);
  const [arrivalError, setArrivalError] = useState<string | null>(null);
  const [skipButtonMorphClose, setSkipButtonMorphClose] = useState(false);

  const modalColumnRef = useRef<HTMLDivElement | null>(null);
  const arrivalDialogRef = useRef<HTMLElement | null>(null);
  const prevArrivalOpenRef = useRef(false);
  const closingGuardRef = useRef(false);
  const completedCloseRef = useRef(false);
  const closeFallbackTimerRef = useRef<number | null>(null);
  const arrivalSubmitLockRef = useRef(false);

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

  const countdown = useMemo(() => {
    if (!snapshot) return null;
    return computeEstimatedDeliveryCountdown(snapshot.order, language, nowMs);
  }, [snapshot, language, nowMs]);

  const storeContact = useMemo(() => {
    if (!snapshot) return null;
    return resolveStoreContactInfo(snapshot.order, stores, language);
  }, [snapshot, stores, language]);

  // Live updating ETA countdown interval (ticks every 1s whenever counting down toward an actual timestamp)
  const countdownState = countdown?.state ?? 'unavailable';
  const countdownTargetMs = countdown?.targetTimestampMs ?? null;
  const orderEligibleForCountdown = Boolean(snapshot && shouldShowTrackingCountdown(snapshot.order));

  useEffect(() => {
    if (
      countdownState !== 'counting_down' ||
      countdownTargetMs === null ||
      !orderEligibleForCountdown ||
      closingPhase
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [countdownState, countdownTargetMs, orderEligibleForCountdown, closingPhase]);

  const arrivalKey =
    snapshot && countdown?.etaKey ? `${snapshot.order.id}::${countdown.etaKey}` : null;

  const isArrivalDismissed = Boolean(
    arrivalKey &&
      (dismissedArrivalKeys.includes(arrivalKey) || localDismissedKeys.includes(arrivalKey))
  );

  const etaExpiredEligible = Boolean(
    snapshot &&
      orderEligibleForCountdown &&
      countdown?.state === 'expired' &&
      canCustomerConfirmArrival(snapshot.order, nowMs)
  );

  const arrivalDialogOpen = Boolean(
    snapshot &&
      orderEligibleForCountdown &&
      !snapshot.isDelivered &&
      !closingPhase &&
      (manualArrivalOrderId === snapshot.order.id ||
        (etaExpiredEligible && !isArrivalDismissed))
  );

  const dismissArrivalKey = useCallback(
    (key: string | null) => {
      if (!key) return;
      setLocalDismissedKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
      onDismissArrivalKey?.(key);
    },
    [onDismissArrivalKey]
  );

  const handleCloseArrivalDialog = useCallback(() => {
    dismissArrivalKey(arrivalKey);
    setManualArrivalOrderId(null);
    setArrivalStep('prompt');
    setArrivalError(null);
  }, [arrivalKey, dismissArrivalKey]);

  const finishClose = useCallback(() => {
    if (completedCloseRef.current) return;
    completedCloseRef.current = true;
    if (closeFallbackTimerRef.current !== null) {
      window.clearTimeout(closeFallbackTimerRef.current);
      closeFallbackTimerRef.current = null;
    }
    onClose();
  }, [onClose]);

  const handleRequestClose = useCallback(
    (skipMorphToButton: boolean = false) => {
      if (closingGuardRef.current) return;
      closingGuardRef.current = true;

      if (reducedMotion || !modalColumnRef.current || skipMorphToButton) {
        if (reducedMotion || !modalColumnRef.current) {
          finishClose();
          return;
        }
        setSkipButtonMorphClose(true);
        setCloseTargetRect(null);
        setCloseFlyDelta(null);
        setClosingPhase(true);
        closeFallbackTimerRef.current = window.setTimeout(() => {
          finishClose();
        }, 420);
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

      setSkipButtonMorphClose(false);
      setCloseTargetRect(targetBtnRect);

      const modalRectRaw = modalColumnRef.current.getBoundingClientRect();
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
      }, 920);
    },
    [reducedMotion, anchorButtonRef, originRect, finishClose]
  );

  useEffect(() => {
    const wasOpen = prevArrivalOpenRef.current;
    prevArrivalOpenRef.current = arrivalDialogOpen;
    if (!wasOpen && arrivalDialogOpen) {
      window.requestAnimationFrame(() => {
        arrivalDialogRef.current?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'nearest',
        });
      });
    }
  }, [arrivalDialogOpen, reducedMotion]);

  const handleConfirmArrivalReceived = useCallback(() => {
    if (!snapshot || isSubmittingArrival || arrivalSubmitLockRef.current) return;
    if (!canCustomerConfirmArrival(snapshot.order, Date.now())) {
      setArrivalError(t.purchases.tracking.arrivalErrorFallback);
      return;
    }

    arrivalSubmitLockRef.current = true;
    setIsSubmittingArrival(true);
    setArrivalError(null);

    try {
      if (onConfirmOrderArrival) {
        const outcome = onConfirmOrderArrival(snapshot.order.id);
        if (outcome === false) {
          setArrivalError(t.purchases.tracking.arrivalErrorFallback);
          setIsSubmittingArrival(false);
          arrivalSubmitLockRef.current = false;
          return;
        }
      } else if (onCompleteOrder) {
        onCompleteOrder(snapshot.order.id);
      } else {
        setArrivalError(t.purchases.tracking.arrivalErrorFallback);
        setIsSubmittingArrival(false);
        arrivalSubmitLockRef.current = false;
        return;
      }

      dismissArrivalKey(arrivalKey);
      setManualArrivalOrderId(null);
      setArrivalStep('prompt');
      setIsSubmittingArrival(false);
      arrivalSubmitLockRef.current = false;
      handleRequestClose(true);
    } catch {
      setArrivalError(t.purchases.tracking.arrivalErrorFallback);
      setIsSubmittingArrival(false);
      arrivalSubmitLockRef.current = false;
    }
  }, [
    snapshot,
    isSubmittingArrival,
    onConfirmOrderArrival,
    onCompleteOrder,
    t.purchases.tracking.arrivalErrorFallback,
    dismissArrivalKey,
    arrivalKey,
    handleRequestClose,
  ]);

  // Deterministic render-1 fly-from-button delta so opening animation starts smoothly from exact anchor
  const initialFlyDelta = useMemo<FlyTransformDelta | null>(() => {
    if (reducedMotion || !originRect || originRect.width <= 0 || originRect.height <= 0) {
      return null;
    }
    if (typeof window === 'undefined') return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = vw >= 640 ? 24 : 12;
    const modalW = Math.min(820, Math.max(280, vw - pad * 2));
    const modalH = Math.min(Math.round(vh * 0.88), 760);
    const estimatedModalRect: RectGeometry = {
      left: (vw - modalW) / 2,
      top: (vh - modalH) / 2,
      width: modalW,
      height: modalH,
    };
    return computeFlyFromButtonTransform(originRect, estimatedModalRect);
  }, [originRect, reducedMotion]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (arrivalDialogOpen) {
          handleCloseArrivalDialog();
        } else {
          handleRequestClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [arrivalDialogOpen, handleCloseArrivalDialog, handleRequestClose]);

  if (!snapshot || !countdown || !storeContact) return null;

  const isRtl = language === 'ar';
  const invoice = resolveOrderInvoiceBreakdown(snapshot.order);
  const trackingT = t.purchases.tracking;

  const activeCloseDelta = skipButtonMorphClose ? null : closeFlyDelta ?? initialFlyDelta;
  const openColumnKeyframe = initialFlyDelta
    ? {
        opacity: 0,
        x: initialFlyDelta.dx,
        y: initialFlyDelta.dy,
        scale: 0.16,
      }
    : {
        opacity: 0,
        x: 0,
        y: 26,
        scale: 0.94,
      };

  const closeColumnKeyframe = activeCloseDelta
    ? {
        opacity: 0,
        x: activeCloseDelta.dx,
        y: activeCloseDelta.dy,
        scale: 0.16,
      }
    : {
        opacity: 0,
        x: 0,
        y: 16,
        scale: 0.94,
      };

  const expandedColumnKeyframe = {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
  };

  const openProxyRect = originRect && originRect.width > 0 ? originRect : null;
  const closeProxyRect = closeTargetRect && closeTargetRect.width > 0 ? closeTargetRect : openProxyRect;

  const showCompleteConfirm =
    snapshot.canCompleteOrder && confirmCompleteOrderId === snapshot.order.id;

  const showCountdownCapsule = shouldShowTrackingCountdown(snapshot.order);

  return createPortal(
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rilz-smart-tracking-title"
      data-testid="smart-order-tracking-modal"
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto ${
        closingPhase ? 'pointer-events-none' : ''
      }`}
    >
      {/* Frosted Editorial Backdrop */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: closingPhase ? 0 : 1 }}
        transition={{
          duration: reducedMotion ? 0.12 : closingPhase ? 0.68 : 0.36,
          ease: [0.16, 1, 0.3, 1],
        }}
        onClick={() => handleRequestClose()}
        className="fixed inset-0 bg-[var(--color-overlay)] backdrop-blur-[5px]"
      />

      {/* Undistorted Circular Button Morph Proxy (matches FloatingOrderTrackButton sky-blue border & beige fill) */}
      {!reducedMotion && !closingPhase && openProxyRect && initialFlyDelta && (
        <motion.div
          key="tracking-button-morph-open"
          aria-hidden="true"
          data-testid="tracking-button-morph-proxy"
          initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          animate={{
            opacity: 0,
            x: -initialFlyDelta.dx * 0.28,
            y: -initialFlyDelta.dy * 0.28,
            scale: 1.12,
          }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'fixed',
            left: openProxyRect.left,
            top: openProxyRect.top,
            width: openProxyRect.width,
            height: openProxyRect.height,
          }}
          className="z-20 pointer-events-none inline-flex items-center justify-center rounded-full bg-[var(--color-surface-muted)] border-[1.75px] border-[var(--color-tracking-button-border)] shadow-[var(--shadow-sm)]"
        >
          <MapPin className="w-[19px] h-[19px] text-[var(--color-location-pin)]" strokeWidth={2} />
        </motion.div>
      )}

      {!reducedMotion && closingPhase && !skipButtonMorphClose && closeProxyRect && activeCloseDelta && (
        <motion.div
          key="tracking-button-morph-close"
          aria-hidden="true"
          data-testid="tracking-button-morph-proxy"
          initial={{
            opacity: 0,
            x: -activeCloseDelta.dx * 0.28,
            y: -activeCloseDelta.dy * 0.28,
            scale: 0.76,
          }}
          animate={{
            opacity: [0, 0.22, 0.88, 1],
            x: [-activeCloseDelta.dx * 0.28, -activeCloseDelta.dx * 0.1, 0, 0],
            y: [-activeCloseDelta.dy * 0.28, -activeCloseDelta.dy * 0.1, 0, 0],
            scale: [0.76, 0.88, 1.02, 1],
          }}
          transition={{
            duration: 0.78,
            times: [0, 0.42, 0.84, 1],
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            position: 'fixed',
            left: closeProxyRect.left,
            top: closeProxyRect.top,
            width: closeProxyRect.width,
            height: closeProxyRect.height,
          }}
          className="z-20 pointer-events-none inline-flex items-center justify-center rounded-full bg-[var(--color-surface-muted)] border-[1.75px] border-[var(--color-tracking-button-border)] shadow-[var(--shadow-sm)]"
        >
          <MapPin className="w-[19px] h-[19px] text-[var(--color-location-pin)]" strokeWidth={2} />
        </motion.div>
      )}

      {/* Animated Modal Column: Tracking Window Card */}
      <motion.div
        ref={modalColumnRef}
        onClick={(e) => e.stopPropagation()}
        initial={reducedMotion ? { opacity: 0 } : openColumnKeyframe}
        animate={
          reducedMotion
            ? { opacity: closingPhase ? 0 : 1 }
            : closingPhase
            ? closeColumnKeyframe
            : expandedColumnKeyframe
        }
        transition={
          reducedMotion
            ? { duration: 0.14 }
            : {
                duration: closingPhase ? 0.78 : 0.48,
                ease: [0.16, 1, 0.3, 1],
              }
        }
        onAnimationComplete={() => {
          if (closingPhase) {
            finishClose();
          }
        }}
        className="relative z-10 flex flex-col items-center gap-3 w-full max-w-[820px] my-auto origin-center will-change-transform"
      >
        <article
          data-testid="smart-order-tracking-card"
          className="w-full max-h-[calc(100dvh-48px)] overflow-y-auto rounded-[32px] bg-[#FFFDF9] dark:bg-[var(--color-modal)] border border-[rgba(112,38,61,0.24)] dark:border-[rgba(223,158,177,0.26)] shadow-[var(--shadow-lg)] text-[var(--color-text-primary)]"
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
                  <AtelierProximityText>
                    {snapshot.storeName} · #{snapshot.order.orderNumber}
                  </AtelierProximityText>
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {getOrderStatusLabel(snapshot.order.status, language)}
                  {snapshot.order.trackingNumber ? ` · ${snapshot.order.trackingNumber}` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRequestClose()}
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
                        setArrivalStep('prompt');
                        setArrivalError(null);
                        setManualArrivalOrderId(null);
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
              {/* THREE-STAGE HORIZONTAL JOURNEY + SEWING NEEDLE PROGRESS POINTER + BEIGE COUNTDOWN CAPSULE */}
              <section
                aria-label={trackingT.needleAriaLabel}
                className="rounded-[24px] bg-[#FAF4EC] dark:bg-[var(--color-background-secondary)] border border-[rgba(112,38,61,0.16)] p-4 sm:p-5 space-y-4"
              >
                {(snapshot.awaitingStoreAcceptance || showCountdownCapsule) && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      {snapshot.awaitingStoreAcceptance && (
                        <p
                          data-testid="tracking-awaiting-acceptance"
                          className="text-xs font-medium text-[#70263D] dark:text-[#E8B9C8]"
                        >
                          {trackingT.awaitingAcceptanceLabel}
                        </p>
                      )}
                    </div>

                    {showCountdownCapsule && (
                      <div
                        data-testid="tracking-eta-capsule"
                        className="ms-auto inline-flex flex-wrap items-center justify-end gap-2 rounded-full bg-[#F8DFE7] dark:bg-[#492A36] text-[#261A1E] dark:text-[#FAF4EC] border border-[#E2ACBE] dark:border-[#D99CAD]/40 shadow-[0_4px_14px_rgba(112,38,61,0.09)] px-3.5 py-1.5 max-w-full"
                      >
                        <Clock
                          className="w-3.5 h-3.5 shrink-0 text-[#70263D] dark:text-[#F4D3DF]"
                          strokeWidth={1.85}
                          aria-hidden="true"
                        />
                        <div
                          data-testid="tracking-estimated-delivery-value"
                          className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold"
                        >
                          {countdown.state === 'unavailable' ? (
                            <span className="font-medium text-[#4E2F3A] dark:text-[#E8C5D0]">
                              {countdown.fallbackMessage}
                            </span>
                          ) : countdown.state === 'date_only' ? (
                            <>
                              <span className="text-[11px] text-[#4E2F3A] dark:text-[#E8C5D0]">
                                {trackingT.estimatedDeliveryTimeLabel}:
                              </span>
                              <span
                                data-testid="tracking-eta-formatted"
                                className="tabular-nums text-[#70263D] dark:text-[#F4D3DF]"
                              >
                                {countdown.formattedDateTime}
                              </span>
                            </>
                          ) : (
                            <>
                              {countdown.formattedDateTime && (
                                <span
                                  data-testid="tracking-eta-formatted"
                                  className="hidden sm:inline text-[11px] font-medium text-[#4E2F3A] dark:text-[#ECCAD5] tabular-nums"
                                >
                                  {countdown.formattedDateTime}
                                </span>
                              )}

                              {countdown.state === 'counting_down' && countdown.countdownText && (
                                <span
                                  data-testid="tracking-eta-countdown"
                                  dir="ltr"
                                  className="inline-flex items-center rounded-full bg-[#FFFDF9]/92 dark:bg-[#261A1E]/88 text-[#70263D] dark:text-[#F4D3DF] border border-[#70263D]/24 dark:border-[#DF9EB1]/30 px-2.5 py-0.5 text-xs font-bold tracking-[0.04em] tabular-nums"
                                >
                                  {countdown.countdownText}
                                </span>
                              )}

                              {countdown.state === 'expired' && (
                                <>
                                  <span
                                    data-testid="tracking-eta-countdown"
                                    dir="ltr"
                                    className="inline-flex items-center rounded-full bg-[#FFFDF9]/92 dark:bg-[#261A1E]/88 text-[#70263D] dark:text-[#F4D3DF] border border-[#70263D]/24 dark:border-[#DF9EB1]/30 px-2.5 py-0.5 text-xs font-bold tracking-[0.04em] tabular-nums"
                                  >
                                    {countdown.countdownText}
                                  </span>
                                  {!arrivalDialogOpen && (
                                    <button
                                      type="button"
                                      data-testid="eta-reopen-arrival-btn"
                                      onClick={() => {
                                        setArrivalStep('prompt');
                                        setArrivalError(null);
                                        setManualArrivalOrderId(snapshot.order.id);
                                      }}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#70263D] hover:bg-[#5B1D30] text-[#FAF4EC] px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer"
                                    >
                                      <span>{trackingT.arrivalReopenBtn}</span>
                                    </button>
                                  )}
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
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

                {/* SIGNATURE HORIZONTAL TRACK + SEWING NEEDLE POINTER + STAGE BADGE */}
                <div className="relative h-16 pt-2 select-none">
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
                      <div
                        dir="ltr"
                        aria-hidden="true"
                        className={`flex items-center drop-shadow-[0_2px_4px_rgba(38,26,30,0.24)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${
                          isRtl ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        <span className="w-5 h-[2px] rounded-full bg-[#C87D96] dark:bg-[#E8B9C8]" />
                        <span className="w-3.5 h-2 rounded-full border-[1.75px] border-[#70263D] dark:border-[#F4D3DF] bg-[#FFFDF9] dark:bg-[#261A1E]" />
                        <span className="relative w-9 h-[3.5px] bg-[#70263D] dark:bg-[#F4D3DF] flex items-center">
                          <span className="w-full h-[1px] bg-[#FFFDF9]/55 dark:bg-[#FFFDF9]/45" />
                        </span>
                        <span
                          className={`w-0 h-0 border-y-[4.5px] border-y-transparent ${
                            isRtl
                              ? 'border-r-[10px] border-r-[#70263D] dark:border-r-[#F4D3DF]'
                              : 'border-l-[10px] border-l-[#70263D] dark:border-l-[#F4D3DF]'
                          }`}
                        />
                      </div>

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

              {/* DELIVERY ARRIVAL CONFIRMATION PROMPT INSIDE TRACKING WINDOW WHEN COUNTDOWN REACHES ZERO */}
              {arrivalDialogOpen && (
                <section
                  ref={arrivalDialogRef}
                  data-testid="delivery-arrival-confirmation-dialog"
                  aria-labelledby="rilz-arrival-dialog-title"
                  className="rounded-[24px] bg-gradient-to-br from-[#FFF9FB] via-[#FAF4EC] to-[#F9E8EE] dark:from-[#38232C] dark:via-[#2C2025] dark:to-[#332129] border border-[#C87D96]/55 dark:border-[#DF9EB1]/38 p-4 sm:p-5 space-y-3.5 shadow-[var(--shadow-sm)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-secondary-soft)] text-[#70263D] dark:text-[#E8B9C8] px-3 py-1 text-[11px] font-semibold">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.7} />
                        <span>{trackingT.etaWindowReached}</span>
                      </div>
                      <h3
                        id="rilz-arrival-dialog-title"
                        className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-text-primary)] leading-snug pt-0.5"
                      >
                        <AtelierProximityText>{trackingT.arrivalDialogTitle}</AtelierProximityText>
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
                        {trackingT.arrivalDialogSubtitle.replace('{store}', storeContact.storeName)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCloseArrivalDialog}
                      aria-label={trackingT.arrivalDismissBtn}
                      data-testid="arrival-dismiss-btn"
                      className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-[#FFFDF9] dark:bg-[var(--color-surface-elevated)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[#70263D] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" strokeWidth={1.6} />
                    </button>
                  </div>

                  {arrivalError && (
                    <div
                      role="alert"
                      data-testid="arrival-error-notice"
                      className="rounded-[16px] bg-[var(--color-error-bg)] text-[var(--color-error-text)] px-3.5 py-2.5 text-xs flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                      <span>{arrivalError}</span>
                    </div>
                  )}

                  {arrivalStep === 'prompt' && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-0.5">
                      <button
                        type="button"
                        disabled={isSubmittingArrival}
                        data-testid="arrival-received-btn"
                        onClick={handleConfirmArrivalReceived}
                        className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer disabled:opacity-60"
                      >
                        {isSubmittingArrival ? (
                          <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
                        )}
                        <span>{trackingT.arrivalReceivedBtn}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isSubmittingArrival}
                        data-testid="arrival-not-received-btn"
                        onClick={() => {
                          setArrivalError(null);
                          setArrivalStep('not_received');
                        }}
                        className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-brand-secondary-soft)] hover:bg-[var(--color-brand-secondary)] text-[var(--color-text-primary)] hover:text-[var(--color-ink-on-pink)] border border-[var(--color-brand-secondary)] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Phone className="w-4 h-4" strokeWidth={1.65} />
                        <span>{trackingT.arrivalNotReceivedBtn}</span>
                      </button>
                    </div>
                  )}

                  {arrivalStep === 'not_received' && (
                    <div
                      data-testid="arrival-not-received-panel"
                      className="rounded-[18px] bg-[#FFFDF9] dark:bg-[var(--color-surface)] border border-[var(--color-border)] p-4 space-y-3"
                    >
                      <p className="text-xs sm:text-sm text-[var(--color-text-primary)] leading-relaxed">
                        {trackingT.arrivalNotReceivedMessage}
                      </p>

                      <div className="rounded-[16px] bg-[#FAF4EC] dark:bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] p-3.5 space-y-2">
                        <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--color-text-muted)]">
                          {trackingT.arrivalContactStoreLabel}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p
                            data-testid="arrival-store-name"
                            className="text-sm font-semibold text-[var(--color-text-primary)] flex items-center gap-2"
                          >
                            <Store className="w-4 h-4 text-[#70263D] dark:text-[#E8B9C8]" strokeWidth={1.6} />
                            <span>{storeContact.storeName}</span>
                          </p>
                          {storeContact.storeId && (
                            <span
                              data-testid="arrival-store-id"
                              dir="ltr"
                              className="inline-flex items-center rounded-full bg-[#FFFDF9] dark:bg-[var(--color-surface)] border border-[var(--color-border)] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--color-text-secondary)]"
                            >
                              {trackingT.arrivalStoreIdLabel}: {storeContact.storeId}
                            </span>
                          )}
                        </div>

                        {storeContact.phone && storeContact.telHref ? (
                          <a
                            href={storeContact.telHref}
                            data-testid="arrival-store-phone-link"
                            dir="ltr"
                            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-brand-secondary)] hover:bg-[var(--color-brand-secondary-hover)] text-[var(--color-ink-on-pink)] px-4 py-2 text-xs font-bold tabular-nums transition-colors shadow-xs"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#70263D]" strokeWidth={1.8} />
                            <span>{storeContact.phone}</span>
                          </a>
                        ) : (
                          <div className="space-y-2">
                            <p
                              data-testid="arrival-phone-unavailable"
                              className="text-xs text-[var(--color-text-secondary)]"
                            >
                              {trackingT.arrivalPhoneUnavailable}
                            </p>
                            {storeContact.email && (
                              <a
                                href={`mailto:${storeContact.email}`}
                                data-testid="arrival-store-email-link"
                                dir="ltr"
                                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface-muted)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] text-[var(--color-text-primary)] px-3.5 py-1.5 text-xs font-semibold transition-colors"
                              >
                                <Mail className="w-3.5 h-3.5 text-[#70263D] dark:text-[#E8B9C8]" strokeWidth={1.7} />
                                <span>
                                  {trackingT.arrivalEmailFallbackLabel}: {storeContact.email}
                                </span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => setArrivalStep('prompt')}
                          data-testid="arrival-back-btn"
                          className="rounded-full bg-[var(--color-surface-muted)] border border-[var(--color-border)] px-4 py-2 text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors cursor-pointer"
                        >
                          {trackingT.arrivalReceivedBackAction}
                        </button>
                        <button
                          type="button"
                          onClick={handleCloseArrivalDialog}
                          data-testid="arrival-not-received-close-btn"
                          className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {trackingT.arrivalDismissBtn}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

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
        </article>
      </motion.div>
    </div>,
    document.body
  );
}

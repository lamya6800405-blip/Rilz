'use client';

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Star,
  Store as StoreIcon,
  Truck,
  X,
} from 'lucide-react';
import type { Language, Product, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import { AtelierProximityText } from './AtelierProximityText';
import { getStoreAtelierProfile } from '@/lib/store-atelier';
import {
  computeStoreFlyFrame,
  computeStorePreviewTargetLayout,
  getStoreFlyTiming,
  getStorePreviewHighlights,
  resolveStoreCardReturnDestination,
  type CapturedStoreCardHandle,
  type StoreFlyInterpolatedFrame,
  type StoreFlyOrigin,
  type StoreFlyPhase,
  type StoreFlyTargetLayout,
} from '@/lib/stores-strip';

interface StoreFlyPreviewOverlayProps {
  store: Store | null;
  products: readonly Product[];
  originHandle: CapturedStoreCardHandle | null;
  language: Language;
  t: Translations;
  reducedMotion?: boolean;
  onPhaseChange?: (phase: StoreFlyPhase) => void;
  onCloseComplete: () => void;
  onOpenFullStorefront: (store: Store, originEl?: HTMLElement | null) => void;
  onSelectProduct: (product: Product) => void;
}

interface ActiveStoreFlightConfig {
  mode: 'open' | 'close-to-card' | 'close-fade';
  origin: StoreFlyOrigin | null;
  target: StoreFlyTargetLayout;
  startProgress: number;
  endProgress: number;
  durationMs: number;
}

export function StoreFlyPreviewOverlay({
  store,
  products,
  originHandle,
  language,
  t,
  reducedMotion = false,
  onPhaseChange,
  onCloseComplete,
  onOpenFullStorefront,
  onSelectProduct,
}: StoreFlyPreviewOverlayProps) {
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!isClient || !store || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <StoreFlyPreviewSession
      key={store.id}
      store={store}
      products={products}
      originHandle={originHandle}
      language={language}
      t={t}
      reducedMotion={reducedMotion}
      onPhaseChange={onPhaseChange}
      onCloseComplete={onCloseComplete}
      onOpenFullStorefront={onOpenFullStorefront}
      onSelectProduct={onSelectProduct}
    />,
    document.body
  );
}

type SessionProps = Omit<StoreFlyPreviewOverlayProps, 'store'> & { store: Store };

function StoreFlyPreviewSession({
  store,
  products,
  originHandle,
  language,
  t,
  reducedMotion = false,
  onPhaseChange,
  onCloseComplete,
  onOpenFullStorefront,
  onSelectProduct,
}: SessionProps) {
  const [phase, setPhase] = useState<StoreFlyPhase>('opening');
  const [flightConfig, setFlightConfig] = useState<ActiveStoreFlightConfig | null>(null);
  const [viewportSize, setViewportSize] = useState<{ vw: number; vh: number }>(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1280,
    vh: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const phaseRef = useRef<StoreFlyPhase>('opening');
  const currentProgressRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const hiddenCardElRef = useRef<HTMLElement | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const animShellRef = useRef<HTMLDivElement | null>(null);
  const animCoverBoxRef = useRef<HTMLDivElement | null>(null);
  const animCardChromeRef = useRef<HTMLDivElement | null>(null);
  const animExpandedBodyRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const onPhaseChangeRef = useRef(onPhaseChange);
  const onCloseCompleteRef = useRef(onCloseComplete);
  const originHandleRef = useRef(originHandle);

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
    onCloseCompleteRef.current = onCloseComplete;
    originHandleRef.current = originHandle;
  }, [onPhaseChange, onCloseComplete, originHandle]);

  const profile = useMemo(() => getStoreAtelierProfile(store), [store]);
  const storeProductsCount = useMemo(
    () => products.filter((p) => p.storeId === store.id).length,
    [products, store.id]
  );
  const highlightProducts = useMemo(
    () => getStorePreviewHighlights(store.id, products, 4),
    [store.id, products]
  );
  const coverImage = PRODUCT_IMAGES[store.coverImageKey];

  const targetLayout = useMemo(
    () => computeStorePreviewTargetLayout(viewportSize.vw, viewportSize.vh),
    [viewportSize.vw, viewportSize.vh]
  );

  // Track viewport resize while open so centered target remains responsive
  useEffect(() => {
    const handleResize = () => {
      setViewportSize({ vw: window.innerWidth, vh: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const restoreHiddenCard = useCallback(() => {
    const cardEl = hiddenCardElRef.current;
    if (cardEl) {
      cardEl.style.opacity = '';
      cardEl.style.pointerEvents = '';
      hiddenCardElRef.current = null;
    }
  }, []);

  const hideCardElement = useCallback(
    (nextCardEl: HTMLElement | null) => {
      if (hiddenCardElRef.current && hiddenCardElRef.current !== nextCardEl) {
        restoreHiddenCard();
      }
      if (nextCardEl && nextCardEl.isConnected) {
        nextCardEl.style.opacity = '0';
        nextCardEl.style.pointerEvents = 'none';
        hiddenCardElRef.current = nextCardEl;
      }
    },
    [restoreHiddenCard]
  );

  // Lock background scroll without horizontal layout shift
  useEffect(() => {
    const docEl = document.documentElement;
    const scrollbarWidth = window.innerWidth - docEl.clientWidth;
    const prevOverflow = docEl.style.overflow;
    const prevPaddingRight = docEl.style.paddingRight;

    docEl.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      docEl.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      docEl.style.overflow = prevOverflow;
      docEl.style.paddingRight = prevPaddingRight;
      restoreHiddenCard();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [restoreHiddenCard]);

  const applyFrameToDOM = useCallback(
    (frame: StoreFlyInterpolatedFrame, config: ActiveStoreFlightConfig, rawProgress: number) => {
      const backdrop = backdropRef.current;
      const shell = animShellRef.current;
      const coverBox = animCoverBoxRef.current;
      const cardChrome = animCardChromeRef.current;
      const expandedBody = animExpandedBodyRef.current;

      if (backdrop) {
        backdrop.style.opacity = frame.backdropOpacity.toFixed(3);
      }

      if (shell) {
        if (config.mode === 'close-fade') {
          const fadeOpacity = Math.max(0, Math.min(1, rawProgress));
          const scale = 0.95 + 0.05 * fadeOpacity;
          const shiftY = (1 - fadeOpacity) * 14;
          shell.style.transform = `translate3d(${config.target.cardRect.left.toFixed(
            2
          )}px, ${(config.target.cardRect.top + shiftY).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          shell.style.width = `${config.target.cardRect.width.toFixed(2)}px`;
          shell.style.height = `${config.target.cardRect.height.toFixed(2)}px`;
          shell.style.borderRadius = `${config.target.cardRadius.toFixed(2)}px`;
          shell.style.opacity = fadeOpacity.toFixed(3);
        } else {
          shell.style.transform = `translate3d(${frame.cardRect.left.toFixed(
            2
          )}px, ${frame.cardRect.top.toFixed(2)}px, 0)`;
          shell.style.width = `${frame.cardRect.width.toFixed(2)}px`;
          shell.style.height = `${frame.cardRect.height.toFixed(2)}px`;
          shell.style.borderRadius = `${frame.cardRadius.toFixed(2)}px`;
          shell.style.opacity = '1';
        }
      }

      if (coverBox) {
        if (config.mode === 'close-fade') {
          coverBox.style.transform = 'translate3d(0px, 0px, 0)';
          coverBox.style.width = `${config.target.coverRect.width.toFixed(2)}px`;
          coverBox.style.height = `${config.target.coverRect.height.toFixed(2)}px`;
          coverBox.style.borderTopLeftRadius = `${config.target.coverTopRadius.toFixed(2)}px`;
          coverBox.style.borderTopRightRadius = `${config.target.coverTopRadius.toFixed(2)}px`;
          coverBox.style.borderBottomLeftRadius = `${config.target.coverBottomRadius.toFixed(2)}px`;
          coverBox.style.borderBottomRightRadius = `${config.target.coverBottomRadius.toFixed(2)}px`;
        } else {
          coverBox.style.transform = `translate3d(${frame.coverRelativeRect.left.toFixed(
            2
          )}px, ${frame.coverRelativeRect.top.toFixed(2)}px, 0)`;
          coverBox.style.width = `${frame.coverRelativeRect.width.toFixed(2)}px`;
          coverBox.style.height = `${frame.coverRelativeRect.height.toFixed(2)}px`;
          coverBox.style.borderTopLeftRadius = `${frame.coverTopRadius.toFixed(2)}px`;
          coverBox.style.borderTopRightRadius = `${frame.coverTopRadius.toFixed(2)}px`;
          coverBox.style.borderBottomLeftRadius = `${frame.coverBottomRadius.toFixed(2)}px`;
          coverBox.style.borderBottomRightRadius = `${frame.coverBottomRadius.toFixed(2)}px`;
        }
      }

      if (cardChrome) {
        if (config.mode === 'close-fade') {
          cardChrome.style.opacity = '0';
        } else {
          cardChrome.style.opacity = frame.cardChromeOpacity.toFixed(3);
          cardChrome.style.transform = `translate3d(0px, ${(
            frame.coverRelativeRect.top + frame.coverRelativeRect.height
          ).toFixed(2)}px, 0)`;
        }
      }

      if (expandedBody) {
        if (config.mode === 'close-fade') {
          expandedBody.style.opacity = Math.max(0, Math.min(1, rawProgress)).toFixed(3);
          expandedBody.style.transform = `translate3d(0px, ${config.target.coverRect.height.toFixed(
            2
          )}px, 0)`;
        } else {
          const topOffset =
            frame.coverRelativeRect.top +
            frame.coverRelativeRect.height +
            frame.expandedTranslateY;
          expandedBody.style.opacity = frame.expandedOpacity.toFixed(3);
          expandedBody.style.transform = `translate3d(0px, ${topOffset.toFixed(2)}px, 0)`;
          expandedBody.style.width = `${config.target.cardRect.width.toFixed(2)}px`;
          expandedBody.style.height = `${Math.max(
            0,
            config.target.cardRect.height - config.target.coverRect.height
          ).toFixed(2)}px`;
        }
      }
    },
    []
  );

  // Start opening Fly-to-Center FLIP animation immediately on mount
  useLayoutEffect(() => {
    const handle = originHandleRef.current;
    hideCardElement(handle?.cardEl ?? null);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const target = computeStorePreviewTargetLayout(vw, vh);
    const timing = getStoreFlyTiming(vw, reducedMotion);

    currentProgressRef.current = 0;
    phaseRef.current = 'opening';
    onPhaseChangeRef.current?.('opening');

    setFlightConfig({
      mode: 'open',
      origin: handle?.origin ?? null,
      target,
      startProgress: 0,
      endProgress: 1,
      durationMs: timing.openDurationMs,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run 60fps FLIP rAF loop whenever flightConfig is active
  useLayoutEffect(() => {
    if (!flightConfig) return;

    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    const startFrame = computeStoreFlyFrame(
      flightConfig.origin,
      flightConfig.target,
      flightConfig.startProgress,
      reducedMotion
    );
    applyFrameToDOM(startFrame, flightConfig, flightConfig.startProgress);

    const startTime = performance.now();
    const duration = Math.max(16, flightConfig.durationMs);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, Math.max(0, elapsed / duration));
      const progress =
        flightConfig.startProgress +
        (flightConfig.endProgress - flightConfig.startProgress) * ratio;
      currentProgressRef.current = progress;

      const frame = computeStoreFlyFrame(
        flightConfig.origin,
        flightConfig.target,
        progress,
        reducedMotion
      );
      applyFrameToDOM(frame, flightConfig, progress);

      if (ratio < 1) {
        rafIdRef.current = window.requestAnimationFrame(step);
        return;
      }

      rafIdRef.current = null;
      if (flightConfig.mode === 'open') {
        phaseRef.current = 'open';
        setPhase('open');
        setFlightConfig(null);
        onPhaseChangeRef.current?.('open');
        window.requestAnimationFrame(() => {
          closeBtnRef.current?.focus({ preventScroll: true });
        });
      } else {
        restoreHiddenCard();
        const trigger = originHandleRef.current?.triggerEl;
        if (trigger && trigger.isConnected) {
          window.requestAnimationFrame(() => {
            trigger.focus({ preventScroll: true });
          });
        }
        phaseRef.current = 'closed';
        onPhaseChangeRef.current?.('closed');
        onCloseCompleteRef.current();
      }
    };

    rafIdRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [flightConfig, reducedMotion, applyFrameToDOM, restoreHiddenCard]);

  const triggerClose = useCallback(() => {
    if (phaseRef.current === 'closing') return;

    const startProgress =
      phaseRef.current === 'opening' ? Math.max(0.05, currentProgressRef.current) : 1;

    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const target = computeStorePreviewTargetLayout(vw, vh);

    // Re-measure the original card's CURRENT live viewport coordinates on close
    const dest = resolveStoreCardReturnDestination({
      handle: originHandleRef.current,
      storeId: store.id,
    });

    const timing = getStoreFlyTiming(vw, reducedMotion);

    if (dest) {
      hideCardElement(dest.cardEl);
    } else {
      restoreHiddenCard();
    }

    phaseRef.current = 'closing';
    setPhase('closing');
    onPhaseChangeRef.current?.('closing');

    const baseDuration = dest
      ? timing.closeDurationMs
      : Math.min(timing.closeDurationMs, reducedMotion ? 140 : 230);

    setFlightConfig({
      mode: dest ? 'close-to-card' : 'close-fade',
      origin: dest ? dest.origin : null,
      target,
      startProgress,
      endProgress: 0,
      durationMs: Math.max(120, Math.round(baseDuration * startProgress)),
    });
  }, [store.id, reducedMotion, hideCardElement, restoreHiddenCard]);

  // Escape key closes cleanly via Return-to-Origin
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerClose]);

  const handleOpenFullStore = () => {
    const cardEl = originHandleRef.current?.cardEl ?? null;
    restoreHiddenCard();
    phaseRef.current = 'closed';
    onPhaseChangeRef.current?.('closed');
    onCloseCompleteRef.current();
    onOpenFullStorefront(store, cardEl);
  };

  const handleOpenProduct = (product: Product) => {
    restoreHiddenCard();
    phaseRef.current = 'closed';
    onPhaseChangeRef.current?.('closed');
    onCloseCompleteRef.current();
    onSelectProduct(product);
  };

  const renderCoverContents = () => (
    <>
      <Image
        src={coverImage}
        alt={store.name[language]}
        fill
        sizes="(max-width: 768px) 95vw, 860px"
        className="object-cover"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

      {/* Store Identity Anchored Over Cover */}
      <div className="absolute bottom-3.5 inset-x-4 sm:bottom-4 sm:inset-x-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 text-[#FAF4EC]">
        <div className="min-w-0 flex items-center gap-3">
          {store.logoUrl ? (
            <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-white/75 bg-black/25 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={store.logoUrl}
                alt={store.name[language]}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </span>
          ) : (
            <span
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/60 flex items-center justify-center font-display text-sm sm:text-base font-semibold text-[#FAF4EC] shrink-0"
              style={{ backgroundColor: store.accentColor }}
            >
              {profile?.monogram ?? store.name[language].slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            {profile?.heritageOrigin && (
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#FAF4EC]/80 truncate">
                {profile.heritageOrigin[language]}
              </p>
            )}
            <h3 className="font-display text-xl sm:text-3xl font-semibold leading-tight truncate">
              <AtelierProximityText className="truncate">{store.name[language]}</AtelierProximityText>
            </h3>
            <p className="text-xs sm:text-sm text-[#FAF4EC]/85 truncate mt-0.5">
              {store.tagline[language]}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[#FAF4EC] self-start sm:self-end ps-13 sm:ps-0">
          <Star className="w-3.5 h-3.5 fill-[#E8B9C8] text-[#E8B9C8]" />
          <span>{store.rating.toFixed(1)}</span>
          <span className="text-[#FAF4EC]/60" aria-hidden="true">
            ·
          </span>
          <span>
            {storeProductsCount} {t.home.storesStripProductsCount}
          </span>
        </div>
      </div>
    </>
  );

  const renderExpandedDetails = () => (
    <div className="p-5 sm:p-6 space-y-4">
      {/* Editorial Store Summary & Brand Story */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          {profile?.fashionCategory && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-accent)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {profile.fashionCategory[language]}
            </p>
          )}
          <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed line-clamp-3">
            {profile?.brandStory?.[language] ?? store.description[language]}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenFullStore}
          data-testid="store-preview-open-full-btn"
          className="shrink-0 h-10 sm:h-11 px-5 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] active:bg-[var(--color-button-primary-active)] text-[var(--color-button-primary-text)] text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-[var(--shadow-sm)] transition-colors cursor-pointer"
        >
          <StoreIcon className="w-4 h-4" />
          <span>{t.home.storesStripExploreBtn}</span>
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </button>
      </div>

      {/* Concise Store Policies */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-4 py-2.5 flex items-start gap-2.5">
          <Truck className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {t.home.storesStripShippingLabel}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5 line-clamp-2">
              {store.shippingPolicy[language]}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-4 py-2.5 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {t.home.storesStripReturnLabel}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5 line-clamp-2">
              {store.returnPolicy[language]}
            </p>
          </div>
        </div>
      </div>

      {/* Curated Store Pieces Preview */}
      {highlightProducts.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-lg font-semibold text-[var(--color-text-primary)]">
              <AtelierProximityText>{t.home.storesStripSignaturePieces}</AtelierProximityText>
            </h4>
            <span className="text-xs text-[var(--color-text-muted)] tabular-nums">
              {store.followers.toLocaleString()} {t.stores.followersCount}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {highlightProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenProduct(item)}
                className="group text-start rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden hover:border-[var(--color-brand-accent)]/40 hover:shadow-[var(--shadow-sm)] transition-all cursor-pointer"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-muted)]">
                  <Image
                    src={item.customImageUrl || PRODUCT_IMAGES[item.imageKey]}
                    alt={item.name[language]}
                    fill
                    sizes="180px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-2.5 space-y-0.5">
                  <p className="text-xs font-medium text-[var(--color-text-primary)] truncate">
                    {item.name[language]}
                  </p>
                  <p className="text-xs font-semibold tabular-nums text-[var(--color-text-accent)]">
                    ${item.price.toFixed(2)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const isAnimating = phase === 'opening' || phase === 'closing';

  return (
    <div
      data-testid="store-fly-preview-root"
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label={store.name[language]}
    >
      {/* Smooth Dimmed Backdrop */}
      <div
        ref={backdropRef}
        data-testid="store-fly-backdrop"
        onClick={phase === 'open' ? triggerClose : undefined}
        style={{ opacity: phase === 'open' ? 1 : undefined }}
        className="fixed inset-0 z-[70] bg-[var(--color-overlay)] backdrop-blur-md"
      />

      {/* Active Centered Interactive Store Preview when Open */}
      {phase === 'open' && (
        <div
          data-testid="store-fly-centered-panel"
          style={{
            left: `${targetLayout.cardRect.left}px`,
            top: `${targetLayout.cardRect.top}px`,
            width: `${targetLayout.cardRect.width}px`,
            height: `${targetLayout.cardRect.height}px`,
            borderRadius: `${targetLayout.cardRadius}px`,
          }}
          className="fixed z-[72] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col"
        >
          <div
            style={{ height: `${targetLayout.coverRect.height}px` }}
            className="relative w-full shrink-0 overflow-hidden"
          >
            {renderCoverContents()}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={triggerClose}
              aria-label={t.home.storesStripCloseAria}
              data-testid="store-preview-close-btn"
              className="absolute top-4 end-4 z-10 w-10 h-10 rounded-full bg-black/45 hover:bg-black/65 text-[#FAF4EC] border border-white/25 backdrop-blur-sm inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain">
            {renderExpandedDetails()}
          </div>
        </div>
      )}

      {/* Single 60fps FLIP Shell During Opening (Origin -> Center) & Closing (Center -> Origin) */}
      {isAnimating && (
        <div
          ref={animShellRef}
          data-testid="store-fly-anim-shell"
          className="fixed top-0 left-0 z-[72] overflow-hidden bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] pointer-events-none will-change-transform"
        >
          {/* Morphing Cover Image + Store Identity */}
          <div
            ref={animCoverBoxRef}
            className="absolute top-0 left-0 overflow-hidden bg-[var(--color-surface-muted)]"
          >
            {renderCoverContents()}
          </div>

          {/* Compact Card Footer Crossfade */}
          <div
            ref={animCardChromeRef}
            className="absolute top-0 left-0 w-full px-5 py-4 space-y-2"
          >
            <p className="text-xs font-medium text-[var(--color-text-accent)] truncate">
              {profile?.fashionCategory[language] ?? store.tagline[language]}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)] line-clamp-2">
              {store.description[language]}
            </p>
          </div>

          {/* Expanded Preview Body Crossfade */}
          <div
            ref={animExpandedBodyRef}
            className="absolute top-0 left-0 overflow-hidden bg-[var(--color-modal)]"
          >
            {renderExpandedDetails()}
          </div>
        </div>
      )}
    </div>
  );
}

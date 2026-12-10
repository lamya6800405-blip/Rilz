'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AtelierProximityText } from './AtelierProximityText';
import {
  ArrowLeft,
  Check,
  Heart,
  ShoppingBag,
  Sparkles,
  Star,
  Store as StoreIcon,
  X,
} from 'lucide-react';
import type {
  AddToCartFlyMeta,
  CartItem,
  CustomerFitProfile,
  Language,
  Product,
  RestockSubscription,
  Store,
  UserAccount,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES, STORE_EDITORIAL_IMAGES } from '@/lib/media';
import {
  analyzeProductAvailability,
  getColorOptionStatus,
  getSizeOptionStatus,
  pickInitialAvailableVariant,
} from '@/lib/variant-availability';
import {
  computeExpansionFrame,
  computeFallbackTargetLayout,
  getExpansionTiming,
  parsePixelRadius,
  type ExpansionPhase,
  type InterpolatedExpansionFrame,
  type ProductDetailOrigin,
  type ProductDetailTargetLayout,
} from '@/lib/product-expansion';
import {
  resolveReturnCardDestination,
  type CapturedProductCardHandle,
} from '@/lib/capture-card-origin';
import {
  LuxuryAvailabilityNotice,
  type RestockRegisterResult,
} from './LuxuryAvailabilityNotice';
import {
  hasSavedFitMeasurements,
  recommendProductFit,
} from '@/lib/smart-fit';
import {
  computeDiscountPercent,
  getLocalizedProductMaterialSummary,
  getMaterialDescriptor,
  getProductTypeDescriptor,
  getSoleMaterialDescriptor,
  requiresSoleMaterial,
} from '@/lib/marketplace-taxonomy';
import { SmartFitAdvisorPanel } from './SmartFitAdvisorPanel';

interface ProductDetailModalProps {
  product: Product | null;
  store: Store | undefined;
  catalogProducts: readonly Product[];
  cart: readonly CartItem[];
  language: Language;
  t: Translations;
  isFavorite: boolean;
  user: UserAccount;
  restockSubscriptions: readonly RestockSubscription[];
  reducedMotion?: boolean;
  initialColor?: string;
  initialSize?: string;
  originHandle?: CapturedProductCardHandle | null;
  externalCloseSignal?: number;
  onPhaseChange?: (phase: ExpansionPhase) => void;
  onClose: (opts?: { immediate?: boolean; fromPopState?: boolean }) => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (
    productId: string,
    color: string,
    size: string,
    meta?: AddToCartFlyMeta
  ) => void;
  onOpenStore: (store: Store) => void;
  onRegisterRestock: (payload: {
    productId: string;
    color: string;
    size: string;
    email: string;
  }) => RestockRegisterResult;
  onPromptSignIn: () => void;
  onSwitchProduct: (product: Product, color?: string, size?: string) => void;
  customerFitProfile?: CustomerFitProfile | null;
  sessionFitProfile?: Partial<CustomerFitProfile> | null;
  onSaveFitProfile?: (profile: CustomerFitProfile) => void;
  onUpdateSessionFitProfile?: (profile: Partial<CustomerFitProfile>) => void;
  onClearFitProfile?: () => void;
}

interface ActiveFlightConfig {
  mode: 'open' | 'close-to-card' | 'close-fade';
  origin: ProductDetailOrigin | null;
  target: ProductDetailTargetLayout;
  detailBoxWidth: number;
  detailBoxHeight: number;
  isRtl: boolean;
  startProgress: number;
  endProgress: number;
  durationMs: number;
  startingImageSrc: string;
  returnImageSrc: string;
}

export function ProductDetailModal({
  product,
  store,
  catalogProducts,
  cart,
  language,
  t,
  isFavorite,
  user,
  restockSubscriptions,
  reducedMotion = false,
  initialColor,
  initialSize,
  originHandle = null,
  externalCloseSignal = 0,
  onPhaseChange,
  onClose,
  onToggleFavorite,
  onAddToCart,
  onOpenStore,
  onRegisterRestock,
  onPromptSignIn,
  onSwitchProduct,
  customerFitProfile = null,
  sessionFitProfile = null,
  onSaveFitProfile,
  onUpdateSessionFitProfile,
  onClearFitProfile,
}: ProductDetailModalProps) {
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!isClient || !product || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <ProductDetailExpansionSession
      product={product}
      store={store}
      catalogProducts={catalogProducts}
      cart={cart}
      language={language}
      t={t}
      isFavorite={isFavorite}
      user={user}
      restockSubscriptions={restockSubscriptions}
      reducedMotion={reducedMotion}
      initialColor={initialColor}
      initialSize={initialSize}
      originHandle={originHandle}
      externalCloseSignal={externalCloseSignal}
      onPhaseChange={onPhaseChange}
      onClose={onClose}
      onToggleFavorite={onToggleFavorite}
      onAddToCart={onAddToCart}
      onOpenStore={onOpenStore}
      onRegisterRestock={onRegisterRestock}
      onPromptSignIn={onPromptSignIn}
      onSwitchProduct={onSwitchProduct}
      customerFitProfile={customerFitProfile}
      sessionFitProfile={sessionFitProfile}
      onSaveFitProfile={onSaveFitProfile}
      onUpdateSessionFitProfile={onUpdateSessionFitProfile}
      onClearFitProfile={onClearFitProfile}
    />,
    document.body
  );
}

type SessionProps = Omit<ProductDetailModalProps, 'product'> & { product: Product };

function ProductDetailExpansionSession({
  product,
  store,
  catalogProducts,
  cart,
  language,
  t,
  isFavorite,
  user,
  restockSubscriptions,
  reducedMotion = false,
  initialColor,
  initialSize,
  originHandle = null,
  externalCloseSignal = 0,
  onPhaseChange,
  onClose,
  onToggleFavorite,
  onAddToCart,
  onOpenStore,
  onRegisterRestock,
  onPromptSignIn,
  onSwitchProduct,
  customerFitProfile = null,
  sessionFitProfile = null,
  onSaveFitProfile,
  onUpdateSessionFitProfile,
  onClearFitProfile,
}: SessionProps) {
  const initialVariant = useMemo(
    () => pickInitialAvailableVariant(product, initialColor, initialSize, cart),
    [product, initialColor, initialSize, cart]
  );

  const [variantState, setVariantState] = useState<{
    productId: string;
    initColor?: string;
    initSize?: string;
    color: string;
    size: string;
    tryOn: boolean;
  }>(() => ({
    productId: product.id,
    initColor: initialColor,
    initSize: initialSize,
    color: initialVariant.color,
    size: initialVariant.size,
    tryOn: false,
  }));

  // Reset variant selections cleanly when switching products via masa recommendations
  const isVariantSynced =
    variantState.productId === product.id &&
    variantState.initColor === initialColor &&
    variantState.initSize === initialSize;

  const selectedColor = isVariantSynced ? variantState.color : initialVariant.color;
  const selectedSize = isVariantSynced ? variantState.size : initialVariant.size;
  const tryOnPreview = isVariantSynced ? variantState.tryOn : false;

  const setSelectedColor = (color: string) =>
    setVariantState({
      productId: product.id,
      initColor: initialColor,
      initSize: initialSize,
      color,
      size: selectedSize,
      tryOn: tryOnPreview,
    });

  const setSelectedSize = (size: string) =>
    setVariantState({
      productId: product.id,
      initColor: initialColor,
      initSize: initialSize,
      color: selectedColor,
      size,
      tryOn: tryOnPreview,
    });

  const setTryOnPreview = (updater: (prev: boolean) => boolean) =>
    setVariantState({
      productId: product.id,
      initColor: initialColor,
      initSize: initialSize,
      color: selectedColor,
      size: selectedSize,
      tryOn: updater(tryOnPreview),
    });

  const [addedFeedback, setAddedFeedback] = useState(false);
  const [phase, setPhase] = useState<ExpansionPhase>('opening');
  const [flightConfig, setFlightConfig] = useState<ActiveFlightConfig | null>(null);

  const phaseRef = useRef<ExpansionPhase>('opening');
  const currentProgressRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const targetLayoutRef = useRef<ProductDetailTargetLayout | null>(null);
  const detailColumnDimsRef = useRef<{ width: number; height: number }>({
    width: 448,
    height: 520,
  });

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const detailColumnRef = useRef<HTMLDivElement | null>(null);

  const animShellRef = useRef<HTMLDivElement | null>(null);
  const animImageBoxRef = useRef<HTMLDivElement | null>(null);
  const animReturnOverlayImgRef = useRef<HTMLImageElement | null>(null);
  const animGhostRef = useRef<HTMLDivElement | null>(null);
  const animDetailPreviewRef = useRef<HTMLDivElement | null>(null);

  const hiddenCardElRef = useRef<HTMLElement | null>(null);
  const closeFromPopStateRef = useRef(false);
  const onPhaseChangeRef = useRef(onPhaseChange);
  const onCloseRef = useRef(onClose);
  const originHandleRef = useRef(originHandle);
  const lastExternalSignalRef = useRef(externalCloseSignal);

  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
    onCloseRef.current = onClose;
    originHandleRef.current = originHandle;
  }, [onPhaseChange, onClose, originHandle]);

  const activeColor = product.colors.includes(selectedColor)
    ? selectedColor
    : initialVariant.color;
  const activeSize = product.sizes.includes(selectedSize)
    ? selectedSize
    : initialVariant.size;

  const analysis = analyzeProductAvailability(product, activeColor, activeSize, cart);
  const variantImageSrc =
    STORE_EDITORIAL_IMAGES[analysis.effectiveImageKey] ?? PRODUCT_IMAGES[product.imageKey];
  const currentDetailImgSrc = analysis.effectiveCustomImageUrl || variantImageSrc.src;
  const availabilityCopy = t.productModal.availability;

  const categoryHint =
    product.womensCategory === 'hijabs'
      ? 'hijabs'
      : product.accessoryCategory === 'shoes'
      ? 'shoes'
      : product.accessoryCategory === 'bags'
      ? 'bags'
      : undefined;
  const typeDescriptor = getProductTypeDescriptor(product.productTypeId);
  const primaryMaterialDesc = getMaterialDescriptor(product.materialId, categoryHint);
  const materialSummary = getLocalizedProductMaterialSummary(product, language);
  const soleDescriptor =
    requiresSoleMaterial(product.department, product.accessoryCategory) && product.soleMaterialId
      ? getSoleMaterialDescriptor(product.soleMaterialId)
      : null;
  const discountPercent = computeDiscountPercent(analysis.effectivePrice, product.originalPrice);

  const [smartFitOpen, setSmartFitOpen] = useState(false);
  const [localSessionFitProfile, setLocalSessionFitProfile] =
    useState<Partial<CustomerFitProfile> | null>(null);
  const smartFitContainerRef = useRef<HTMLDivElement | null>(null);

  const effectiveSessionProfile = sessionFitProfile ?? localSessionFitProfile;
  const effectiveFitProfile = hasSavedFitMeasurements(customerFitProfile)
    ? customerFitProfile
    : effectiveSessionProfile;

  const smartFitRecommendation = useMemo(
    () =>
      recommendProductFit({
        product,
        store,
        profile: effectiveFitProfile,
        selectedColor: activeColor,
        cart,
      }),
    [product, store, effectiveFitProfile, activeColor, cart]
  );

  const handleRevealSmartFit = () => {
    setSmartFitOpen(true);
    window.requestAnimationFrame(() => {
      smartFitContainerRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    });
  };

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

  // Lock background page scroll (and StorefrontModal scroll if open beneath) without altering scrollY
  useEffect(() => {
    const docEl = document.documentElement;
    const scrollbarWidth = window.innerWidth - docEl.clientWidth;
    const prevOverflow = docEl.style.overflow;
    const prevPaddingRight = docEl.style.paddingRight;

    docEl.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      docEl.style.paddingRight = `${scrollbarWidth}px`;
    }

    const storefrontScrollEl = (document.querySelector(
      '[data-testid="storefront-modal-scroll"]'
    ) ??
      document.querySelector(
        '[data-testid="storefront-modal-backdrop"]'
      )) as HTMLElement | null;
    const prevStorefrontOverflow = storefrontScrollEl
      ? storefrontScrollEl.style.overflowY
      : '';
    if (storefrontScrollEl) {
      storefrontScrollEl.style.overflowY = 'hidden';
    }

    return () => {
      docEl.style.overflow = prevOverflow;
      docEl.style.paddingRight = prevPaddingRight;
      if (storefrontScrollEl && storefrontScrollEl.isConnected) {
        storefrontScrollEl.style.overflowY = prevStorefrontOverflow;
      }
      restoreHiddenCard();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [restoreHiddenCard]);

  // Apply interpolated FLIP frame directly to DOM refs at 60fps
  const applyFrameToDOM = useCallback(
    (
      frame: InterpolatedExpansionFrame,
      config: ActiveFlightConfig,
      rawProgress: number
    ) => {
      const shell = animShellRef.current;
      const imgBox = animImageBoxRef.current;
      const ghost = animGhostRef.current;
      const detail = animDetailPreviewRef.current;
      const backdrop = backdropRef.current;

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

      if (imgBox) {
        if (config.mode === 'close-fade') {
          const relLeft = config.target.imageRect.left - config.target.cardRect.left;
          const relTop = config.target.imageRect.top - config.target.cardRect.top;
          imgBox.style.transform = `translate3d(${relLeft.toFixed(2)}px, ${relTop.toFixed(
            2
          )}px, 0)`;
          imgBox.style.width = `${config.target.imageRect.width.toFixed(2)}px`;
          imgBox.style.height = `${config.target.imageRect.height.toFixed(2)}px`;
          imgBox.style.borderTopLeftRadius = `${config.target.imageTopRadius.toFixed(2)}px`;
          imgBox.style.borderTopRightRadius = `${config.target.imageTopRadius.toFixed(2)}px`;
          imgBox.style.borderBottomLeftRadius = `${config.target.imageBottomRadius.toFixed(2)}px`;
          imgBox.style.borderBottomRightRadius = `${config.target.imageBottomRadius.toFixed(2)}px`;
        } else {
          imgBox.style.transform = `translate3d(${frame.imageRelativeRect.left.toFixed(
            2
          )}px, ${frame.imageRelativeRect.top.toFixed(2)}px, 0)`;
          imgBox.style.width = `${frame.imageRelativeRect.width.toFixed(2)}px`;
          imgBox.style.height = `${frame.imageRelativeRect.height.toFixed(2)}px`;
          imgBox.style.borderTopLeftRadius = `${frame.imageTopRadius.toFixed(2)}px`;
          imgBox.style.borderTopRightRadius = `${frame.imageTopRadius.toFixed(2)}px`;
          imgBox.style.borderBottomLeftRadius = `${frame.imageBottomRadius.toFixed(2)}px`;
          imgBox.style.borderBottomRightRadius = `${frame.imageBottomRadius.toFixed(2)}px`;
        }
      }

      if (animReturnOverlayImgRef.current) {
        if (config.mode === 'close-to-card' && config.startingImageSrc !== config.returnImageSrc) {
          const crossfade = Math.max(0, Math.min(1, (0.65 - rawProgress) / 0.5));
          animReturnOverlayImgRef.current.style.opacity = crossfade.toFixed(3);
        } else {
          animReturnOverlayImgRef.current.style.opacity = '0';
        }
      }

      if (ghost) {
        if (config.mode === 'close-fade') {
          ghost.style.opacity = '0';
        } else {
          ghost.style.opacity = frame.ghostOpacity.toFixed(3);
          ghost.style.transform = `translate3d(0, ${(
            frame.imageRelativeRect.top + frame.imageRelativeRect.height
          ).toFixed(2)}px, 0)`;
        }
      }

      if (detail) {
        if (config.mode === 'close-fade') {
          detail.style.opacity = Math.max(0, Math.min(1, rawProgress)).toFixed(3);
        } else {
          detail.style.opacity = frame.detailOpacity.toFixed(3);
          const isDesktop = config.target.cardRect.width >= 680;
          if (isDesktop) {
            const detailLeft = config.isRtl
              ? 0
              : frame.imageRelativeRect.left + frame.imageRelativeRect.width;
            detail.style.transform = `translate3d(${detailLeft.toFixed(
              2
            )}px, ${frame.detailTranslateY.toFixed(2)}px, 0)`;
            detail.style.width = `${config.detailBoxWidth.toFixed(2)}px`;
          } else {
            const detailTop =
              frame.imageRelativeRect.top +
              frame.imageRelativeRect.height +
              frame.detailTranslateY;
            detail.style.transform = `translate3d(0px, ${detailTop.toFixed(2)}px, 0)`;
            detail.style.width = `${frame.cardRect.width.toFixed(2)}px`;
          }
        }
      }
    },
    []
  );

  const measureCurrentTargetLayout = useCallback((): {
    target: ProductDetailTargetLayout;
    detailWidth: number;
    detailHeight: number;
    isRtl: boolean;
  } => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isRtl = document.documentElement.dir === 'rtl';
    const panelEl = panelRef.current;
    const imgEl = imageContainerRef.current;
    const detailEl = detailColumnRef.current;

    if (!panelEl || !imgEl) {
      const fallback = computeFallbackTargetLayout(vw, vh);
      return {
        target: fallback,
        detailWidth: vw >= 768 ? Math.round(fallback.cardRect.width / 2) : fallback.cardRect.width,
        detailHeight: fallback.cardRect.height,
        isRtl,
      };
    }

    const pRect = panelEl.getBoundingClientRect();
    const iRect = imgEl.getBoundingClientRect();
    const dRect = detailEl?.getBoundingClientRect();
    const panelStyle = window.getComputedStyle(panelEl);
    const cardRadius = parsePixelRadius(panelStyle.borderTopLeftRadius, vw >= 768 ? 32 : 26);

    if (pRect.width <= 0 || pRect.height <= 0 || iRect.width <= 0 || iRect.height <= 0) {
      const fallback = computeFallbackTargetLayout(vw, vh);
      return {
        target: fallback,
        detailWidth: vw >= 768 ? Math.round(fallback.cardRect.width / 2) : fallback.cardRect.width,
        detailHeight: fallback.cardRect.height,
        isRtl,
      };
    }

    const isDesktop = vw >= 768;
    return {
      target: {
        cardRect: {
          left: pRect.left,
          top: pRect.top,
          width: pRect.width,
          height: pRect.height,
        },
        imageRect: {
          left: iRect.left,
          top: iRect.top,
          width: iRect.width,
          height: iRect.height,
        },
        cardRadius,
        imageTopRadius: cardRadius,
        imageBottomRadius: isDesktop ? cardRadius : 0,
      },
      detailWidth: dRect && dRect.width > 0 ? dRect.width : Math.round(pRect.width / 2),
      detailHeight: dRect && dRect.height > 0 ? dRect.height : pRect.height,
      isRtl,
    };
  }, []);

  // Launch Opening FLIP animation on initial mount
  useLayoutEffect(() => {
    const measured = measureCurrentTargetLayout();
    targetLayoutRef.current = measured.target;
    detailColumnDimsRef.current = {
      width: measured.detailWidth,
      height: measured.detailHeight,
    };

    const handle = originHandleRef.current;
    hideCardElement(handle?.cardEl ?? null);

    const timing = getExpansionTiming(window.innerWidth, reducedMotion);
    const origin = handle?.origin ?? null;
    currentProgressRef.current = 0;
    phaseRef.current = 'opening';
    onPhaseChangeRef.current?.('opening');

    setFlightConfig({
      mode: 'open',
      origin,
      target: measured.target,
      detailBoxWidth: measured.detailWidth,
      detailBoxHeight: measured.detailHeight,
      isRtl: measured.isRtl,
      startProgress: 0,
      endProgress: 1,
      durationMs: timing.openDurationMs,
      startingImageSrc: origin?.imageSrc || currentDetailImgSrc,
      returnImageSrc: origin?.imageSrc || currentDetailImgSrc,
    });
    // Only run once per modal session mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Run rAF loop whenever flightConfig updates
  useLayoutEffect(() => {
    if (!flightConfig) return;

    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    // Paint initial frame synchronously before browser paints
    const startFrame = computeExpansionFrame(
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

      const frame = computeExpansionFrame(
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
      } else {
        restoreHiddenCard();
        const trigger = originHandleRef.current?.triggerEl;
        if (trigger && trigger.isConnected) {
          window.requestAnimationFrame(() => {
            trigger.focus({ preventScroll: true });
          });
        }
        onCloseRef.current({
          immediate: false,
          fromPopState: closeFromPopStateRef.current,
        });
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

  const triggerClose = useCallback(
    (opts?: { fromPopState?: boolean }) => {
      if (phaseRef.current === 'closing') return;

      closeFromPopStateRef.current = Boolean(opts?.fromPopState);
      const startProgress =
        phaseRef.current === 'opening' ? Math.max(0.05, currentProgressRef.current) : 1;

      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }

      const measured = measureCurrentTargetLayout();
      targetLayoutRef.current = measured.target;

      const dest = resolveReturnCardDestination({
        handle: originHandleRef.current,
        currentProductId: product.id,
      });

      const timing = getExpansionTiming(window.innerWidth, reducedMotion);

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
        : Math.min(timing.closeDurationMs, reducedMotion ? 140 : 250);

      const liveImgEl = imageContainerRef.current?.querySelector(
        `img[data-fly-product-id="${product.id}"]`
      ) as HTMLImageElement | null;
      const liveStartingSrc =
        (liveImgEl &&
          liveImgEl.complete &&
          liveImgEl.naturalWidth > 0 &&
          (liveImgEl.currentSrc || liveImgEl.src)) ||
        (activeColor === initialVariant.color
          ? originHandleRef.current?.origin.imageSrc
          : undefined) ||
        currentDetailImgSrc;

      setFlightConfig({
        mode: dest ? 'close-to-card' : 'close-fade',
        origin: dest ? dest.origin : null,
        target: measured.target,
        detailBoxWidth: measured.detailWidth,
        detailBoxHeight: measured.detailHeight,
        isRtl: measured.isRtl,
        startProgress,
        endProgress: 0,
        durationMs: Math.max(120, Math.round(baseDuration * startProgress)),
        startingImageSrc: liveStartingSrc,
        returnImageSrc: dest?.origin.imageSrc ?? liveStartingSrc,
      });
    },
    [
      measureCurrentTargetLayout,
      product.id,
      reducedMotion,
      hideCardElement,
      restoreHiddenCard,
      currentDetailImgSrc,
      activeColor,
      initialVariant.color,
    ]
  );

  // Trigger animated close when RilzApp intercepts browser Back navigation (popstate)
  useEffect(() => {
    if (externalCloseSignal !== lastExternalSignalRef.current) {
      lastExternalSignalRef.current = externalCloseSignal;
      queueMicrotask(() => {
        triggerClose({ fromPopState: true });
      });
    }
  }, [externalCloseSignal, triggerClose]);

  // Handle Escape key cleanly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose({ fromPopState: false });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerClose]);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!analysis.isSelectedAvailable) return;

    const container = imageContainerRef.current;
    const imgEl = container?.querySelector(
      `img[data-fly-product-id="${product.id}"]`
    ) as HTMLImageElement | null;
    const fallbackSrc = analysis.effectiveCustomImageUrl || variantImageSrc.src;
    const liveSrc =
      (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && (imgEl.currentSrc || imgEl.src)) ||
      imgEl?.currentSrc ||
      fallbackSrc;

    onAddToCart(product.id, activeColor, activeSize, {
      productId: product.id,
      sourceEl: container ?? imgEl,
      sourceImgEl: imgEl,
      imageSrc: liveSrc,
      fallbackSrc,
      imageFit: 'cover',
      alt: product.name[language],
      price: analysis.effectivePrice,
      image: fallbackSrc,
      userTriggered: true,
      eventTimeStamp: e.timeStamp,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const isAnimating = phase === 'opening' || phase === 'closing';
  const activeOriginImage = originHandle?.origin.imageSrc;
  const shouldKeepBaseCardImageUnderlay =
    Boolean(activeOriginImage) && activeColor === initialVariant.color;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name[language]}
      data-testid="product-detail-modal"
      data-expansion-phase={phase}
      className="fixed inset-0 z-[60]"
    >
      {/* Subtle Dimmed Editorial Backdrop (keeps page recognizable behind expanded card) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        data-testid="product-detail-backdrop"
        onClick={() => {
          if (phaseRef.current !== 'open') return;
          triggerClose({ fromPopState: false });
        }}
        style={{ opacity: 0 }}
        className={`fixed inset-0 bg-[rgba(33,23,27,0.32)] dark:bg-[rgba(14,9,11,0.52)] backdrop-blur-[5px] ${
          isAnimating ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      />

      {/* Resting / Interactive Product Detail Presentation */}
      <div
        onClick={(e) => {
          if (phaseRef.current !== 'open') return;
          if (e.target === e.currentTarget) {
            triggerClose({ fromPopState: false });
          }
        }}
        className={`fixed inset-0 flex items-center justify-center p-2 sm:p-5 md:p-8 ${
          isAnimating ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        <div
          ref={panelRef}
          data-testid="product-detail-panel"
          style={{
            visibility: isAnimating ? 'hidden' : 'visible',
          }}
          className="relative w-full max-w-4xl max-h-[calc(100dvh-16px)] sm:max-h-[calc(100dvh-40px)] md:max-h-[min(90dvh,760px)] rounded-[26px] sm:rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-y-auto md:overflow-hidden"
        >
          {/* Clear Back & Close Controls */}
          <button
            type="button"
            onClick={() => triggerClose({ fromPopState: false })}
            data-testid="product-detail-back-btn"
            aria-label={t.common.back}
            className="absolute top-3.5 start-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)]/92 backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-text-primary)] px-3.5 py-2 text-xs font-semibold shadow-[var(--shadow-sm)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{t.common.back}</span>
          </button>

          <button
            type="button"
            onClick={() => triggerClose({ fromPopState: false })}
            data-testid="product-detail-close-btn"
            aria-label={t.common.close}
            className="absolute top-3.5 end-3.5 z-20 rounded-full bg-[var(--color-surface)]/92 backdrop-blur-sm border border-[var(--color-border)] text-[var(--color-text-primary)] p-2.5 shadow-[var(--shadow-sm)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left Studio Imagery (untinted photography, zero-flicker continuity) */}
            <div
              ref={imageContainerRef}
              data-testid="product-detail-image-frame"
              className="relative h-[268px] sm:h-[360px] md:h-auto md:min-h-[520px] bg-[var(--color-background-secondary)] overflow-hidden"
            >
              {shouldKeepBaseCardImageUnderlay && activeOriginImage && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeOriginImage}
                  alt=""
                  aria-hidden="true"
                  decoding="sync"
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                  referrerPolicy="no-referrer"
                />
              )}
              {analysis.effectiveCustomImageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={analysis.effectiveCustomImageUrl}
                  alt={product.name[language]}
                  data-fly-product-id={product.id}
                  decoding="sync"
                  className={`relative z-[1] w-full h-full object-cover object-center transition-transform duration-500 ${
                    tryOnPreview ? 'scale-[1.03] saturate-110' : ''
                  }`}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Image
                  src={variantImageSrc}
                  alt={`${product.name[language]} (${activeColor})`}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  data-fly-product-id={product.id}
                  className={`relative z-[1] object-cover object-center transition-transform duration-500 ${
                    tryOnPreview ? 'scale-[1.03] saturate-110' : ''
                  }`}
                  referrerPolicy="no-referrer"
                />
              )}
              {tryOnPreview && (
                <div className="absolute inset-x-4 bottom-4 z-10 rounded-[22px] bg-[var(--color-surface)]/95 border border-[var(--color-brand-secondary)] p-3 text-xs text-[var(--color-text-primary)] shadow-[var(--shadow-md)]">
                  <p className="font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                    {t.productModal.tryOnActive} ({activeColor} · {activeSize})
                  </p>
                  <p className="text-[var(--color-text-secondary)] mt-0.5">
                    {t.productModal.tryOnDesc}
                  </p>
                </div>
              )}
            </div>

            {/* Right Contiguous Purchase Module */}
            <div
              ref={detailColumnRef}
              className="flex flex-col justify-between p-5 sm:p-8 gap-5 md:max-h-[min(90dvh,760px)] md:overflow-y-auto"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 md:pe-10">
                  <div className="flex flex-wrap items-center gap-2">
                    {store ? (
                      <button
                        type="button"
                        onClick={() => {
                          restoreHiddenCard();
                          onClose({ immediate: true });
                          onOpenStore(store);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3.5 py-1 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                      >
                        <StoreIcon className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                        {product.storeName}
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                        {product.storeName}
                      </span>
                    )}

                    {product.rating > 0 && (
                      <span
                        data-testid="detail-product-rating"
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--color-background-secondary)]/80 border border-[var(--color-border-subtle)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--color-text-primary)]"
                      >
                        <Star className="w-3.5 h-3.5 fill-[var(--color-brand-secondary)] text-[var(--color-text-accent)]" />
                        {product.rating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  <span
                    data-testid="detail-variant-stock"
                    className="text-xs font-medium text-[var(--color-text-muted)] tabular-nums"
                  >
                    {analysis.selectedVariantStock > 0
                      ? `${analysis.selectedVariantStock} ${t.productModal.inStock}`
                      : availabilityCopy.outOfStockBadge}
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
                    <AtelierProximityText>{product.name[language]}</AtelierProximityText>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {product.description[language]}
                  </p>
                </div>

                <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                  <span
                    data-testid="detail-variant-price"
                    className="text-2xl font-bold text-[var(--color-text-accent)]"
                  >
                    {t.common.currency}
                    {analysis.effectivePrice}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm line-through text-[var(--color-text-muted)]">
                      {t.common.currency}
                      {product.originalPrice}
                    </span>
                  )}
                  {discountPercent !== null && (
                    <span
                      data-testid="detail-discount-label"
                      className="text-xs font-semibold text-[var(--color-text-accent)]"
                    >
                      -{discountPercent}% {t.productModal.discountOff}
                    </span>
                  )}
                </div>

                {/* Color Selection */}
                <div>
                  <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-2">
                    {t.productModal.selectColor}:{' '}
                    <span className="font-normal text-[var(--color-text-secondary)]">
                      {activeColor}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label={t.productModal.selectColor}>
                    {product.colors.map((c) => {
                      const colorStatus = getColorOptionStatus(product, c, activeSize, cart);
                      const isSelected = activeColor === c;
                      const isColorGloballyOut = !colorStatus.hasAnyInStock;
                      const optionLabel = isColorGloballyOut
                        ? `${c} — ${availabilityCopy.unavailableOptionHint}`
                        : c;

                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setSelectedColor(c)}
                          aria-pressed={isSelected}
                          aria-label={optionLabel}
                          data-available={colorStatus.hasAnyInStock ? 'true' : 'false'}
                          data-testid={`detail-color-${c}`}
                          className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            isSelected && isColorGloballyOut
                              ? 'bg-[#FBF6F5] dark:bg-[#332329] text-[#6B2D3C] dark:text-[#DF9EB1] border border-[rgba(107,45,60,0.5)] dark:border-[rgba(223,158,177,0.55)] bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(107,45,60,0.34)_50%,transparent_calc(50%+0.5px))] dark:bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(223,158,177,0.4)_50%,transparent_calc(50%+0.5px))]'
                              : isSelected
                              ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] font-semibold'
                              : isColorGloballyOut
                              ? 'bg-[var(--color-background-secondary)]/65 text-[var(--color-text-muted)] border border-[var(--color-border-subtle)] opacity-70 hover:opacity-95 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(107,45,60,0.28)_50%,transparent_calc(50%+0.5px))] dark:bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(223,158,177,0.34)_50%,transparent_calc(50%+0.5px))]'
                              : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Size Selection */}
                <div>
                  <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-2">
                    {t.productModal.selectSize}:{' '}
                    <span className="font-normal text-[var(--color-text-secondary)]">
                      {activeSize}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2" role="group" aria-label={t.productModal.selectSize}>
                    {product.sizes.map((s) => {
                      const sizeStatus = getSizeOptionStatus(product, s, activeColor, cart);
                      const isSelected = activeSize === s;
                      const isUnavailableInShade = !sizeStatus.isAvailableForSelectedColor;
                      const isMasaRecommended = smartFitRecommendation.recommendedSize === s;
                      const ariaSuffix = !sizeStatus.hasAnyInStock
                        ? ` — ${availabilityCopy.unavailableOptionHint}`
                        : isUnavailableInShade
                        ? ` — ${availabilityCopy.unavailableOptionShadeOnlyHint}`
                        : isMasaRecommended
                        ? ` — ${t.productModal.smartFit.quickIndicatorHighlightLabel}`
                        : '';

                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSelectedSize(s)}
                          aria-pressed={isSelected}
                          aria-label={`${s}${ariaSuffix}`}
                          data-available={sizeStatus.isAvailableForSelectedColor ? 'true' : 'false'}
                          data-globally-available={sizeStatus.hasAnyInStock ? 'true' : 'false'}
                          data-masa-recommended={isMasaRecommended ? 'true' : 'false'}
                          data-testid={`detail-size-${s}`}
                          className={`relative inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                            isSelected && isUnavailableInShade
                              ? 'bg-[#FBF6F5] dark:bg-[#332329] text-[#6B2D3C] dark:text-[#DF9EB1] border border-[rgba(107,45,60,0.5)] dark:border-[rgba(223,158,177,0.55)] bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(107,45,60,0.34)_50%,transparent_calc(50%+0.5px))] dark:bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(223,158,177,0.4)_50%,transparent_calc(50%+0.5px))]'
                              : isSelected && isMasaRecommended
                              ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] ring-1 ring-[var(--color-text-accent)]/60'
                              : isSelected
                              ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                              : isUnavailableInShade
                              ? 'bg-[var(--color-background-secondary)]/65 text-[var(--color-text-muted)] border border-[var(--color-border-subtle)] opacity-75 hover:opacity-100 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(107,45,60,0.28)_50%,transparent_calc(50%+0.5px))] dark:bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(223,158,177,0.34)_50%,transparent_calc(50%+0.5px))]'
                              : isMasaRecommended
                              ? 'bg-[var(--color-brand-secondary-soft)]/55 text-[var(--color-text-accent)] border border-[var(--color-text-accent)]/55 hover:bg-[var(--color-hover)]'
                              : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                          }`}
                        >
                          <span>{s}</span>
                          {isMasaRecommended && (
                            <Sparkles
                              className="w-2.5 h-2.5 text-[var(--color-text-accent)] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* MASA Smart Fit Trigger & Quick Clickable Recommendation Indicator */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        smartFitOpen ? setSmartFitOpen(false) : handleRevealSmartFit()
                      }
                      aria-expanded={smartFitOpen}
                      data-testid="smart-fit-trigger-btn"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--color-text-accent)]/35 bg-[var(--color-brand-secondary-soft)]/55 hover:bg-[var(--color-brand-secondary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.productModal.smartFit.triggerBtn}</span>
                    </button>

                    {smartFitRecommendation.recommendedSize && (
                      <button
                        type="button"
                        onClick={handleRevealSmartFit}
                        data-testid="smart-fit-quick-indicator"
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-text-accent)]/40 hover:text-[var(--color-text-primary)] transition-colors tabular-nums"
                      >
                        <span>
                          {t.productModal.smartFit.quickIndicatorPrefix}{' '}
                          <strong className="font-semibold text-[var(--color-text-accent)]">
                            {smartFitRecommendation.recommendedSize}
                          </strong>
                        </span>
                        {smartFitRecommendation.matchPercentage !== null && (
                          <span className="text-[10px] text-[var(--color-text-muted)]">
                            · {smartFitRecommendation.matchPercentage}%
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  <div ref={smartFitContainerRef}>
                    <SmartFitAdvisorPanel
                      key={product.id}
                      open={smartFitOpen}
                      product={product}
                      store={store}
                      selectedColor={activeColor}
                      selectedSize={activeSize}
                      language={language}
                      t={t}
                      reducedMotion={reducedMotion}
                      savedProfile={customerFitProfile}
                      sessionProfile={effectiveSessionProfile}
                      recommendation={smartFitRecommendation}
                      onSelectSize={(size) => setSelectedSize(size)}
                      onSelectColor={(color) => setSelectedColor(color)}
                      onSaveProfile={(nextProfile) => {
                        if (onSaveFitProfile) {
                          onSaveFitProfile(nextProfile);
                        } else {
                          setLocalSessionFitProfile(nextProfile);
                        }
                      }}
                      onUpdateSessionProfile={(nextProfile) => {
                        setLocalSessionFitProfile(nextProfile);
                        onUpdateSessionFitProfile?.(nextProfile);
                      }}
                      onDeleteSavedProfile={() => {
                        setLocalSessionFitProfile(null);
                        onClearFitProfile?.();
                      }}
                      onClosePanel={() => setSmartFitOpen(false)}
                    />
                  </div>
                </div>

                {/* Inline Editorial Luxury Stock Availability Notice */}
                <LuxuryAvailabilityNotice
                  product={product}
                  catalogProducts={catalogProducts}
                  cart={cart}
                  analysis={analysis}
                  activeColor={activeColor}
                  activeSize={activeSize}
                  language={language}
                  t={t}
                  user={user}
                  restockSubscriptions={restockSubscriptions}
                  reducedMotion={reducedMotion}
                  onSelectAlternativeVariant={(nextColor, nextSize) => {
                    setSelectedColor(nextColor);
                    setSelectedSize(nextSize);
                  }}
                  onSelectRecommendedProduct={(nextProduct, matchedColor, matchedSize) => {
                    onSwitchProduct(nextProduct, matchedColor, matchedSize);
                  }}
                  onRegisterRestock={onRegisterRestock}
                  onPromptSignIn={onPromptSignIn}
                />

                {/* Material, Type, Sole & Dimensions details */}
                <div className="rounded-2xl bg-[var(--color-background-secondary)]/70 border border-[var(--color-border-subtle)] p-3.5 space-y-1.5 text-xs text-[var(--color-text-secondary)]">
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {typeDescriptor && (
                      <span data-testid="detail-product-type">
                        {t.productModal.productType}:{' '}
                        <strong className="text-[var(--color-text-primary)]">
                          {typeDescriptor.label[language]}
                        </strong>
                      </span>
                    )}
                    <span data-testid="detail-material-summary">
                      {t.productModal.material}:{' '}
                      <strong className="text-[var(--color-text-primary)]">
                        {materialSummary}
                      </strong>
                    </span>
                    {soleDescriptor && (
                      <span data-testid="detail-sole-material">
                        {t.productModal.soleMaterial}:{' '}
                        <strong className="text-[var(--color-text-primary)]">
                          {soleDescriptor.label[language]}
                        </strong>
                      </span>
                    )}
                    {product.dimensions && (
                      <span data-testid="detail-dimensions">
                        {t.productModal.dimensions}:{' '}
                        <strong className="text-[var(--color-text-primary)] tabular-nums">
                          {product.dimensions}
                        </strong>
                      </span>
                    )}
                    <span>
                      {t.productModal.style}:{' '}
                      <strong className="text-[var(--color-text-primary)]">
                        {product.style[language]}
                      </strong>
                    </span>
                  </div>
                  {primaryMaterialDesc && (
                    <p className="text-[11px] leading-relaxed text-[var(--color-text-muted)]">
                      {primaryMaterialDesc.description[language]}
                    </p>
                  )}
                  {product.materialComposition && (
                    <p className="text-[11px] text-[var(--color-text-secondary)]">
                      {t.productModal.materialComposition}:{' '}
                      <strong className="text-[var(--color-text-primary)]">
                        {product.materialComposition[language]}
                      </strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="sticky md:static bottom-0 z-10 -mx-5 px-5 sm:mx-0 sm:px-0 py-3 sm:py-0 bg-[var(--color-modal)]/95 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none space-y-2.5 pt-3 border-t border-[var(--color-border)]">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!analysis.isSelectedAvailable}
                    data-testid="detail-add-to-bag"
                    className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors ${
                      !analysis.isSelectedAvailable
                        ? 'bg-[var(--color-background-secondary)] text-[var(--color-text-muted)] border border-[var(--color-border)] cursor-not-allowed opacity-75'
                        : 'bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] active:bg-[var(--color-button-primary-active)] text-[var(--color-button-primary-text)] shadow-[var(--shadow-sm)]'
                    }`}
                  >
                    {!analysis.isSelectedAvailable ? (
                      <>
                        <ShoppingBag className="w-4 h-4 opacity-70" />
                        {availabilityCopy.unavailableCtaLabel}
                      </>
                    ) : addedFeedback ? (
                      <>
                        <Check className="w-4 h-4" />
                        {t.productModal.addedToBag}
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        {t.productModal.addToBag}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(product.id)}
                    aria-label={t.productModal.saveFavorite}
                    className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold border border-[var(--color-border)] transition-colors ${
                      isFavorite
                        ? 'bg-[var(--color-selected)] text-[var(--color-heart)]'
                        : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setTryOnPreview((prev) => !prev)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] hover:border-[var(--color-brand-secondary)] hover:bg-[var(--color-hover)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                  {tryOnPreview ? t.productModal.tryOnActive : t.productModal.tryOnBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shared-Element FLIP Transition Card Layer (Opening & Return) */}
      {isAnimating && flightConfig && (
        <div
          ref={animShellRef}
          aria-hidden="true"
          data-testid="product-expansion-layer"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            overflow: 'hidden',
            willChange: 'transform, width, height, border-radius, opacity',
            contain: 'layout style',
          }}
          className="z-[62] pointer-events-none bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)]"
        >
          {/* Continuous Photographic Viewport (Zero reload, crisp object-cover) */}
          <div
            ref={animImageBoxRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              overflow: 'hidden',
              willChange: 'transform, width, height, border-radius',
            }}
            className="z-[2] bg-[var(--color-background-secondary)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={flightConfig.startingImageSrc}
              alt=""
              loading="eager"
              decoding="sync"
              draggable={false}
              className="w-full h-full object-cover object-center select-none pointer-events-none"
              referrerPolicy="no-referrer"
            />
            {flightConfig.mode === 'close-to-card' &&
              flightConfig.startingImageSrc !== flightConfig.returnImageSrc && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  ref={animReturnOverlayImgRef}
                  src={flightConfig.returnImageSrc}
                  alt=""
                  loading="eager"
                  decoding="sync"
                  draggable={false}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
                  referrerPolicy="no-referrer"
                />
              )}
          </div>

          {/* Early Card Metadata Ghost (Ensures seamless card appearance at t=0 and landing) */}
          <div
            ref={animGhostRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              willChange: 'transform, opacity',
            }}
            className="z-[1] p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
              <span className="truncate font-medium">
                {product.storeName}
                {typeDescriptor ? ` · ${typeDescriptor.shortLabel[language]}` : ''} · {materialSummary}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold tabular-nums shrink-0">
                <Star className="w-3.5 h-3.5 fill-[var(--color-brand-secondary)] text-[var(--color-text-accent)]" />
                {product.rating.toFixed(1)}
              </span>
            </div>
            <p className="font-display text-lg font-semibold leading-snug text-[var(--color-text-primary)] line-clamp-2">
              {product.name[language]}
            </p>
            <p className="text-base font-bold tabular-nums text-[var(--color-text-primary)]">
              {t.common.currency}
              {analysis.effectivePrice}
            </p>
          </div>

          {/* Progressive Editorial Detail Reveal (Unfolds smoothly as card expands) */}
          <div
            ref={animDetailPreviewRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              willChange: 'transform, opacity',
            }}
            className="z-[1] p-5 sm:p-8 flex flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3.5 py-1 text-xs font-semibold text-[var(--color-text-primary)]">
                    <StoreIcon className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                    {product.storeName}
                  </span>
                  {product.rating > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-background-secondary)]/80 border border-[var(--color-border-subtle)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--color-text-primary)]">
                      <Star className="w-3.5 h-3.5 fill-[var(--color-brand-secondary)] text-[var(--color-text-accent)]" />
                      {product.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-[var(--color-text-muted)] tabular-nums">
                  {analysis.selectedVariantStock > 0
                    ? `${analysis.selectedVariantStock} ${t.productModal.inStock}`
                    : availabilityCopy.outOfStockBadge}
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
                  <AtelierProximityText>{product.name[language]}</AtelierProximityText>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {product.description[language]}
                </p>
              </div>

              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-bold text-[var(--color-text-accent)]">
                  {t.common.currency}
                  {analysis.effectivePrice}
                </span>
                {product.originalPrice && (
                  <span className="text-sm line-through text-[var(--color-text-muted)]">
                    {t.common.currency}
                    {product.originalPrice}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <span
                      key={c}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                        c === activeColor
                          ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] font-semibold'
                          : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                      }`}
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <span
                      key={s}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                        s === activeSize
                          ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                          : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                      }`}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--color-border)] flex gap-2">
              <div className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] px-5 py-3 text-sm font-semibold">
                <ShoppingBag className="w-4 h-4" />
                {analysis.isSelectedAvailable
                  ? t.productModal.addToBag
                  : availabilityCopy.unavailableCtaLabel}
              </div>
              <div className="inline-flex items-center justify-center rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-4 py-3">
                <Heart className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

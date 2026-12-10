'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import { Check, Heart, ShoppingBag, Star, ZoomIn, ZoomOut } from 'lucide-react';
import type { AddToCartFlyMeta, Language, Product } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES, STORE_EDITORIAL_IMAGES } from '@/lib/media';
import {
  getProductAtelierMedia,
  getQuickSizeOptions,
  getStoreCardEntranceDelayMs,
  resolveFashionColorHex,
} from '@/lib/store-atelier';
import { getHeartWaveMotion } from '@/lib/atelier-motion';
import {
  computeDiscountPercent,
  getLocalizedProductMaterialSummary,
  getProductTypeDescriptor,
} from '@/lib/marketplace-taxonomy';

import {
  analyzeProductAvailability,
  getColorOptionStatus,
  getSizeOptionStatus,
  pickInitialAvailableVariant,
} from '@/lib/variant-availability';
import {
  captureProductCardOrigin,
  type CapturedProductCardHandle,
} from '@/lib/capture-card-origin';
import type { CartItem } from '@/lib/types';

interface StoreAtelierProductCardProps {
  product: Product;
  cart?: readonly CartItem[];
  language: Language;
  t: Translations;
  isFavorite: boolean;
  index: number;
  shouldAnimateEntrance: boolean;
  reducedMotion: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddVariantToBag: (
    product: Product,
    color: string,
    size: string,
    flyMeta?: AddToCartFlyMeta
  ) => void;
  onOpenDetail: (
    product: Product,
    initialColor?: string,
    initialSize?: string,
    origin?: CapturedProductCardHandle | null
  ) => void;
  onProductInteraction?: () => void;
}

const SPARKLE_OFFSETS: ReadonlyArray<{ x: number; y: number; color: string; delay: number }> = [
  { x: -13, y: -12, color: '#E8B9C8', delay: 0 },
  { x: 14, y: -10, color: '#70263D', delay: 0.03 },
  { x: -10, y: 12, color: '#E8D5C0', delay: 0.05 },
  { x: 12, y: 13, color: '#E8B9C8', delay: 0.02 },
];

export function StoreAtelierProductCard({
  product,
  cart,
  language,
  t,
  isFavorite,
  index,
  shouldAnimateEntrance,
  reducedMotion,
  onToggleFavorite,
  onAddVariantToBag,
  onOpenDetail,
  onProductInteraction,
}: StoreAtelierProductCardProps) {
  const atelierMedia = getProductAtelierMedia(product);
  const primaryImage = atelierMedia.primaryEditorialImageKey
    ? STORE_EDITORIAL_IMAGES[atelierMedia.primaryEditorialImageKey]
    : PRODUCT_IMAGES[product.imageKey];
  const altImage = atelierMedia.alternateImageKey
    ? STORE_EDITORIAL_IMAGES[atelierMedia.alternateImageKey]
    : null;
  const detailImage = atelierMedia.detailImageKey
    ? STORE_EDITORIAL_IMAGES[atelierMedia.detailImageKey]
    : null;

  const sizeOptions = useMemo(() => getQuickSizeOptions(product.sizes), [product.sizes]);
  const initialVariant = useMemo(
    () => pickInitialAvailableVariant(product, undefined, undefined, cart),
    [product, cart]
  );
  const [selectedColor, setSelectedColor] = useState<string>(() => initialVariant.color);
  const [selectedSize, setSelectedSize] = useState<string>(() => initialVariant.size);
  const [isImageHovered, setIsImageHovered] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [justAdded, setJustAdded] = useState(false);

  const cardShellRef = useRef<HTMLElement | null>(null);
  const imageFrameRef = useRef<HTMLDivElement | null>(null);
  const heartWaveMotion = getHeartWaveMotion(reducedMotion);
  const heartControls = useAnimationControls();
  const prevFavoriteRef = useRef<boolean>(isFavorite);
  const sparkleTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);
  const rippleSeqRef = useRef<number>(0);
  const [sparkleBurstKey, setSparkleBurstKey] = useState<number | null>(null);
  const [activeRippleId, setActiveRippleId] = useState<number | null>(null);

  const activeColor = product.colors.includes(selectedColor)
    ? selectedColor
    : (product.colors[0] ?? 'Standard');
  const activeSize = sizeOptions.includes(selectedSize)
    ? selectedSize
    : (sizeOptions[0] ?? 'One Size');
  const availability = analyzeProductAvailability(product, activeColor, activeSize, cart);

  useEffect(() => {
    const wasFavorite = prevFavoriteRef.current;
    prevFavoriteRef.current = isFavorite;

    if (!wasFavorite && isFavorite && heartWaveMotion.enabled) {
      heartControls.start({
        scale: [1, 1.22, 1],
        transition: {
          duration: heartWaveMotion.popDurationSec,
          times: [0, 0.42, 1],
          ease: heartWaveMotion.ease,
        },
      });
      queueMicrotask(() => {
        setSparkleBurstKey((k) => (k ?? 0) + 1);
        rippleSeqRef.current += 1;
        setActiveRippleId(rippleSeqRef.current);
      });
      if (sparkleTimerRef.current !== null) {
        window.clearTimeout(sparkleTimerRef.current);
      }
      sparkleTimerRef.current = window.setTimeout(() => {
        sparkleTimerRef.current = null;
        setSparkleBurstKey(null);
      }, 520);
    } else if (wasFavorite && !isFavorite) {
      queueMicrotask(() => {
        setSparkleBurstKey(null);
        setActiveRippleId(null);
      });
    }
  }, [
    isFavorite,
    heartWaveMotion.enabled,
    heartWaveMotion.popDurationSec,
    heartWaveMotion.ease,
    heartControls,
  ]);

  useEffect(() => {
    return () => {
      if (sparkleTimerRef.current !== null) {
        window.clearTimeout(sparkleTimerRef.current);
      }
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const handleImagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!inspectMode || reducedMotion) return;
    const rect = imageFrameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({
      x: Math.max(18, Math.min(82, Math.round(relX))),
      y: Math.max(18, Math.min(82, Math.round(relY))),
    });
  };

  const openDetailWithOrigin = (triggerEl?: HTMLElement | null) => {
    const captured = captureProductCardOrigin({
      productId: product.id,
      scope: 'storefront',
      cardEl: cardShellRef.current,
      imageBoxEl: imageFrameRef.current,
      triggerEl: triggerEl ?? null,
      fallbackImageSrc: product.customImageUrl || primaryImage.src,
    });
    onOpenDetail(product, activeColor, activeSize, captured);
  };

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onProductInteraction?.();

    if (!availability.isSelectedAvailable) {
      openDetailWithOrigin(e.currentTarget);
      return;
    }

    const container = imageFrameRef.current;
    const imgEl = container?.querySelector(
      `img[data-fly-product-id="${product.id}"]`
    ) as HTMLImageElement | null;
    const fallbackSrc = product.customImageUrl || primaryImage.src;
    const liveSrc =
      (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && (imgEl.currentSrc || imgEl.src)) ||
      imgEl?.currentSrc ||
      fallbackSrc;

    onAddVariantToBag(product, activeColor, activeSize, {
      productId: product.id,
      sourceEl: container ?? imgEl,
      sourceImgEl: imgEl,
      imageSrc: liveSrc,
      fallbackSrc,
      imageFit: 'cover',
      alt: product.name[language],
      price: availability.effectivePrice,
      image: fallbackSrc,
      userTriggered: true,
      eventTimeStamp: e.timeStamp,
    });

    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      addedTimerRef.current = null;
      setJustAdded(false);
    }, 1250);
  };

  const entranceDelaySec = shouldAnimateEntrance
    ? getStoreCardEntranceDelayMs(index, reducedMotion) / 1000
    : 0;

  const badgeLabel = product.badge?.[language];
  const showingAlternate = Boolean(altImage && isImageHovered && !inspectMode);
  const showingInspectDetail = Boolean(inspectMode && detailImage);
  const materialSummary = getLocalizedProductMaterialSummary(product, language);
  const typeDescriptor = getProductTypeDescriptor(product.productTypeId);
  const discountPercent = computeDiscountPercent(
    availability.effectivePrice,
    product.originalPrice
  );

  return (
    <motion.article
      ref={cardShellRef}
      data-product-card={product.id}
      data-product-card-scope="storefront"
      initial={
        shouldAnimateEntrance && !reducedMotion
          ? { opacity: 0, y: 10 }
          : false
      }
      animate={{ opacity: 1, y: 0 }}
      transition={
        shouldAnimateEntrance && !reducedMotion
          ? {
              duration: 0.28,
              delay: entranceDelaySec,
              ease: [0.22, 1, 0.36, 1],
            }
          : { duration: 0.16 }
      }
      data-testid={`store-product-card-${product.id}`}
      className="group relative flex flex-col rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-[var(--shadow-sm)] transition-shadow duration-200 hover:shadow-[var(--shadow-md)]"
    >
      {/* Unhurried 980ms Luminous Red Radial Light Wave Originating From Top-Right Heart Out to Card Edges */}
      <AnimatePresence>
        {activeRippleId !== null && heartWaveMotion.enabled && (
          <div
            key={activeRippleId}
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 z-[15] rounded-[26px] overflow-hidden"
          >
            <motion.div
              data-testid="store-heart-like-ripple"
              data-product-id={product.id}
              initial={heartWaveMotion.waveInitial}
              animate={{
                scale: heartWaveMotion.waveAnimate.scale,
                opacity: [...heartWaveMotion.waveAnimate.opacity],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: heartWaveMotion.durationSec,
                ease: heartWaveMotion.ease,
                opacity: {
                  duration: heartWaveMotion.durationSec,
                  times: [...heartWaveMotion.waveOpacityTimes],
                  ease: 'easeInOut',
                },
              }}
              onAnimationComplete={() => {
                setActiveRippleId((curr) => (curr === activeRippleId ? null : curr));
              }}
              style={{
                willChange: 'transform, opacity',
                background:
                  'radial-gradient(circle, rgba(239, 68, 68, 0.38) 0%, rgba(239, 68, 68, 0.3) 20%, rgba(225, 29, 72, 0.22) 40%, rgba(239, 68, 68, 0.11) 60%, rgba(239, 68, 68, 0.035) 78%, rgba(239, 68, 68, 0.008) 90%, rgba(239, 68, 68, 0) 100%)',
              }}
              className="absolute top-[27px] end-[27px] -mt-16 -me-16 w-32 h-32 rounded-full origin-center"
            />
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 6.2, opacity: [0, 0.9, 0.45, 0] }}
              exit={{ opacity: 0 }}
              transition={{
                duration: heartWaveMotion.originBloomDurationSec,
                ease: heartWaveMotion.ease,
                opacity: {
                  duration: heartWaveMotion.originBloomDurationSec,
                  times: [0, 0.16, 0.56, 1],
                  ease: 'easeInOut',
                },
              }}
              style={{
                willChange: 'transform, opacity',
                background:
                  'radial-gradient(circle, rgba(239, 68, 68, 0.52) 0%, rgba(244, 63, 94, 0.24) 32%, rgba(239, 68, 68, 0.06) 62%, rgba(239, 68, 68, 0) 88%)',
              }}
              className="absolute top-[27px] end-[27px] -mt-9 -me-9 w-18 h-18 rounded-full origin-center"
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [...heartWaveMotion.borderOpacityKeyframes] }}
              exit={{ opacity: 0 }}
              transition={{
                duration: heartWaveMotion.durationSec,
                times: [...heartWaveMotion.borderOpacityTimes],
                ease: 'easeInOut',
              }}
              style={{
                willChange: 'opacity',
                boxShadow:
                  'inset 0 0 42px 8px rgba(239, 68, 68, 0.26), inset 0 0 0 1.5px rgba(239, 68, 68, 0.42)',
              }}
              className="absolute inset-0 rounded-[26px]"
            />
          </div>
        )}
      </AnimatePresence>

      {/* Bounded Photographic Viewport (Untinted, clean overflow boundary for zoom/crossfade) */}
      <div
        ref={imageFrameRef}
        data-product-card-image={product.id}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') {
            setIsImageHovered(true);
          }
        }}
        onPointerLeave={() => {
          setIsImageHovered(false);
          if (inspectMode) {
            setZoomOrigin({ x: 50, y: 50 });
          }
        }}
        onPointerMove={handleImagePointerMove}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--color-background-secondary)]"
      >
        <button
          type="button"
          onClick={(e) => {
            onProductInteraction?.();
            openDetailWithOrigin(e.currentTarget);
          }}
          aria-label={product.name[language]}
          className="relative block w-full h-full text-start focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          {/* Base Studio Image or Custom Uploaded Photo */}
          {product.customImageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={product.customImageUrl}
              alt={product.name[language]}
              data-fly-product-id={product.id}
              style={
                inspectMode && !detailImage
                  ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                  : undefined
              }
              className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                inspectMode && !detailImage
                  ? 'scale-[1.24]'
                  : isImageHovered
                  ? 'scale-[1.03]'
                  : 'scale-100'
              }`}
              referrerPolicy="no-referrer"
            />
          ) : (
            <Image
              src={primaryImage}
              alt={product.name[language]}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              data-fly-product-id={product.id}
              style={
                inspectMode && !detailImage
                  ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                  : undefined
              }
              className={`object-cover transition-transform duration-500 ease-out ${
                inspectMode && !detailImage
                  ? 'scale-[1.24]'
                  : isImageHovered && !altImage
                  ? 'scale-[1.03]'
                  : 'scale-100'
              }`}
              referrerPolicy="no-referrer"
            />
          )}

          {/* Genuine Alternate Studio / View Image Crossfade */}
          {altImage && (
            <Image
              src={altImage}
              alt={`${product.name[language]} — alternate view`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className={`object-cover transition-opacity duration-500 ease-out pointer-events-none ${
                showingAlternate ? 'opacity-100' : 'opacity-0'
              }`}
              referrerPolicy="no-referrer"
            />
          )}

          {/* Genuine Craftsmanship Macro Inspection Image (Bounded Inside Image Frame) */}
          {detailImage && (
            <Image
              src={detailImage}
              alt={`${product.name[language]} — craft detail`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              style={{ transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }}
              className={`object-cover transition-all duration-300 ease-out pointer-events-none ${
                showingInspectDetail
                  ? 'opacity-100 scale-[1.2]'
                  : 'opacity-0 scale-100'
              }`}
              referrerPolicy="no-referrer"
            />
          )}
        </button>

        {/* Subtle Editorial Badge (Only when explicitly defined on product) */}
        {badgeLabel && (
          <span className="pointer-events-none absolute top-2.5 start-2.5 z-10 rounded-full bg-[var(--color-surface)]/92 backdrop-blur-sm border border-[var(--color-border)] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-[var(--color-text-accent)] shadow-[var(--shadow-sm)]">
            {badgeLabel}
          </span>
        )}

        {/* Restrained Craft Detail Zoom Toggle (Accessible on Touch, Keyboard & Desktop) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onProductInteraction?.();
            setInspectMode((prev) => {
              const next = !prev;
              if (!next) setZoomOrigin({ x: 50, y: 50 });
              return next;
            });
          }}
          aria-pressed={inspectMode}
          aria-label={inspectMode ? t.stores.exitDetailInspect : t.stores.detailInspect}
          className={`absolute bottom-2.5 start-2.5 z-20 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border backdrop-blur-sm transition-colors shadow-[var(--shadow-sm)] focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
            inspectMode
              ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] border-transparent'
              : 'bg-[var(--color-surface)]/92 text-[var(--color-text-primary)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
          }`}
        >
          {inspectMode ? (
            <ZoomOut className="w-3 h-3" />
          ) : (
            <ZoomIn className="w-3 h-3" />
          )}
          <span>{inspectMode ? t.stores.exitDetailInspect : t.stores.detailInspect}</span>
        </button>

        {/* Interactive Favorite Button with Gentle Pulse + Restrained Micro-Sparkles */}
        <div className="absolute top-2.5 end-2.5 z-20">
          <AnimatePresence>
            {sparkleBurstKey !== null && !reducedMotion && (
              <div
                key={sparkleBurstKey}
                aria-hidden="true"
                data-testid="store-heart-sparkles"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {SPARKLE_OFFSETS.map((sp, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.95 }}
                    animate={{ x: sp.x, y: sp.y, scale: 1, opacity: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: sp.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ backgroundColor: sp.color }}
                    className="absolute w-1.5 h-1.5 rounded-full"
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onProductInteraction?.();
              onToggleFavorite(product.id);
            }}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `${t.productModal.savedFavorite}: ${product.name[language]}`
                : `${t.productModal.saveFavorite}: ${product.name[language]}`
            }
            className={`relative rounded-full p-2 backdrop-blur-sm border transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
              isFavorite
                ? 'bg-[var(--color-surface)]/95 border-[var(--color-brand-secondary)] text-[var(--color-heart)]'
                : 'bg-[var(--color-surface)]/88 border-[var(--color-border)] text-[var(--color-text-primary)] hover:text-[var(--color-heart)]'
            }`}
          >
            <motion.span
              animate={heartControls}
              className="inline-flex items-center justify-center origin-center"
            >
              <Heart
                className={`w-4 h-4 transition-colors duration-150 ${
                  isFavorite ? 'fill-current' : 'fill-transparent'
                }`}
                strokeWidth={2}
              />
            </motion.span>
          </button>
        </div>
      </div>

      {/* Product Metadata, Quick Shade & Quick Size Controls */}
      <div className="flex flex-col flex-1 justify-between gap-3 p-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
            <span className="truncate font-medium">
              {typeDescriptor ? `${typeDescriptor.shortLabel[language]} · ` : ''}
              {materialSummary}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-[var(--color-brand-secondary)] text-[var(--color-text-accent)]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              onProductInteraction?.();
              openDetailWithOrigin(e.currentTarget);
            }}
            className="text-start font-display text-lg font-semibold leading-snug text-[var(--color-text-primary)] hover:underline line-clamp-2"
          >
            {product.name[language]}
          </button>

          {/* Compact Real Shade Swatches */}
          {product.colors.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-[11px] font-medium text-[var(--color-text-muted)]">
                {t.stores.availableColorsLabel}:
              </span>
              <div className="flex items-center gap-1.5" role="group" aria-label={t.stores.availableColorsLabel}>
                {product.colors.map((colorName) => {
                  const selected = activeColor === colorName;
                  const colorStatus = getColorOptionStatus(product, colorName, activeSize, cart);
                  const globallyOut = !colorStatus.hasAnyInStock;
                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onProductInteraction?.();
                        setSelectedColor(colorName);
                      }}
                      aria-pressed={selected}
                      aria-label={
                        globallyOut
                          ? `${t.stores.availableColorsLabel}: ${colorName} — ${t.productModal.availability.unavailableOptionHint}`
                          : `${t.stores.availableColorsLabel}: ${colorName}`
                      }
                      title={colorName}
                      className={`relative w-5 h-5 rounded-full border transition-transform focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                        selected
                          ? 'scale-105 ring-2 ring-[var(--color-text-accent)] ring-offset-2 ring-offset-[var(--color-surface)] border-[var(--color-text-primary)]/35'
                          : 'border-[var(--color-border)] hover:scale-105'
                      } ${globallyOut ? 'opacity-55' : ''}`}
                      style={{ backgroundColor: resolveFashionColorHex(colorName) }}
                    >
                      {globallyOut && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(to_top_right,transparent_calc(50%-0.75px),rgba(107,45,60,0.85)_50%,transparent_calc(50%+0.75px))]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] text-[var(--color-text-secondary)] truncate">
                {activeColor}
              </span>
            </div>
          )}

          {/* Compact Real Available Sizes (Touch-accessible without hover) */}
          {sizeOptions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[var(--color-text-muted)] me-0.5">
                {t.stores.availableSizesLabel}:
              </span>
              {sizeOptions.map((size) => {
                const selected = activeSize === size;
                const sizeStatus = getSizeOptionStatus(product, size, activeColor, cart);
                const unavailableInShade = !sizeStatus.isAvailableForSelectedColor;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onProductInteraction?.();
                      setSelectedSize(size);
                    }}
                    aria-pressed={selected}
                    aria-label={`${t.stores.availableSizesLabel} ${size}${
                      unavailableInShade
                        ? ` — ${t.productModal.availability.unavailableOptionShadeOnlyHint}`
                        : ''
                    }`}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                      selected && unavailableInShade
                        ? 'bg-[#FBF6F5] dark:bg-[#332329] text-[#6B2D3C] dark:text-[#DF9EB1] border border-[rgba(107,45,60,0.45)] dark:border-[rgba(223,158,177,0.5)] bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(107,45,60,0.32)_50%,transparent_calc(50%+0.5px))] dark:bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(223,158,177,0.38)_50%,transparent_calc(50%+0.5px))]'
                        : selected
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] border border-transparent'
                        : unavailableInShade
                        ? 'bg-[var(--color-background-secondary)]/65 text-[var(--color-text-muted)] border border-[var(--color-border-subtle)] opacity-75 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(107,45,60,0.28)_50%,transparent_calc(50%+0.5px))] dark:bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),rgba(223,158,177,0.34)_50%,transparent_calc(50%+0.5px))]'
                        : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Price & Variant-Aware Add to Bag */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-border-subtle)]">
          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
            <span className="text-base font-bold text-[var(--color-text-primary)]">
              {t.common.currency}
              {availability.effectivePrice}
            </span>
            {product.originalPrice && (
              <span className="text-xs line-through text-[var(--color-text-muted)]">
                {t.common.currency}
                {product.originalPrice}
              </span>
            )}
            {discountPercent !== null && (
              <span className="text-[11px] font-semibold text-[var(--color-text-accent)]">
                -{discountPercent}%
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddClick}
            aria-label={
              availability.isSelectedAvailable
                ? `${t.productModal.addToBag}: ${product.name[language]} (${activeColor}, ${activeSize})`
                : `${t.productModal.availability.unavailableCtaLabel}: ${product.name[language]} (${activeColor}, ${activeSize})`
            }
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
              !availability.isSelectedAvailable
                ? 'bg-[#FBF6F5] dark:bg-[#332329] text-[#6B2D3C] dark:text-[#DF9EB1] border border-[rgba(107,45,60,0.25)] dark:border-[rgba(223,158,177,0.28)] hover:border-[rgba(107,45,60,0.45)]'
                : justAdded
                ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)]'
                : 'bg-[var(--color-button-secondary)] hover:bg-[var(--color-button-primary)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-button-primary-text)]'
            }`}
          >
            {justAdded && availability.isSelectedAvailable ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <ShoppingBag className="w-3.5 h-3.5" />
            )}
            <span>
              {!availability.isSelectedAvailable
                ? t.productModal.availability.unavailableCtaLabel
                : justAdded
                ? t.productModal.addedToBag
                : t.productModal.addToBag}
            </span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}

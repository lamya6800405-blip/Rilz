'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { AddToCartFlyMeta, Language, Product } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import { getTotalAvailableProductStock } from '@/lib/variant-availability';
import {
  captureProductCardOrigin,
  type CapturedProductCardHandle,
} from '@/lib/capture-card-origin';
import type { ProductCardOriginScope } from '@/lib/product-expansion';
import {
  ATELIER_SPRING,
  computePointerTilt,
  getHeartWaveMotion,
} from '@/lib/atelier-motion';
import {
  computeDiscountPercent,
  getLocalizedProductMaterialSummary,
  getProductTypeDescriptor,
} from '@/lib/marketplace-taxonomy';
import { Card } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface ProductCardProps {
  product: Product;
  language: Language;
  t: Translations;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onOpenDetail: (product: Product, origin?: CapturedProductCardHandle | null) => void;
  cardBgClass?: string;
  cardScope?: ProductCardOriginScope;
}

export function ProductCard({
  product,
  language,
  t,
  isFavorite,
  onToggleFavorite,
  onQuickAdd,
  onOpenDetail,
  cardBgClass,
  cardScope = 'home',
}: ProductCardProps) {
  const imageSrc = PRODUCT_IMAGES[product.imageKey];
  const hasAnyStock = getTotalAvailableProductStock(product) > 0;
  const materialSummary = getLocalizedProductMaterialSummary(product, language);
  const typeDescriptor = getProductTypeDescriptor(product.productTypeId);
  const discountPercent = computeDiscountPercent(product.price, product.originalPrice);
  const cardShellRef = useRef<HTMLDivElement | null>(null);
  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const heartWaveMotion = getHeartWaveMotion(prefersReducedMotion);
  const heartPopControls = useAnimationControls();
  const prevFavoriteRef = useRef<boolean>(isFavorite);
  const rippleSeqRef = useRef<number>(0);
  const [activeRippleId, setActiveRippleId] = useState<number | null>(null);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowOpacity = useMotionValue(0);
  const springGlowOpacity = useSpring(glowOpacity, { stiffness: 260, damping: 28 });
  const sheenBackground = useMotionTemplate`radial-gradient(240px circle at ${glowX}% ${glowY}%, rgba(232, 185, 200, 0.2), rgba(112, 38, 61, 0.05) 45%, transparent 72%)`;

  useEffect(() => {
    const wasFavorite = prevFavoriteRef.current;
    prevFavoriteRef.current = isFavorite;

    if (!wasFavorite && isFavorite) {
      if (heartWaveMotion.enabled) {
        heartPopControls.start({
          scale: [1, 1.22, 1],
          transition: {
            duration: heartWaveMotion.popDurationSec,
            times: [0, 0.42, 1],
            ease: heartWaveMotion.ease,
          },
        });
        queueMicrotask(() => {
          rippleSeqRef.current += 1;
          setActiveRippleId(rippleSeqRef.current);
        });
      }
    } else if (wasFavorite && !isFavorite) {
      queueMicrotask(() => {
        setActiveRippleId(null);
      });
    }
  }, [
    isFavorite,
    heartWaveMotion.enabled,
    heartWaveMotion.popDurationSec,
    heartWaveMotion.ease,
    heartPopControls,
  ]);

  const openWithOrigin = (triggerEl?: HTMLElement | null) => {
    const captured = captureProductCardOrigin({
      productId: product.id,
      scope: cardScope,
      cardEl: cardShellRef.current,
      imageBoxEl: imageContainerRef.current,
      triggerEl: triggerEl ?? null,
      fallbackImageSrc: product.customImageUrl || imageSrc.src,
    });
    onOpenDetail(product, captured);
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tilt = computePointerTilt(e.clientX, e.clientY, rect, false);
    glowX.set(tilt.glowX);
    glowY.set(tilt.glowY);
    glowOpacity.set(1);
  };

  const handleCardPointerLeave = () => {
    glowOpacity.set(0);
  };

  return (
    <article className="group relative flex flex-col">
      <Card
        ref={cardShellRef}
        data-product-card={product.id}
        data-product-card-scope={cardScope}
        data-assistant-card={product.id}
        data-assistant-department={product.department}
        onPointerMove={handleCardPointerMove}
        onPointerLeave={handleCardPointerLeave}
        className={`relative z-10 flex flex-col h-full gap-0 py-0 rounded-[28px] border border-[var(--color-border)] overflow-hidden shadow-[var(--shadow-sm)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-md)] ${
          cardBgClass || 'bg-[var(--color-surface)]'
        }`}
      >
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: sheenBackground, opacity: springGlowOpacity }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[28px]"
          />
        )}

        {/* Unhurried 980ms Luminous Red Radial Light Wave Originating From Top-Right Heart Out to Card Edges */}
        <AnimatePresence>
          {activeRippleId !== null && heartWaveMotion.enabled && (
            <div
              key={activeRippleId}
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 z-[25] rounded-[28px] overflow-hidden"
            >
              {/* 1. Primary expanding luminous crimson wave across photography & card edges */}
              <motion.div
                data-testid="heart-like-ripple"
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
                className="absolute top-[29px] end-[29px] -mt-16 -me-16 w-32 h-32 rounded-full origin-center"
              />

              {/* 2. Seamless soft ruby halo directly around the clicked heart */}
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
                className="absolute top-[29px] end-[29px] -mt-9 -me-9 w-18 h-18 rounded-full origin-center"
              />

              {/* 3. Gentle perimeter border illumination as the wave meets the card's outer edges */}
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
                className="absolute inset-0 rounded-[28px]"
              />
            </div>
          )}
        </AnimatePresence>

        {/* Product Image Container */}
        <div
          ref={imageContainerRef}
          data-product-card-image={product.id}
          data-assistant-peek-target="product-card"
          className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[28px] rounded-b-[22px] bg-[var(--color-background-secondary)]"
        >
          <button
            type="button"
            onClick={(e) => openWithOrigin(e.currentTarget)}
            aria-label={product.name[language]}
            className="relative block w-full h-full text-start focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] cursor-pointer"
          >
            {product.customImageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={product.customImageUrl}
                alt={product.name[language]}
                data-fly-product-id={product.id}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                referrerPolicy="no-referrer"
              />
            ) : (
              <Image
                src={imageSrc}
                alt={product.name[language]}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                data-fly-product-id={product.id}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                referrerPolicy="no-referrer"
              />
            )}
          </button>

          <Tooltip>
            <TooltipTrigger
              id={`wishlist-trigger-${cardScope}-${product.id}`}
              render={
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(product.id);
                  }}
                  aria-pressed={isFavorite}
                  aria-label={
                    isFavorite
                      ? `${t.productModal.savedFavorite}: ${product.name[language]}`
                      : `${t.productModal.saveFavorite}: ${product.name[language]}`
                  }
                  className={`absolute z-30 top-3 end-3 bg-transparent border-0 shadow-none p-1.5 transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-full cursor-pointer ${
                    isFavorite
                      ? 'text-[#EF4444]'
                      : 'text-[#FFFDF9] hover:text-[#EF4444]'
                  }`}
                />
              }
            >
              <motion.span
                animate={heartPopControls}
                className="relative inline-flex items-center justify-center origin-center"
              >
                <Heart
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-[1.5px] w-[22px] h-[22px] text-[#21171B]/35 fill-transparent pointer-events-none"
                  strokeWidth={3}
                />
                <Heart
                  className={`relative w-[22px] h-[22px] transition-colors duration-150 ${
                    isFavorite ? 'fill-[#EF4444] text-[#EF4444]' : 'fill-transparent'
                  }`}
                  strokeWidth={2}
                />
              </motion.span>
            </TooltipTrigger>
            <TooltipContent side="left">
              {isFavorite ? t.productModal.savedFavorite : t.productModal.saveFavorite}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Clean Metadata & Actions */}
        <div className="relative z-20 flex flex-col flex-1 justify-between gap-3 p-4">
          <div className="space-y-1">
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

            <button
              type="button"
              onClick={(e) => openWithOrigin(e.currentTarget)}
              className="text-start font-display text-lg font-semibold leading-snug text-[var(--color-text-primary)] hover:underline line-clamp-2 cursor-pointer"
            >
              {product.name[language]}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
              <span className="text-base font-bold text-[var(--color-text-primary)]">
                {t.common.currency}
                {product.price}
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

            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={ATELIER_SPRING}
              onClick={(e) => {
                e.stopPropagation();
                if (!hasAnyStock) {
                  openWithOrigin(e.currentTarget);
                  return;
                }
                const container = imageContainerRef.current;
                const imgEl = container?.querySelector(
                  `img[data-fly-product-id="${product.id}"]`
                ) as HTMLImageElement | null;
                const fallbackSrc = product.customImageUrl || imageSrc.src;
                const liveSrc =
                  (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && (imgEl.currentSrc || imgEl.src)) ||
                  imgEl?.currentSrc ||
                  fallbackSrc;
                onQuickAdd(product, {
                  productId: product.id,
                  sourceEl: container ?? imgEl,
                  sourceImgEl: imgEl,
                  imageSrc: liveSrc,
                  fallbackSrc,
                  imageFit: 'cover',
                  alt: product.name[language],
                  userTriggered: true,
                  eventTimeStamp: e.timeStamp,
                });
              }}
              aria-label={
                hasAnyStock
                  ? `${t.productModal.addToBag}: ${product.name[language]}`
                  : `${t.productModal.availability.outOfStockBadge}: ${product.name[language]}`
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hasAnyStock
                  ? 'bg-[var(--color-button-secondary)] hover:bg-[var(--color-button-primary)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-button-primary-text)]'
                  : 'bg-[#FBF6F5] dark:bg-[#332329] text-[#6B2D3C] dark:text-[#DF9EB1] border border-[rgba(107,45,60,0.25)] dark:border-[rgba(223,158,177,0.28)]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {hasAnyStock
                  ? t.productModal.addToBag
                  : t.productModal.availability.outOfStockBadge}
              </span>
            </motion.button>
          </div>
        </div>
      </Card>
    </article>
  );
}

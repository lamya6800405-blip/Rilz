'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Language, Product, Store, StoreAtelierRailItem } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { AtelierProximityText } from './AtelierProximityText';
import { PRODUCT_IMAGES } from '@/lib/media';
import {
  computeRailScrollBoundaries,
  computeRailStepDelta,
  getAvailableRailCollectionTags,
  resolveStoreRailDisplayItems,
  type RailScrollBoundaryState,
} from '@/lib/store-rail';

interface StoreAtelierRailProps {
  store: Store;
  products: readonly Product[];
  railConfig?: readonly StoreAtelierRailItem[] | null;
  language: Language;
  t: Translations;
  reducedMotion?: boolean;
  previewMode?: boolean;
  onSelectProduct?: (product: Product) => void;
}

function StoreRailHangerSvg({ gradientId }: { gradientId: string }) {
  return (
    <svg
      viewBox="0 0 120 38"
      fill="none"
      aria-hidden="true"
      className="w-[104px] h-auto select-none pointer-events-none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EFE4CE" />
          <stop offset="50%" stopColor="#C8B490" />
          <stop offset="100%" stopColor="#9C8765" />
        </linearGradient>
      </defs>
      {/* Curved champagne hook resting cleanly over the metallic rail */}
      <path
        d="M60 15 C60 8.5, 67 4.5, 67 8.5 C67 12, 60 12, 60 18 L60 22"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Contoured hanger shoulders & brass clip clasp */}
      <path
        d="M60 21 L12 34 C9 35, 11 37, 16 36 L104 36 C109 37, 111 35, 108 34 Z"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(232, 213, 192, 0.16)"
      />
      <rect x="53" y="32" width="14" height="4.5" rx="1.5" fill={`url(#${gradientId})`} />
    </svg>
  );
}

function getRailTagLabel(tag: string, t: Translations): string {
  const tagMap = t.stores.railTags as Record<string, string>;
  return tagMap[tag] ?? tag;
}

export function StoreAtelierRail({
  store,
  products,
  railConfig,
  language,
  t,
  reducedMotion = false,
  previewMode = false,
  onSelectProduct,
}: StoreAtelierRailProps) {
  const isRtl = language === 'ar';
  const safeStoreId = store.id.replace(/[^a-zA-Z0-9_-]/g, '');
  const hangerGradientId = `store-rail-hook-${safeStoreId}-${previewMode ? 'preview' : 'live'}`;

  const effectiveConfig = railConfig !== undefined ? railConfig : store.atelierRail;
  const availableTags = useMemo(
    () => getAvailableRailCollectionTags(store.id, products, effectiveConfig),
    [store.id, products, effectiveConfig]
  );

  const [activeTag, setActiveTag] = useState<string>('all');
  const resolvedActiveTag =
    activeTag === 'all' || availableTags.includes(activeTag) ? activeTag : 'all';

  const displayItems = useMemo(
    () =>
      resolveStoreRailDisplayItems({
        storeId: store.id,
        allProducts: products,
        savedConfig: effectiveConfig,
        activeCollectionTag: resolvedActiveTag,
      }),
    [store.id, products, effectiveConfig, resolvedActiveTag]
  );

  const trackRef = useRef<HTMLDivElement | null>(null);
  const pointerStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    didDrag: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });

  const [hasInteracted, setHasInteracted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [boundaries, setBoundaries] = useState<RailScrollBoundaryState>({
    canScrollLeft: false,
    canScrollRight: false,
    hasOverflow: false,
  });

  const updateScrollBoundaries = useCallback(() => {
    const el = trackRef.current;
    if (!el || displayItems.length === 0) {
      setBoundaries((prev) =>
        !prev.canScrollLeft && !prev.canScrollRight && !prev.hasOverflow
          ? prev
          : { canScrollLeft: false, canScrollRight: false, hasOverflow: false }
      );
      return;
    }
    const next = computeRailScrollBoundaries({
      scrollLeft: el.scrollLeft,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
      isRtl,
    });
    setBoundaries((prev) =>
      prev.canScrollLeft === next.canScrollLeft &&
      prev.canScrollRight === next.canScrollRight &&
      prev.hasOverflow === next.hasOverflow
        ? prev
        : next
    );
  }, [isRtl, displayItems.length]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(updateScrollBoundaries);
    const el = trackRef.current;
    const observer =
      el && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateScrollBoundaries)
        : null;
    if (el && observer) {
      observer.observe(el);
    }
    window.addEventListener('resize', updateScrollBoundaries);
    return () => {
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollBoundaries);
    };
  }, [updateScrollBoundaries, displayItems.length, resolvedActiveTag, language]);

  const handleScrollTrack = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
    updateScrollBoundaries();
  };

  const handleStep = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    setHasInteracted(true);
    const delta = computeRailStepDelta(direction, el.clientWidth);
    el.scrollBy({
      left: delta,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    if (e.shiftKey && e.deltaY !== 0) {
      el.scrollLeft += e.deltaY;
      if (!hasInteracted) setHasInteracted(true);
    } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && e.deltaX !== 0) {
      if (!hasInteracted) setHasInteracted(true);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    pointerStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      didDrag: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (!state.active) return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - state.startX;
    if (Math.abs(dx) > 6) {
      state.didDrag = true;
      setIsDragging(true);
      if (!hasInteracted) setHasInteracted(true);
      el.scrollLeft = state.startScrollLeft - dx;
    }
  };

  const finishPointerDrag = () => {
    if (!pointerStateRef.current.active) return;
    pointerStateRef.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      pointerStateRef.current.didDrag = false;
    }, 60);
  };

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep('left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep('right');
    }
  };

  return (
    <section
      aria-label={t.stores.railTitle}
      data-testid={previewMode ? 'owner-rail-preview' : 'store-atelier-rail-section'}
      className={`border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]/80 ${
        previewMode ? 'rounded-[24px] border p-4 sm:p-5' : 'px-5 sm:px-9 py-6'
      }`}
    >
      {/* Header Row: Title, Optional Collection Tags, Subtle Hint & Boundary-Aware < > Arrows */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-accent)]">
            {t.stores.railEyebrow}
          </p>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="font-display text-2xl sm:text-[28px] font-semibold leading-tight text-[var(--color-text-primary)]">
              <AtelierProximityText>{t.stores.railTitle}</AtelierProximityText>
            </h3>
            <span className="text-xs font-medium tabular-nums text-[var(--color-text-muted)]">
              ({displayItems.length})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
          {displayItems.length > 0 && (
            <span
              data-testid={previewMode ? undefined : 'store-rail-scroll-hint'}
              className={`text-xs font-medium text-[var(--color-text-muted)] transition-opacity duration-300 ${
                hasInteracted ? 'opacity-45' : 'opacity-90'
              }`}
            >
              {t.stores.railHint}
            </span>
          )}

          {/* Left < and Right > Navigation Controls (visually fixed left/right in LTR and RTL) */}
          <div className="flex items-center gap-1.5" dir="ltr">
            <button
              type="button"
              onClick={() => handleStep('left')}
              disabled={!boundaries.canScrollLeft}
              aria-label={t.stores.railScrollLeftAria}
              data-testid={previewMode ? 'preview-rail-prev-btn' : 'store-rail-scroll-left'}
              className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-[var(--color-background-secondary)] disabled:hover:text-[var(--color-text-primary)] inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleStep('right')}
              disabled={!boundaries.canScrollRight}
              aria-label={t.stores.railScrollRightAria}
              data-testid={previewMode ? 'preview-rail-next-btn' : 'store-rail-scroll-right'}
              className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-[var(--color-background-secondary)] disabled:hover:text-[var(--color-text-primary)] inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Optional Owner-Curated Rail Collection Filter Tabs (Only when tags exist) */}
      {availableTags.length > 0 && (
        <div
          role="tablist"
          aria-label={t.stores.collectionsLabel}
          className="mt-3 flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={resolvedActiveTag === 'all'}
            onClick={() => setActiveTag('all')}
            className={`shrink-0 border-b-2 pb-1 text-xs font-semibold transition-colors ${
              resolvedActiveTag === 'all'
                ? 'border-[var(--color-text-accent)] text-[var(--color-text-primary)]'
                : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {t.stores.railFilterAll}
          </button>
          {availableTags.map((tag) => {
            const active = resolvedActiveTag === tag;
            return (
              <button
                key={tag}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTag(tag)}
                className={`shrink-0 border-b-2 pb-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[var(--color-text-accent)] text-[var(--color-text-primary)]'
                    : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                {getRailTagLabel(tag, t)}
              </button>
            );
          })}
        </div>
      )}

      {/* Rail Hardware + Hanging Products Stage */}
      {displayItems.length === 0 ? (
        <div
          data-testid={previewMode ? 'owner-rail-preview-empty' : 'store-rail-empty'}
          className="mt-4 rounded-[22px] border border-dashed border-[var(--color-border)] bg-[var(--color-background-secondary)]/55 px-5 py-7 text-center space-y-1.5"
        >
          <p className="font-display text-lg font-semibold text-[var(--color-text-primary)]">
            {t.stores.railEmptyTitle}
          </p>
          <p className="text-xs text-[var(--color-text-secondary)] max-w-md mx-auto">
            {t.stores.railEmptyDesc}
          </p>
        </div>
      ) : (
        <div className="relative mt-5">
          {/* Champagne Metallic Clothing Rail Bar & End Finials */}
          <div className="relative mx-1 sm:mx-2">
            <div
              aria-hidden="true"
              className="h-[5px] w-full rounded-full bg-gradient-to-b from-[#EFE5D2] via-[#C9B796] to-[#9F8C6C] shadow-[0_5px_12px_rgba(36,25,28,0.14)]"
            />
            <span
              aria-hidden="true"
              className="absolute -left-1 -top-[4px] w-2 h-3.5 rounded-full bg-[#B5A383]"
            />
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-[4px] w-2 h-3.5 rounded-full bg-[#B5A383]"
            />
          </div>

          {/* Horizontal Scrollable Track */}
          <div
            ref={trackRef}
            tabIndex={0}
            role="region"
            aria-label={t.stores.railTitle}
            data-testid={previewMode ? 'owner-rail-preview-track' : 'store-atelier-rail-track'}
            onScroll={handleScrollTrack}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            onPointerLeave={finishPointerDrag}
            onKeyDown={handleTrackKeyDown}
            className={`-mt-[12px] flex items-start gap-4 sm:gap-5 overflow-x-auto pb-3 pt-1 px-1 sm:px-2 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded-2xl ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {displayItems.map((item) => {
              const { product, formattedIndex, livePrice, isAvailable, config } = item;
              const isCustomImage = Boolean(product.customImageUrl);

              return (
                <button
                  key={product.id}
                  type="button"
                  data-testid={
                    previewMode
                      ? `owner-preview-rail-item-${product.id}`
                      : `store-rail-item-${product.id}`
                  }
                  onClick={() => {
                    if (pointerStateRef.current.didDrag) return;
                    onSelectProduct?.(product);
                  }}
                  aria-label={`${formattedIndex} ${product.name[language]} — ${t.common.currency}${livePrice}`}
                  className={`group relative w-[168px] sm:w-[196px] shrink-0 flex flex-col items-center text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded-2xl pb-1 ${
                    onSelectProduct ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div
                    className={`relative w-full flex flex-col items-center ${
                      reducedMotion
                        ? ''
                        : 'transition-transform duration-300 ease-out origin-top md:group-hover:-translate-y-1 md:group-hover:rotate-[0.6deg] active:scale-[0.985]'
                    }`}
                  >
                    {/* Champagne Hanger Hook Clasp */}
                    <div className="relative z-10 flex justify-center pointer-events-none">
                      <StoreRailHangerSvg gradientId={hangerGradientId} />
                    </div>

                    {/* Attached Editorial Price Tag suspended from the hanger */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-[18px] end-3 z-20 flex flex-col items-center origin-top rotate-[4deg] ${
                        reducedMotion
                          ? ''
                          : 'transition-transform duration-300 md:group-hover:rotate-[9deg]'
                      }`}
                    >
                      <span className="w-[1px] h-3 bg-[#B8A484]" />
                      <span
                        data-testid={
                          previewMode
                            ? `owner-preview-rail-price-${product.id}`
                            : `store-rail-price-${product.id}`
                        }
                        className="rounded-[5px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-2 py-0.5 text-[11px] font-semibold tabular-nums tracking-tight text-[var(--color-text-accent)] shadow-[var(--shadow-sm)]"
                      >
                        {t.common.currency}
                        {livePrice}
                      </span>
                    </div>

                    {/* Hanging Garment Display Plate (Untinted, Preserved Aspect Ratio) */}
                    <div className="relative -mt-1.5 w-[90%] aspect-[3/4] rounded-[18px] border border-[var(--color-border)] bg-[var(--color-background-secondary)] shadow-[var(--shadow-sm)] overflow-hidden flex items-center justify-center p-2">
                      {isCustomImage && product.customImageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={product.customImageUrl}
                          alt={product.name[language]}
                          loading="lazy"
                          draggable={false}
                          className="w-full h-full object-contain object-center select-none pointer-events-none"
                        />
                      ) : (
                        <Image
                          src={PRODUCT_IMAGES[product.imageKey]}
                          alt={product.name[language]}
                          fill
                          sizes="(max-width: 640px) 160px, 190px"
                          loading="lazy"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="object-contain object-center p-1.5 select-none pointer-events-none"
                        />
                      )}
                    </div>

                    {/* Sequential Editorial Numbering + Title + Honest Stock Status */}
                    <div className="mt-2 w-full px-2 space-y-0.5">
                      <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-[var(--color-text-muted)] tabular-nums">
                        <span
                          data-testid={
                            previewMode
                              ? `owner-preview-rail-index-${product.id}`
                              : `store-rail-index-${product.id}`
                          }
                        >
                          {formattedIndex}
                        </span>
                        {config.collectionTag && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tracking-normal font-medium text-[var(--color-text-accent)]">
                              {getRailTagLabel(config.collectionTag, t)}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[var(--color-text-primary)] line-clamp-1">
                        {product.name[language]}
                      </p>
                      {!isAvailable && (
                        <p
                          data-testid={`store-rail-unavailable-${product.id}`}
                          className="text-[11px] font-medium text-[var(--color-text-accent)]"
                        >
                          {t.stores.railOutOfStockLabel}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import type { Language, Product, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import { getStoreAtelierProfile } from '@/lib/store-atelier';
import {
  computeRailScrollBoundaries,
  computeRailStepDelta,
  type RailScrollBoundaryState,
} from '@/lib/store-rail';
import {
  canTriggerStoreStripCard,
  captureStoreCardOrigin,
  getHorizontalStripStores,
  type CapturedStoreCardHandle,
  type StoreFlyPhase,
} from '@/lib/stores-strip';
import { AtelierSectionHeader } from './AtelierMotion';
import { StoreFlyPreviewOverlay } from './StoreFlyPreviewOverlay';

interface HorizontalStoresStripProps {
  stores: readonly Store[];
  products: readonly Product[];
  language: Language;
  t: Translations;
  reducedMotion?: boolean;
  onOpenFullStorefront: (store: Store, originEl?: HTMLElement | null) => void;
  onSelectProduct: (product: Product) => void;
}

export function HorizontalStoresStrip({
  stores,
  products,
  language,
  t,
  reducedMotion = false,
  onOpenFullStorefront,
  onSelectProduct,
}: HorizontalStoresStripProps) {
  const isRtl = language === 'ar';
  const stripStores = useMemo(() => getHorizontalStripStores(stores), [stores]);

  const productCountByStore = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.storeId, (counts.get(product.storeId) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardElMapRef = useRef<Map<string, HTMLElement>>(new Map());
  const coverElMapRef = useRef<Map<string, HTMLElement>>(new Map());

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

  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [boundaries, setBoundaries] = useState<RailScrollBoundaryState>({
    canScrollLeft: false,
    canScrollRight: false,
    hasOverflow: false,
  });

  const [previewStore, setPreviewStore] = useState<Store | null>(null);
  const [previewOriginHandle, setPreviewOriginHandle] =
    useState<CapturedStoreCardHandle | null>(null);
  const previewPhaseRef = useRef<StoreFlyPhase>('closed');

  const updateScrollBoundaries = useCallback(() => {
    const el = trackRef.current;
    if (!el || stripStores.length === 0) {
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
  }, [isRtl, stripStores.length]);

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
  }, [updateScrollBoundaries, stripStores.length, language]);

  const handleTrackScroll = () => {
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

  const handleSelectStoreCard = (store: Store, cardEl: HTMLElement) => {
    if (pointerStateRef.current.didDrag) return;
    if (!canTriggerStoreStripCard(previewPhaseRef.current)) return;

    const coverEl = coverElMapRef.current.get(store.id) ?? null;
    const captured = captureStoreCardOrigin({
      storeId: store.id,
      cardEl,
      coverEl,
      triggerEl: cardEl,
      fallbackCoverSrc: PRODUCT_IMAGES[store.coverImageKey].src,
    });

    previewPhaseRef.current = 'opening';
    setPreviewOriginHandle(captured);
    setPreviewStore(store);
  };

  const handleClosePreviewComplete = useCallback(() => {
    previewPhaseRef.current = 'closed';
    setPreviewStore(null);
    setPreviewOriginHandle(null);
  }, []);

  if (stripStores.length === 0) {
    return null;
  }

  return (
    <>
      <section
        aria-label={t.home.storesStripTitle}
        data-testid="horizontal-stores-strip-section"
        className="space-y-4 pt-4 border-t border-[var(--color-border-subtle)]"
      >
        {/* Header Row with Right-Aligned Signature Burgundy < and > Controls */}
        <div className="space-y-1 px-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-accent)]">
            {t.home.storesStripEyebrow}
          </p>
          <AtelierSectionHeader
            title={t.home.storesStripTitle}
            subtitle={t.home.storesStripSubtitle}
            className="mb-1"
            action={
              <div className="flex items-center justify-end gap-3" dir="ltr">
                <span
                  className={`hidden md:inline text-xs font-medium text-[var(--color-text-muted)] transition-opacity duration-300 ${
                    hasInteracted ? 'opacity-45' : 'opacity-90'
                  }`}
                >
                  {t.home.storesStripHint}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep('left')}
                    disabled={!boundaries.canScrollLeft}
                    aria-label={t.home.storesStripPrevAria}
                    data-testid="stores-strip-prev-btn"
                    className="w-10 h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] hover:bg-[var(--color-button-primary-hover)] active:bg-[var(--color-button-primary-active)] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-[var(--color-button-primary)] inline-flex items-center justify-center shadow-[var(--shadow-sm)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep('right')}
                    disabled={!boundaries.canScrollRight}
                    aria-label={t.home.storesStripNextAria}
                    data-testid="stores-strip-next-btn"
                    className="w-10 h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] hover:bg-[var(--color-button-primary-hover)] active:bg-[var(--color-button-primary-active)] disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-[var(--color-button-primary)] inline-flex items-center justify-center shadow-[var(--shadow-sm)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            }
          />
        </div>

        {/* Horizontal Store Carousel Track */}
        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label={t.home.storesStripTitle}
          data-testid="stores-strip-track"
          onScroll={handleTrackScroll}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={finishPointerDrag}
          onPointerLeave={finishPointerDrag}
          onKeyDown={handleTrackKeyDown}
          className={`flex gap-5 overflow-x-auto pb-2 pt-1 select-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-[28px] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab snap-x snap-proximity'
          }`}
        >
          {stripStores.map((store) => {
            const profile = getStoreAtelierProfile(store);
            const count = productCountByStore.get(store.id) ?? 0;

            return (
              <button
                key={store.id}
                ref={(node) => {
                  if (node) {
                    cardElMapRef.current.set(store.id, node);
                  } else {
                    cardElMapRef.current.delete(store.id);
                  }
                }}
                type="button"
                data-testid={`stores-strip-card-${store.id}`}
                onClick={(e) => handleSelectStoreCard(store, e.currentTarget)}
                className="group shrink-0 w-[280px] sm:w-[320px] lg:w-[348px] h-[346px] snap-start text-start rounded-[28px] border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[transform,box-shadow] duration-300 flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                {/* Store Cover Photo + Scrim + Name */}
                <div
                  ref={(node) => {
                    if (node) {
                      coverElMapRef.current.set(store.id, node);
                    } else {
                      coverElMapRef.current.delete(store.id);
                    }
                  }}
                  data-store-strip-cover={store.id}
                  className="relative h-[196px] w-full shrink-0 overflow-hidden bg-[var(--color-surface-muted)]"
                >
                  <Image
                    src={PRODUCT_IMAGES[store.coverImageKey]}
                    alt={store.name[language]}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 280px, 348px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                  <div className="absolute bottom-3.5 inset-x-4 flex items-end justify-between gap-2.5 text-[#FAF4EC]">
                    <div className="min-w-0 flex items-center gap-2.5">
                      {store.logoUrl ? (
                        <span className="w-8 h-8 rounded-full overflow-hidden border border-white/75 shrink-0 bg-black/25">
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
                          className="w-8 h-8 rounded-full border border-white/60 flex items-center justify-center font-display text-xs font-semibold text-[#FAF4EC] shrink-0"
                          style={{ backgroundColor: store.accentColor }}
                          aria-hidden="true"
                        >
                          {profile?.monogram ??
                            store.name[language].slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        {profile?.heritageOrigin && (
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#FAF4EC]/80 truncate">
                            {profile.heritageOrigin[language]}
                          </p>
                        )}
                        <h3 className="font-display text-xl font-semibold leading-tight truncate">
                          {store.name[language]}
                        </h3>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#E8B9C8] text-[#E8B9C8]" />
                      {store.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Editorial Card Summary */}
                <div className="flex-1 w-full p-4 sm:p-5 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-accent)] truncate">
                      {profile?.fashionCategory[language] ?? store.tagline[language]}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed line-clamp-2">
                      {store.tagline[language]}
                    </p>
                  </div>

                  <div className="w-full pt-2.5 border-t border-[var(--color-border-subtle)] flex items-center justify-between text-xs text-[var(--color-text-muted)] tabular-nums">
                    <div className="flex items-center gap-2 truncate">
                      <span>
                        {count} {t.home.storesStripProductsCount}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {store.followers.toLocaleString('en-US')} {t.stores.followersCount}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[var(--color-text-accent)] font-semibold shrink-0 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">
                      <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <StoreFlyPreviewOverlay
        store={previewStore}
        products={products}
        originHandle={previewOriginHandle}
        language={language}
        t={t}
        reducedMotion={reducedMotion}
        onPhaseChange={(phase) => {
          previewPhaseRef.current = phase;
        }}
        onCloseComplete={handleClosePreviewComplete}
        onOpenFullStorefront={onOpenFullStorefront}
        onSelectProduct={onSelectProduct}
      />
    </>
  );
}

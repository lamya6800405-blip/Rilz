'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { AtelierProximityText } from './AtelierProximityText';
import {
  Heart,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import type {
  AddToCartFlyMeta,
  CartItem,
  Language,
  Order,
  Product,
  Store,
  StoreAtelierRailItem,
  StoreOriginRect,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES, STORE_EDITORIAL_IMAGES } from '@/lib/media';
import {
  computeStoreModalOriginOffset,
  filterStoreCollectionProducts,
  getStoreAtelierProfile,
  getStoreCollectionTabs,
  type StoreAtelierProfile,
} from '@/lib/store-atelier';
import { StoreAtelierProductCard } from './StoreAtelierProductCard';
import { StoreAtelierRail } from './StoreAtelierRail';
import { AtelierScrollTopCapsule } from './AtelierScrollTopCapsule';
import { STORE_SCROLL_TOP_SHOW_THRESHOLD_PX } from '@/lib/scroll-to-top';
import { isProductPubliclyVisible } from '@/lib/catalog-logic';
import type { CapturedProductCardHandle } from '@/lib/capture-card-origin';

interface StorefrontModalProps {
  store: Store | null;
  products: Product[];
  storeRailConfig?: readonly StoreAtelierRailItem[] | null;
  orders?: Order[];
  cart?: readonly CartItem[];
  language: Language;
  t: Translations;
  favorites: string[];
  reducedMotion?: boolean;
  originRect?: StoreOriginRect | null;
  hasProductModalOpen?: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onQuickAddVariant?: (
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

function getCollectionLabel(labelKey: string, t: Translations): string {
  const map = t.stores as unknown as Record<string, string>;
  return map[labelKey] ?? labelKey;
}

interface InnerStorefrontDialogProps {
  store: Store;
  products: Product[];
  storeRailConfig?: readonly StoreAtelierRailItem[] | null;
  orders: Order[];
  cart?: readonly CartItem[];
  language: Language;
  t: Translations;
  favorites: string[];
  reducedMotion: boolean;
  originRect: StoreOriginRect | null;
  hasProductModalOpen: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onQuickAddVariant?: (
    product: Product,
    color: string,
    size: string,
    flyMeta?: AddToCartFlyMeta
  ) => void;
  onOpenDetail: (product: Product, initialColor?: string, initialSize?: string) => void;
  onProductInteraction?: () => void;
}

function InnerStorefrontDialog({
  store,
  products,
  storeRailConfig,
  orders,
  cart,
  language,
  t,
  favorites,
  reducedMotion,
  originRect,
  hasProductModalOpen,
  onClose,
  onToggleFavorite,
  onQuickAdd,
  onQuickAddVariant,
  onOpenDetail,
  onProductInteraction,
}: InnerStorefrontDialogProps) {
  const profile: StoreAtelierProfile | null = useMemo(
    () => getStoreAtelierProfile(store),
    [store]
  );

  const storeProducts = useMemo(
    () =>
      products.filter((p) => p.storeId === store.id && isProductPubliclyVisible(p)),
    [products, store.id]
  );

  const tabs = useMemo(
    () => getStoreCollectionTabs(storeProducts, orders),
    [storeProducts, orders]
  );

  const [activeCollectionId, setActiveCollectionId] = useState<string>('all');
  const [hasSwitchedTab, setHasSwitchedTab] = useState<boolean>(false);
  const [cinemagraphPlaying, setCinemagraphPlaying] = useState<boolean>(
    () => Boolean(profile?.hasAmbientCinemagraph && !reducedMotion)
  );
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const effectiveTabId = tabs.some((tab) => tab.id === activeCollectionId)
    ? activeCollectionId
    : 'all';

  const filteredProducts = useMemo(
    () =>
      filterStoreCollectionProducts({
        storeProducts,
        orders,
        collectionId: effectiveTabId,
      }),
    [storeProducts, orders, effectiveTabId]
  );

  const savedInStoreCount = useMemo(
    () => storeProducts.filter((p) => favorites.includes(p.id)).length,
    [storeProducts, favorites]
  );

  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900;
  const originOffset = useMemo(
    () =>
      computeStoreModalOriginOffset({
        originRect,
        viewportWidth,
        viewportHeight,
      }),
    [originRect, viewportWidth, viewportHeight]
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !hasProductModalOpen) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, hasProductModalOpen]);

  const handleTabSelect = (tabId: string) => {
    setHasSwitchedTab(true);
    setActiveCollectionId(tabId);
    onProductInteraction?.();
  };

  const handleCardAdd = (
    product: Product,
    color: string,
    size: string,
    flyMeta?: AddToCartFlyMeta
  ) => {
    if (onQuickAddVariant) {
      onQuickAddVariant(product, color, size, flyMeta);
    } else {
      onQuickAdd(product, flyMeta);
    }
  };

  const storyMedia = profile
    ? STORE_EDITORIAL_IMAGES[profile.storyMediaKey]
    : PRODUCT_IMAGES[store.coverImageKey];

  const isSereneMonograph = profile?.layoutVariant === 'serene-monograph';
  const isSeasonalDiptych = profile?.layoutVariant === 'seasonal-diptych';
  const isMacroAtelier = profile?.layoutVariant === 'macro-atelier';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={store.name[language]}
      data-testid="storefront-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0.14 : 0.22, ease: 'easeOut' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-3 sm:p-6 overflow-hidden"
    >
      <motion.div
        data-testid="storefront-modal-panel"
        data-layout-variant={profile?.layoutVariant ?? 'custom-boutique'}
        initial={
          reducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                x: originOffset.x,
                y: originOffset.y,
                scale: originOffset.scale,
              }
        }
        animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
        exit={
          reducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                x: originOffset.x,
                y: originOffset.y,
                scale: originOffset.scale,
              }
        }
        transition={{
          duration: reducedMotion ? 0.14 : 0.28,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative w-full max-w-6xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col"
      >
        <div
          ref={scrollContainerRef}
          data-testid="storefront-modal-scroll"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-14"
        >
        {/* 1. Store Identity Header */}
        <header
          className={`relative px-5 sm:px-9 pt-7 pb-6 border-b border-[var(--color-border)] ${
            isSereneMonograph ? 'text-center' : ''
          }`}
          style={{
            background: `linear-gradient(135deg, ${store.accentColor}26 0%, transparent 72%)`,
          }}
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.stores.closeStore}
            className="absolute top-4 end-4 z-10 rounded-full bg-[var(--color-button-secondary)] text-[var(--color-button-secondary-text)] px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <X className="w-4 h-4" />
            <span>{t.stores.closeStore}</span>
          </button>

          <div
            className={`flex flex-col gap-5 ${
              isSereneMonograph
                ? 'items-center max-w-3xl mx-auto pt-11 sm:pt-3'
                : 'md:flex-row md:items-center pe-20 sm:pe-28'
            }`}
          >
            {/* House Monogram & Cover Seal */}
            <div className="relative inline-flex items-center shrink-0 self-start md:self-auto">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-[var(--color-surface)] shadow-[var(--shadow-md)]">
                {store.logoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={store.logoUrl}
                    alt={store.name[language]}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Image
                    src={PRODUCT_IMAGES[store.coverImageKey]}
                    alt={store.name[language]}
                    fill
                    sizes="96px"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
              {profile && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -end-1.5 z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-surface-elevated)] border border-[var(--color-border)] ring-2 ring-[var(--color-modal)] font-display text-xs font-semibold tracking-wider text-[var(--color-text-accent)] shadow-[var(--shadow-sm)]"
                >
                  {profile.monogram}
                </span>
              )}
            </div>

            <div className={`space-y-2 ${isSereneMonograph ? 'flex flex-col items-center' : ''}`}>
              {profile && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-accent)]">
                  <span>{profile.heritageOrigin[language]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.fashionCategory[language]}</span>
                </div>
              )}

              <div
                className={`flex flex-wrap items-center gap-3 ${
                  isSereneMonograph ? 'justify-center' : ''
                }`}
              >
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)] tracking-tight">
                  <AtelierProximityText>{store.name[language]}</AtelierProximityText>
                </h2>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1 text-xs font-semibold tabular-nums text-[var(--color-text-primary)]">
                  ★ {store.rating.toFixed(1)} · {store.followers.toLocaleString()}{' '}
                  {t.stores.followersCount}
                </span>

                <span
                  data-testid="store-saved-count"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1 text-xs font-semibold tabular-nums text-[var(--color-text-primary)]"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      savedInStoreCount > 0
                        ? 'fill-[var(--color-heart)] text-[var(--color-heart)]'
                        : 'text-[var(--color-text-muted)]'
                    }`}
                  />
                  <span>
                    {t.stores.savedCountLabel}: {savedInStoreCount}
                  </span>
                </span>
              </div>

              <p className="text-sm text-[var(--color-text-secondary)] max-w-2xl leading-relaxed">
                {store.tagline[language]}
              </p>

              <div
                className={`flex flex-wrap gap-2.5 pt-1 text-xs text-[var(--color-text-secondary)] ${
                  isSereneMonograph ? 'justify-center' : ''
                }`}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)]/92 border border-[var(--color-border-subtle)] px-3 py-1">
                  <Truck className="w-3.5 h-3.5 text-[var(--color-text-accent)] shrink-0" />
                  <span>{store.shippingPolicy[language]}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)]/92 border border-[var(--color-border-subtle)] px-3 py-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-text-accent)] shrink-0" />
                  <span>{store.returnPolicy[language]}</span>
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* 2. The Atelier Rail — Hanging Store Showroom immediately beneath Store Header */}
        <StoreAtelierRail
          store={store}
          products={storeProducts}
          railConfig={storeRailConfig}
          language={language}
          t={t}
          reducedMotion={reducedMotion}
          onSelectProduct={(product) => {
            onProductInteraction?.();
            onOpenDetail(product);
          }}
        />

        {/* 3. Boutique Collection — Navigation Tabs & Store Product Discovery Grid */}
        <section
          data-testid="store-atelier-products"
          aria-label={t.stores.storeCatalog}
          className="p-5 sm:p-9 space-y-6 border-b border-[var(--color-border-subtle)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
                {t.stores.collectionsLabel}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
                <AtelierProximityText>
                  {t.stores.storeCatalog} ({filteredProducts.length})
                </AtelierProximityText>
              </h3>
            </div>

            {/* Smooth Horizontal Scrollable Collection Tabs */}
            <div
              role="tablist"
              aria-label={t.stores.collectionsLabel}
              className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1"
            >
              {tabs.map((tab) => {
                const isActive = effectiveTabId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabSelect(tab.id)}
                    className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                      isActive
                        ? 'text-[var(--color-ink-on-pink)]'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`store-collection-pill-${store.id}`}
                        transition={{
                          duration: reducedMotion ? 0.08 : 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute inset-0 rounded-full bg-[var(--color-selected)] shadow-[var(--shadow-sm)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5 tabular-nums">
                      <span>{getCollectionLabel(tab.labelKey, t)}</span>
                      <span
                        className={`text-[11px] ${
                          isActive
                            ? 'text-[var(--color-ink-on-pink)]/80'
                            : 'text-[var(--color-text-muted)]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Store Product Grid or Honest Empty Collection State */}
          {filteredProducts.length === 0 ? (
            <div
              data-testid="store-empty-collection"
              className="rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] px-6 py-12 text-center space-y-3"
            >
              <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
                {t.stores.emptyCollectionTitle}
              </p>
              <p className="text-sm text-[var(--color-text-secondary)] max-w-md mx-auto">
                {t.stores.emptyCollectionDesc}
              </p>
              <button
                type="button"
                onClick={() => handleTabSelect('all')}
                className="inline-flex items-center justify-center rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2 text-xs font-semibold transition-colors"
              >
                {t.stores.viewAllCollection}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product, index) => (
                <StoreAtelierProductCard
                  key={product.id}
                  product={product}
                  cart={cart}
                  language={language}
                  t={t}
                  isFavorite={favorites.includes(product.id)}
                  index={index}
                  shouldAnimateEntrance={!hasSwitchedTab}
                  reducedMotion={reducedMotion}
                  onToggleFavorite={onToggleFavorite}
                  onAddVariantToBag={handleCardAdd}
                  onOpenDetail={onOpenDetail}
                  onProductInteraction={onProductInteraction}
                />
              ))}
            </div>
          )}
        </section>

        {/* 4. Personalized Atelier Story & House Signature (Below Boutique Collection) */}
        {profile ? (
          <section
            aria-label={t.stores.atelierEyebrow}
            data-testid="store-atelier-story"
            className="px-5 sm:px-9 py-6 border-b border-[var(--color-border-subtle)] bg-[var(--color-background)]/55"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Visual Frame */}
              <div className="relative rounded-[26px] overflow-hidden border border-[var(--color-border)] bg-[var(--color-background-secondary)] shadow-[var(--shadow-sm)] lg:col-span-5 lg:order-2">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <div
                    className={`relative w-full h-full transition-transform duration-500 ${
                      profile.hasAmbientCinemagraph && cinemagraphPlaying && !reducedMotion
                        ? 'animate-atelier-calm-drift'
                        : ''
                    }`}
                  >
                    <Image
                      src={storyMedia}
                      alt={`${store.name[language]} — ${t.stores.atelierEyebrow}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {profile.hasAmbientCinemagraph && (
                    <button
                      type="button"
                      onClick={() => setCinemagraphPlaying((p) => !p)}
                      aria-pressed={cinemagraphPlaying && !reducedMotion}
                      className="absolute bottom-3 end-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)]/92 backdrop-blur-sm border border-[var(--color-border)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors shadow-[var(--shadow-sm)] focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
                    >
                      {cinemagraphPlaying && !reducedMotion ? (
                        <Pause className="w-3 h-3 text-[var(--color-text-accent)]" />
                      ) : (
                        <Play className="w-3 h-3 text-[var(--color-text-accent)]" />
                      )}
                      <span>
                        {cinemagraphPlaying && !reducedMotion
                          ? t.stores.pauseCinemagraph
                          : t.stores.playCinemagraph}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Editorial Story Prose */}
              <div className="lg:col-span-7 lg:order-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-accent)]">
                    <Sparkles className="w-3.5 h-3.5" />
                    {t.stores.atelierEyebrow}
                  </span>
                  {isSeasonalDiptych && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--color-text-secondary)]">
                      <span className="w-2 h-2 rounded-full bg-[#619DC6]" aria-hidden="true" />
                      <span className="w-2 h-2 rounded-full bg-[#70263D]" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <p className="font-display text-xl sm:text-2xl leading-snug text-[var(--color-text-primary)]">
                  {profile.brandStory[language]}
                </p>

                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1 ${
                    isMacroAtelier
                      ? 'border-t border-[var(--color-border)] pt-3.5'
                      : ''
                  }`}
                >
                  <div className="rounded-[20px] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] p-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                      {t.stores.philosophyLabel}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {profile.designPhilosophy[language]}
                    </p>
                  </div>

                  <div className="rounded-[20px] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] p-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                      {t.stores.inspirationLabel}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {profile.collectionInspiration[language]}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section
            data-testid="store-atelier-story"
            className="px-5 sm:px-9 py-4 border-b border-[var(--color-border-subtle)] bg-[var(--color-background)]/45"
          >
            <p className="text-sm text-[var(--color-text-secondary)] max-w-3xl leading-relaxed">
              {store.description[language]}
            </p>
          </section>
        )}

        {/* 5. Compact Editorial Mood Board & House Palette (Strictly When Data Exists) */}
        {profile && profile.moodBoard.length > 0 && (
          <section
            aria-label={t.stores.moodBoardTitle}
            data-testid="store-mood-board"
            className="px-5 sm:px-9 py-6 space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div>
                <h4 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
                  <AtelierProximityText>{t.stores.moodBoardTitle}</AtelierProximityText>
                </h4>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {t.stores.moodBoardSubtitle}
                </p>
              </div>

              {profile.paletteSwatches.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    {t.stores.paletteLabel}:
                  </span>
                  {profile.paletteSwatches.map((swatch) => (
                    <span
                      key={swatch.hex}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] px-2.5 py-1 text-[11px] text-[var(--color-text-secondary)]"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[var(--color-border)] shrink-0"
                        style={{ backgroundColor: swatch.hex }}
                        aria-hidden="true"
                      />
                      <span>{swatch.name[language]}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {profile.moodBoard.map((tile) => (
                <figure
                  key={tile.id}
                  className="rounded-[22px] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] overflow-hidden"
                >
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[var(--color-background-secondary)]">
                    <Image
                      src={STORE_EDITORIAL_IMAGES[tile.imageKey]}
                      alt={tile.caption[language]}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <figcaption className="p-3.5 space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {tile.caption[language]}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      {tile.note[language]}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
        </div>

        <AtelierScrollTopCapsule
          language={language}
          label={t.bottomBar.scrollToTop}
          scrollContainerRef={scrollContainerRef}
          showThreshold={STORE_SCROLL_TOP_SHOW_THRESHOLD_PX}
          hasExternalModalOpen={hasProductModalOpen}
          testId="store-scroll-top-btn"
          gradientId="rilz-store-scroll-top-rim-gradient"
          fadeDurationSec={0.3}
          placementClassName="absolute bottom-[20px] right-[24px] z-50"
        />
      </motion.div>
    </motion.div>
  );
}

export function StorefrontModal({
  store,
  products,
  storeRailConfig,
  orders = [],
  cart,
  language,
  t,
  favorites,
  reducedMotion = false,
  originRect = null,
  hasProductModalOpen = false,
  onClose,
  onToggleFavorite,
  onQuickAdd,
  onQuickAddVariant,
  onOpenDetail,
  onProductInteraction,
}: StorefrontModalProps) {
  return (
    <AnimatePresence>
      {store && (
        <InnerStorefrontDialog
          key={store.id}
          store={store}
          products={products}
          storeRailConfig={storeRailConfig}
          orders={orders}
          cart={cart}
          language={language}
          t={t}
          favorites={favorites}
          reducedMotion={reducedMotion}
          originRect={originRect}
          hasProductModalOpen={hasProductModalOpen}
          onClose={onClose}
          onToggleFavorite={onToggleFavorite}
          onQuickAdd={onQuickAdd}
          onQuickAddVariant={onQuickAddVariant}
          onOpenDetail={onOpenDetail}
          onProductInteraction={onProductInteraction}
        />
      )}
    </AnimatePresence>
  );
}

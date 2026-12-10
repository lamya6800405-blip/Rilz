'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SlidersHorizontal, Snowflake, Sun, X } from 'lucide-react';
import type {
  AddToCartFlyMeta,
  HijabMaterialId,
  HijabTypeId,
  Language,
  Product,
  SeasonTheme,
  WomensFilterState,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { filterWomensProducts, isProductPubliclyVisible } from '@/lib/catalog-logic';
import { HIJAB_MATERIALS, HIJAB_TYPES } from '@/lib/marketplace-taxonomy';
import { ProductCard } from './ProductCard';
import type { CapturedProductCardHandle } from '@/lib/capture-card-origin';
import { AtelierStaggerGrid, AtelierStaggerItem } from './AtelierMotion';
import { AtelierProximityText } from './AtelierProximityText';
import { ATELIER_SPRING } from '@/lib/atelier-motion';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface WomensSectionProps {
  t: Translations;
  language: Language;
  products: Product[];
  filters: WomensFilterState;
  onChangeFilters: (next: WomensFilterState) => void;
  searchQuery: string;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onOpenDetail: (product: Product, origin?: CapturedProductCardHandle | null) => void;
}

export function WomensSection({
  t,
  language,
  products,
  filters,
  onChangeFilters,
  searchQuery,
  favorites,
  onToggleFavorite,
  onQuickAdd,
  onOpenDetail,
}: WomensSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const womensProducts = products.filter(
    (p) => p.department === 'womens' && isProductPubliclyVisible(p)
  );
  const inHijabsMode = filters.subTab === 'hijabs';
  const scopeProducts =
    filters.subTab === 'all' || filters.subTab === 'categories'
      ? womensProducts
      : womensProducts.filter((p) => p.womensCategory === filters.subTab);

  const filtered = filterWomensProducts(products, filters, searchQuery);

  const uniqueColors = Array.from(new Set(scopeProducts.flatMap((p) => p.colors)));
  const uniqueSizes = Array.from(new Set(scopeProducts.flatMap((p) => p.sizes)));
  const uniqueMaterials = Array.from(new Set(scopeProducts.map((p) => p.material.en)));
  const uniqueStyles = Array.from(new Set(scopeProducts.map((p) => p.style.en)));
  const uniqueLengths = Array.from(new Set(scopeProducts.map((p) => p.length)));

  const selectedMaterialIds = filters.materialIds ?? [];
  const activeHijabType = filters.hijabType ?? 'all';
  const activeHijabTypeDescriptor =
    activeHijabType !== 'all'
      ? HIJAB_TYPES.find((ht) => ht.id === activeHijabType) ?? null
      : null;

  const isSummer = filters.season === 'summer';
  const isWinter = filters.season === 'winter';

  const containerClass = isSummer
    ? 'theme-summer bg-[#619DC6] text-[#F4F0E2] border-[#A6C8E2]'
    : isWinter
    ? 'theme-winter bg-[#4B1426] text-[#EFEABB] border-[#558467]'
    : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border-[var(--color-border)]';

  const panelClass = isSummer
    ? 'bg-[#A6C8E2] text-[#0F2333] border-[#F4F0E2]/60'
    : isWinter
    ? 'bg-[#558467] text-[#EFEABB] border-[#EFEABB]/30'
    : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border-[var(--color-border)]';

  const cardSurfaceClass = isSummer
    ? 'bg-[#A6C8E2] text-[#0F2333]'
    : isWinter
    ? 'bg-[#558467] text-[#EFEABB]'
    : undefined;

  const chipActiveClass = isSummer
    ? 'bg-[#F4F0E2] text-[#0F2333] font-semibold shadow-xs'
    : isWinter
    ? 'bg-[#EFEABB] text-[#4B1426] font-semibold shadow-xs'
    : 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] font-semibold shadow-xs';

  const chipIdleClass = isSummer
    ? 'bg-[#619DC6]/30 text-[#0F2333] hover:bg-[#F4F0E2]/70'
    : isWinter
    ? 'bg-[#4B1426]/40 text-[#EFEABB] hover:bg-[#EFEABB]/25'
    : 'bg-[var(--color-surface-muted)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]';

  const seasonTabs: Array<{ id: SeasonTheme; label: string; icon?: React.ReactNode }> = [
    { id: 'all', label: t.womensFilters.allSeasons },
    { id: 'summer', label: t.womensFilters.summer, icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'winter', label: t.womensFilters.winter, icon: <Snowflake className="w-3.5 h-3.5" /> },
  ];

  const toggleHijabMaterial = (matId: HijabMaterialId) => {
    const exists = selectedMaterialIds.includes(matId);
    const next = exists
      ? selectedMaterialIds.filter((id) => id !== matId)
      : [...selectedMaterialIds, matId];
    onChangeFilters({
      ...filters,
      materialIds: next,
    });
  };

  const clearFilters = () => {
    onChangeFilters({
      ...filters,
      season: 'all',
      hijabType: 'all',
      materialIds: [],
      color: 'all',
      size: 'all',
      material: 'all',
      style: 'all',
      length: 'all',
      maxPrice: 600,
    });
  };

  return (
    <section
      data-season-theme={filters.season}
      className={`rounded-[34px] border p-5 sm:p-8 transition-colors duration-300 shadow-sm space-y-6 ${containerClass}`}
    >
      {/* Header + Season Palette Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          {inHijabsMode && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] opacity-80 mb-1">
              {t.womensFilters.hijabsEyebrow}
            </p>
          )}
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            <AtelierProximityText>
              {filters.subTab === 'dresses'
                ? t.womensNav.dresses
                : filters.subTab === 'abayas'
                ? t.womensNav.abayas
                : filters.subTab === 'hijabs'
                ? t.womensFilters.hijabsTitle
                : filters.subTab === 'casual'
                ? t.womensNav.casual
                : filters.subTab === 'evening'
                ? t.womensNav.evening
                : filters.subTab === 'categories'
                ? t.womensNav.categories
                : t.womensNav.womens}
            </AtelierProximityText>
          </h1>
          <p className="text-sm opacity-90 mt-1">
            {inHijabsMode ? `${t.womensFilters.hijabsSubtitle} · ` : ''}
            {filtered.length} {t.womensFilters.resultsCount}
            {isSummer && ` · ${t.womensFilters.summerBadge}`}
            {isWinter && ` · ${t.womensFilters.winterBadge}`}
          </p>
        </div>

        {/* Summer & Winter Seasonal Palette Selector via shadcn Tabs */}
        <Tabs
          value={filters.season}
          onValueChange={(nextSeason) =>
            onChangeFilters({ ...filters, season: nextSeason as SeasonTheme })
          }
        >
          <TabsList
            data-guide-target="womens-season-tabs"
            aria-label={t.womensFilters.season}
            className={`inline-flex flex-wrap items-center gap-1 rounded-[24px] sm:rounded-full p-1.5 border max-w-full ${panelClass}`}
          >
            {seasonTabs.map((s) => {
              const active = filters.season === s.id;
              return (
                <TabsTrigger
                  key={s.id}
                  value={s.id}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm transition-all whitespace-nowrap ${
                    active ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {s.icon}
                  {s.label}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      </div>

      {/* Dedicated Horizontal Hijab Type Bar matching Seasonal Selector styling */}
      {inHijabsMode && (
        <div className="space-y-2">
          <div
            data-guide-target="hijab-type-bar"
            role="group"
            aria-label={t.womensFilters.hijabTypesLabel}
            className={`inline-flex flex-wrap items-center gap-1.5 rounded-[24px] sm:rounded-full p-1.5 border max-w-full ${panelClass}`}
          >
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={ATELIER_SPRING}
              aria-pressed={activeHijabType === 'all'}
              onClick={() => onChangeFilters({ ...filters, hijabType: 'all' })}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer ${
                activeHijabType === 'all' ? chipActiveClass : chipIdleClass
              }`}
            >
              {t.womensFilters.allHijabTypes}
            </motion.button>
            {HIJAB_TYPES.map((ht) => {
              const active = activeHijabType === ht.id;
              return (
                <motion.button
                  key={ht.id}
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={ATELIER_SPRING}
                  aria-pressed={active}
                  title={ht.description[language]}
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      hijabType: ht.id as HijabTypeId,
                    })
                  }
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer ${
                    active ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {ht.label[language]}
                </motion.button>
              );
            })}
          </div>
          {activeHijabTypeDescriptor && (
            <p className="text-xs opacity-90 px-2">
              {activeHijabTypeDescriptor.description[language]}
            </p>
          )}
        </div>
      )}

      {/* Comprehensive Categories Filter Panel */}
      <div
        data-guide-target="womens-filters-panel"
        className={`rounded-[28px] border p-5 space-y-4 ${panelClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t.womensFilters.title}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-8 rounded-full px-3 text-xs font-semibold text-current hover:bg-white/15"
          >
            <X className="w-3.5 h-3.5" />
            {t.womensFilters.clearAll}
          </Button>
        </div>

        {/* Structured Hijab Materials multi-select when Hijabs section is active */}
        {inHijabsMode && (
          <div className="space-y-2 pb-1 border-b border-current/15">
            <p className="text-xs font-semibold">{t.womensFilters.hijabMaterialsLabel}</p>
            <div className="flex flex-wrap gap-1.5">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={ATELIER_SPRING}
                aria-pressed={selectedMaterialIds.length === 0}
                onClick={() => onChangeFilters({ ...filters, materialIds: [] })}
                className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                  selectedMaterialIds.length === 0 ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </motion.button>
              {HIJAB_MATERIALS.map((mat) => {
                const active = selectedMaterialIds.includes(mat.id);
                return (
                  <motion.button
                    key={mat.id}
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    transition={ATELIER_SPRING}
                    aria-pressed={active}
                    title={mat.description[language]}
                    onClick={() => toggleHijabMaterial(mat.id)}
                    className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                      active ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {mat.label[language]}
                  </motion.button>
                );
              })}
            </div>
            {selectedMaterialIds.length > 0 && (
              <p className="text-[11px] opacity-85">
                {selectedMaterialIds
                  .map((id) => {
                    const desc = HIJAB_MATERIALS.find((m) => m.id === id);
                    return desc ? `${desc.label[language]}: ${desc.description[language]}` : null;
                  })
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Colors */}
          <div>
            <p className="text-xs font-semibold mb-2">{t.womensFilters.color}</p>
            <div className="flex flex-wrap gap-1.5">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={ATELIER_SPRING}
                onClick={() => onChangeFilters({ ...filters, color: 'all' })}
                className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                  filters.color === 'all' ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </motion.button>
              {uniqueColors.map((c) => (
                <motion.button
                  key={c}
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  transition={ATELIER_SPRING}
                  onClick={() => onChangeFilters({ ...filters, color: c })}
                  className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                    filters.color === c ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {c}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <p className="text-xs font-semibold mb-2">{t.womensFilters.size}</p>
            <div className="flex flex-wrap gap-1.5">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={ATELIER_SPRING}
                onClick={() => onChangeFilters({ ...filters, size: 'all' })}
                className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                  filters.size === 'all' ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </motion.button>
              {uniqueSizes.map((s) => (
                <motion.button
                  key={s}
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  transition={ATELIER_SPRING}
                  onClick={() => onChangeFilters({ ...filters, size: s })}
                  className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                    filters.size === s ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {s}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Legacy Material, Style & Length chips for Dresses / Abayas / Casual / Evening */}
          {!inHijabsMode && (
            <>
              <div>
                <p className="text-xs font-semibold mb-2">{t.womensFilters.material}</p>
                <div className="flex flex-wrap gap-1.5">
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    transition={ATELIER_SPRING}
                    onClick={() => onChangeFilters({ ...filters, material: 'all' })}
                    className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                      filters.material === 'all' ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {t.womensFilters.all}
                  </motion.button>
                  {uniqueMaterials.map((m) => (
                    <motion.button
                      key={m}
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                      transition={ATELIER_SPRING}
                      onClick={() => onChangeFilters({ ...filters, material: m })}
                      className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                        filters.material === m ? chipActiveClass : chipIdleClass
                      }`}
                    >
                      {m}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold mb-2">{t.womensFilters.style}</p>
                <div className="flex flex-wrap gap-1.5">
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    transition={ATELIER_SPRING}
                    onClick={() => onChangeFilters({ ...filters, style: 'all' })}
                    className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                      filters.style === 'all' ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {t.womensFilters.all}
                  </motion.button>
                  {uniqueStyles.map((st) => (
                    <motion.button
                      key={st}
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                      transition={ATELIER_SPRING}
                      onClick={() => onChangeFilters({ ...filters, style: st })}
                      className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                        filters.style === st ? chipActiveClass : chipIdleClass
                      }`}
                    >
                      {st}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold mb-2">{t.womensFilters.length}</p>
                <div className="flex flex-wrap gap-1.5">
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    transition={ATELIER_SPRING}
                    onClick={() => onChangeFilters({ ...filters, length: 'all' })}
                    className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                      filters.length === 'all' ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {t.womensFilters.all}
                  </motion.button>
                  {uniqueLengths.map((len) => (
                    <motion.button
                      key={len}
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                      transition={ATELIER_SPRING}
                      onClick={() => onChangeFilters({ ...filters, length: len })}
                      className={`rounded-full px-3 py-1 text-xs capitalize transition-colors cursor-pointer ${
                        filters.length === len ? chipActiveClass : chipIdleClass
                      }`}
                    >
                      {len}
                    </motion.button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Price Range via shadcn Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span id="womens-price-range-label">{t.womensFilters.priceRange}</span>
              <span className="tabular-nums">
                {t.womensFilters.upTo} {t.common.currency}
                {filters.maxPrice}
              </span>
            </div>
            <Slider
              aria-labelledby="womens-price-range-label"
              min={20}
              max={600}
              step={5}
              value={[filters.maxPrice]}
              onValueChange={(nextVal) => {
                const numeric = Array.isArray(nextVal) ? nextVal[0] : nextVal;
                if (typeof numeric === 'number' && Number.isFinite(numeric)) {
                  onChangeFilters({ ...filters, maxPrice: numeric });
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className={`rounded-[28px] border p-10 text-center space-y-3 ${panelClass}`}>
          <p className="font-display text-2xl font-semibold">{t.womensFilters.emptyTitle}</p>
          <p className="text-sm opacity-85">{t.womensFilters.emptyDesc}</p>
          <Button
            type="button"
            variant="secondary"
            onClick={clearFilters}
            className={`rounded-full px-5 py-2 text-xs font-semibold ${chipActiveClass}`}
          >
            {t.womensFilters.clearAll}
          </Button>
        </div>
      ) : (
        <AtelierStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {filtered.map((product, index) => (
            <AtelierStaggerItem key={product.id} index={index}>
              <ProductCard
                product={product}
                language={language}
                t={t}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
                onQuickAdd={onQuickAdd}
                onOpenDetail={onOpenDetail}
                cardBgClass={cardSurfaceClass}
                cardScope="womens"
              />
            </AtelierStaggerItem>
          ))}
        </AtelierStaggerGrid>
      )}
    </section>
  );
}

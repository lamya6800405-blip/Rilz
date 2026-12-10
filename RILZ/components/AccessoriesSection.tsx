'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AtelierProximityText } from './AtelierProximityText';
import {
  Crown,
  Footprints,
  Gem,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Sun,
  Watch,
  X,
} from 'lucide-react';
import type {
  AccessoriesFilterState,
  AccessoriesSubTab,
  AccessoryDetailOption,
  AddToCartFlyMeta,
  BagMaterialId,
  BagTypeId,
  Language,
  Product,
  SeasonTheme,
  ShoeMaterialId,
  ShoeTypeId,
  SoleMaterialId,
  Store,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { filterAccessoriesProducts, isProductPubliclyVisible } from '@/lib/catalog-logic';
import {
  BAG_MATERIALS,
  BAG_MATERIAL_GROUPS,
  BAG_STANDARD_SIZES,
  BAG_TYPES,
  SHOE_EU_SIZES,
  SHOE_MATERIALS,
  SHOE_MATERIAL_GROUPS,
  SHOE_TYPES,
  SOLE_MATERIALS,
} from '@/lib/marketplace-taxonomy';
import { ProductCard } from './ProductCard';
import type { CapturedProductCardHandle } from '@/lib/capture-card-origin';
import { AtelierStaggerGrid, AtelierStaggerItem } from './AtelierMotion';
import { ATELIER_SPRING } from '@/lib/atelier-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface AccessoriesSectionProps {
  t: Translations;
  language: Language;
  products: Product[];
  stores?: Store[];
  filters: AccessoriesFilterState;
  onChangeFilters: (next: AccessoriesFilterState) => void;
  searchQuery: string;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onOpenDetail: (product: Product, origin?: CapturedProductCardHandle | null) => void;
}

export function AccessoriesSection({
  t,
  language,
  products,
  stores,
  filters,
  onChangeFilters,
  searchQuery,
  favorites,
  onToggleFavorite,
  onQuickAdd,
  onOpenDetail,
}: AccessoriesSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const accessories = products.filter(
    (p) => p.department === 'accessories' && isProductPubliclyVisible(p)
  );
  const inShoesMode = filters.subTab === 'shoes';
  const inBagsMode = filters.subTab === 'bags';

  const scopeProducts =
    filters.subTab === 'all' || filters.subTab === 'details'
      ? accessories
      : accessories.filter((p) => p.accessoryCategory === filters.subTab);

  const filtered = filterAccessoriesProducts(products, filters, searchQuery);
  const uniqueColors = Array.from(new Set(scopeProducts.flatMap((p) => p.colors)));

  const scopeSizes = inShoesMode
    ? Array.from(new Set([...SHOE_EU_SIZES, ...scopeProducts.flatMap((p) => p.sizes)]))
    : inBagsMode
    ? Array.from(new Set([...BAG_STANDARD_SIZES, ...scopeProducts.flatMap((p) => p.sizes)]))
    : [];

  const availableStores: Array<{ id: string; name: string }> = [];
  const seenStoreIds = new Set<string>();
  for (const p of scopeProducts) {
    if (seenStoreIds.has(p.storeId)) continue;
    seenStoreIds.add(p.storeId);
    const storeMatch = stores?.find((s) => s.id === p.storeId);
    availableStores.push({
      id: p.storeId,
      name: storeMatch ? storeMatch.name[language] : p.storeName,
    });
  }

  const activeSeason: SeasonTheme = filters.season ?? 'all';
  const isSummer = activeSeason === 'summer';
  const isWinter = activeSeason === 'winter';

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
    : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]';

  const subTabs: Array<{ id: AccessoriesSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'all', label: t.accessoriesNav.accessories, icon: <Gem className="w-4 h-4" /> },
    { id: 'shoes', label: t.accessoriesNav.shoes, icon: <Footprints className="w-4 h-4" /> },
    { id: 'bags', label: t.accessoriesNav.bags, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'watch', label: t.accessoriesNav.watch, icon: <Watch className="w-4 h-4" /> },
    { id: 'necklace', label: t.accessoriesNav.necklace, icon: <Sparkles className="w-4 h-4" /> },
    { id: 'earrings', label: t.accessoriesNav.earrings, icon: <Gem className="w-4 h-4" /> },
    { id: 'details', label: t.accessoriesNav.details, icon: <Crown className="w-4 h-4" /> },
  ];

  const seasonTabs: Array<{ id: SeasonTheme; label: string; icon?: React.ReactNode }> = [
    { id: 'all', label: t.womensFilters.allSeasons },
    { id: 'summer', label: t.womensFilters.summer, icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'winter', label: t.womensFilters.winter, icon: <Snowflake className="w-3.5 h-3.5" /> },
  ];

  const detailOptions: Array<{ id: AccessoryDetailOption; label: string }> = [
    { id: 'evening', label: t.accessoriesNav.eveningWear },
    { id: 'outing', label: t.accessoriesNav.outfit },
    { id: 'crown', label: t.accessoriesNav.crown },
    { id: 'wreath', label: t.accessoriesNav.wreath },
  ];

  const selectedMaterialIds = filters.materialIds ?? [];
  const activeShoeType = filters.shoeType ?? 'all';
  const activeBagType = filters.bagType ?? 'all';
  const activeSoleMaterial = filters.soleMaterialId ?? 'all';
  const activeSize = filters.size ?? 'all';
  const activeStoreId = filters.storeId ?? 'all';
  const maxPrice = filters.maxPrice ?? 600;

  const toggleMaterial = (matId: ShoeMaterialId | BagMaterialId) => {
    const exists = selectedMaterialIds.includes(matId);
    const next = exists
      ? selectedMaterialIds.filter((id) => id !== matId)
      : [...selectedMaterialIds, matId];
    onChangeFilters({
      ...filters,
      materialIds: next,
    });
  };

  const handleSubTabChange = (nextSubTab: AccessoriesSubTab) => {
    onChangeFilters({
      ...filters,
      subTab: nextSubTab,
      shoeType: 'all',
      bagType: 'all',
      materialIds: [],
      soleMaterialId: 'all',
      size: 'all',
      color: 'all',
      storeId: 'all',
    });
  };

  const resetCategoryFilters = () => {
    onChangeFilters({
      ...filters,
      season: 'all',
      shoeType: 'all',
      bagType: 'all',
      materialIds: [],
      soleMaterialId: 'all',
      size: 'all',
      maxPrice: 600,
      storeId: 'all',
      detailOption: 'all',
      color: 'all',
      specifyDetails: '',
    });
  };

  const resetAll = () => {
    onChangeFilters({
      subTab: 'all',
      season: 'all',
      shoeType: 'all',
      bagType: 'all',
      materialIds: [],
      soleMaterialId: 'all',
      size: 'all',
      maxPrice: 600,
      storeId: 'all',
      detailOption: 'all',
      color: 'all',
      specifyDetails: '',
    });
  };

  return (
    <section
      data-season-theme={activeSeason}
      className={`rounded-[34px] border p-5 sm:p-8 shadow-[var(--shadow-sm)] transition-colors duration-300 space-y-6 ${containerClass}`}
    >
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            <AtelierProximityText>
              {inShoesMode
                ? t.accessoriesNav.shoes
                : inBagsMode
                ? t.accessoriesNav.bags
                : t.accessoriesNav.title}
            </AtelierProximityText>
          </h1>
          <p className="text-sm opacity-85 mt-1 max-w-2xl">
            {t.accessoriesNav.subtitle} · {filtered.length} {t.womensFilters.resultsCount}
            {isSummer && ` · ${t.womensFilters.summerBadge}`}
            {isWinter && ` · ${t.womensFilters.winterBadge}`}
          </p>
        </div>

        {/* Dedicated Accessories Navigation Pills + Season Palette Switcher */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-start xl:items-end gap-2.5">
          <Tabs
            value={filters.subTab}
            onValueChange={(nextSubTab) => handleSubTabChange(nextSubTab as AccessoriesSubTab)}
          >
            <TabsList
              data-guide-target="accessories-tabs"
              aria-label={t.accessoriesNav.accessories}
              className={`flex flex-wrap items-center gap-1.5 rounded-[24px] sm:rounded-full border p-1.5 h-auto max-w-full ${panelClass}`}
            >
              {subTabs.map((tab) => {
                const active = filters.subTab === tab.id;
                return (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap ${
                      active ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

          <Tabs
            value={activeSeason}
            onValueChange={(nextSeason) =>
              onChangeFilters({ ...filters, season: nextSeason as SeasonTheme })
            }
          >
            <TabsList
              data-guide-target="accessories-season-tabs"
              aria-label={t.womensFilters.season}
              className={`inline-flex flex-wrap items-center gap-1 rounded-[24px] sm:rounded-full p-1.5 border max-w-full ${panelClass}`}
            >
              {seasonTabs.map((s) => {
                const active = activeSeason === s.id;
                return (
                  <TabsTrigger
                    key={s.id}
                    value={s.id}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-all whitespace-nowrap ${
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
      </div>

      {/* Horizontal Type Bar for Shoes or Bags */}
      {inShoesMode && (
        <div
          data-guide-target="shoe-type-bar"
          role="group"
          aria-label={t.accessoriesNav.shoeTypesLabel}
          className={`inline-flex flex-wrap items-center gap-1.5 rounded-[24px] sm:rounded-full p-1.5 border max-w-full ${panelClass}`}
        >
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={ATELIER_SPRING}
            aria-pressed={activeShoeType === 'all'}
            onClick={() => onChangeFilters({ ...filters, shoeType: 'all' })}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer ${
              activeShoeType === 'all' ? chipActiveClass : chipIdleClass
            }`}
          >
            {t.accessoriesNav.allShoeTypes}
          </motion.button>
          {SHOE_TYPES.map((st) => {
            const active = activeShoeType === st.id;
            return (
              <motion.button
                key={st.id}
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={ATELIER_SPRING}
                aria-pressed={active}
                title={st.description[language]}
                onClick={() => onChangeFilters({ ...filters, shoeType: st.id as ShoeTypeId })}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer ${
                  active ? chipActiveClass : chipIdleClass
                }`}
              >
                {st.label[language]}
              </motion.button>
            );
          })}
        </div>
      )}

      {inBagsMode && (
        <div
          data-guide-target="bag-type-bar"
          role="group"
          aria-label={t.accessoriesNav.bagTypesLabel}
          className={`inline-flex flex-wrap items-center gap-1.5 rounded-[24px] sm:rounded-full p-1.5 border max-w-full ${panelClass}`}
        >
          <motion.button
            type="button"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={ATELIER_SPRING}
            aria-pressed={activeBagType === 'all'}
            onClick={() => onChangeFilters({ ...filters, bagType: 'all' })}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer ${
              activeBagType === 'all' ? chipActiveClass : chipIdleClass
            }`}
          >
            {t.accessoriesNav.allBagTypes}
          </motion.button>
          {BAG_TYPES.map((bt) => {
            const active = activeBagType === bt.id;
            return (
              <motion.button
                key={bt.id}
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={ATELIER_SPRING}
                aria-pressed={active}
                title={bt.description[language]}
                onClick={() => onChangeFilters({ ...filters, bagType: bt.id as BagTypeId })}
                className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer ${
                  active ? chipActiveClass : chipIdleClass
                }`}
              >
                {bt.label[language]}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Structured Filters Panel */}
      {inShoesMode || inBagsMode ? (
        <div
          data-guide-target="accessories-category-filters"
          className={`rounded-[28px] border p-5 space-y-5 ${panelClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">
              {inShoesMode ? t.accessoriesNav.shoes : t.accessoriesNav.bags} ·{' '}
              {t.accessoriesNav.materialsLabel}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetCategoryFilters}
              className="h-8 rounded-full px-3 text-xs font-semibold text-current hover:bg-white/15"
            >
              <X className="w-3.5 h-3.5" />
              {t.womensFilters.clearAll}
            </Button>
          </div>

          {/* Grouped Materials */}
          <div className="space-y-3 border-b border-current/15 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={ATELIER_SPRING}
                aria-pressed={selectedMaterialIds.length === 0}
                onClick={() => onChangeFilters({ ...filters, materialIds: [] })}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedMaterialIds.length === 0 ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </motion.button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(inShoesMode ? SHOE_MATERIAL_GROUPS : BAG_MATERIAL_GROUPS).map((grp) => {
                const items = (inShoesMode ? SHOE_MATERIALS : BAG_MATERIALS).filter(
                  (m) => m.groupId === grp.id
                );
                return (
                  <div key={grp.id} className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80">
                      {grp.label[language]}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {items.map((mat) => {
                        const active = selectedMaterialIds.includes(mat.id);
                        return (
                          <motion.button
                            key={mat.id}
                            type="button"
                            whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                            transition={ATELIER_SPRING}
                            aria-pressed={active}
                            title={mat.description[language]}
                            onClick={() => toggleMaterial(mat.id)}
                            className={`rounded-full px-3 py-1 text-xs transition-colors cursor-pointer ${
                              active ? chipActiveClass : chipIdleClass
                            }`}
                          >
                            {mat.label[language]}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Secondary Grid: Sole (Shoes ONLY), Size, Color, Price, Store */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {inShoesMode && (
              <div data-guide-target="sole-material-filter">
                <p className="text-xs font-semibold mb-2">{t.accessoriesNav.soleMaterialLabel}</p>
                <div className="flex flex-wrap gap-1.5">
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    transition={ATELIER_SPRING}
                    aria-pressed={activeSoleMaterial === 'all'}
                    onClick={() => onChangeFilters({ ...filters, soleMaterialId: 'all' })}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      activeSoleMaterial === 'all' ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {t.accessoriesNav.allSoleMaterials}
                  </motion.button>
                  {SOLE_MATERIALS.map((sole) => {
                    const active = activeSoleMaterial === sole.id;
                    return (
                      <motion.button
                        key={sole.id}
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                        transition={ATELIER_SPRING}
                        aria-pressed={active}
                        title={sole.description[language]}
                        onClick={() =>
                          onChangeFilters({
                            ...filters,
                            soleMaterialId: sole.id as SoleMaterialId,
                          })
                        }
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          active ? chipActiveClass : chipIdleClass
                        }`}
                      >
                        {sole.label[language]}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size */}
            <div>
              <p className="text-xs font-semibold mb-2">{t.accessoriesNav.sizeLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  transition={ATELIER_SPRING}
                  onClick={() => onChangeFilters({ ...filters, size: 'all' })}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    activeSize === 'all' ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {t.womensFilters.all}
                </motion.button>
                {scopeSizes.map((sz) => (
                  <motion.button
                    key={sz}
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                    transition={ATELIER_SPRING}
                    onClick={() => onChangeFilters({ ...filters, size: sz })}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      activeSize === sz ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {sz}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <p className="text-xs font-semibold mb-2">{t.accessoriesNav.color}</p>
              <div className="flex flex-wrap gap-1.5">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  transition={ATELIER_SPRING}
                  onClick={() => onChangeFilters({ ...filters, color: 'all' })}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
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
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      filters.color === c ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {c}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Price & Store */}
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span id="accessories-price-range-label">
                    {t.accessoriesNav.priceRangeLabel}
                  </span>
                  <span className="tabular-nums">
                    {t.womensFilters.upTo} {t.common.currency}
                    {maxPrice}
                  </span>
                </div>
                <Slider
                  aria-labelledby="accessories-price-range-label"
                  min={50}
                  max={600}
                  step={10}
                  value={[maxPrice]}
                  onValueChange={(nextVal) => {
                    const numeric = Array.isArray(nextVal) ? nextVal[0] : nextVal;
                    if (typeof numeric === 'number' && Number.isFinite(numeric)) {
                      onChangeFilters({ ...filters, maxPrice: numeric });
                    }
                  }}
                />
              </div>

              {availableStores.length > 0 && (
                <div>
                  <p className="text-xs font-semibold mb-1.5">{t.accessoriesNav.storeLabel}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                      transition={ATELIER_SPRING}
                      onClick={() => onChangeFilters({ ...filters, storeId: 'all' })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        activeStoreId === 'all' ? chipActiveClass : chipIdleClass
                      }`}
                    >
                      {t.accessoriesNav.allStores}
                    </motion.button>
                    {availableStores.map((st) => (
                      <motion.button
                        key={st.id}
                        type="button"
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                        transition={ATELIER_SPRING}
                        onClick={() => onChangeFilters({ ...filters, storeId: st.id })}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          activeStoreId === st.id ? chipActiveClass : chipIdleClass
                        }`}
                      >
                        {st.name}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Details Interface (Evening Wear, Outfit, Crown, Wreath, Color, Specify Details) */
        <div className={`rounded-[28px] border p-5 space-y-4 ${panelClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">{t.accessoriesNav.detailsTitle}</h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetAll}
              className="h-8 rounded-full px-3 text-xs font-semibold text-current hover:bg-white/15"
            >
              <X className="w-3.5 h-3.5" />
              {t.accessoriesNav.resetDetails}
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
            {/* Evening Wear, Outfit, Crown, Wreath */}
            <div>
              <p className="text-xs font-semibold opacity-85 mb-2">
                {t.accessoriesNav.details}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {detailOptions.map((opt) => {
                  const active = filters.detailOption === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                      transition={ATELIER_SPRING}
                      onClick={() =>
                        onChangeFilters({
                          ...filters,
                          subTab: 'details',
                          detailOption: active ? 'all' : opt.id,
                        })
                      }
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active ? chipActiveClass : chipIdleClass
                      }`}
                    >
                      {opt.label}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Color */}
            <div>
              <p className="text-xs font-semibold opacity-85 mb-2">
                {t.accessoriesNav.color}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <motion.button
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                  transition={ATELIER_SPRING}
                  onClick={() => onChangeFilters({ ...filters, color: 'all' })}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      filters.color === c ? chipActiveClass : chipIdleClass
                    }`}
                  >
                    {c}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Specify Details via shadcn Input */}
            <div>
              <label
                htmlFor="specify-accessory-details"
                className="block text-xs font-semibold opacity-85 mb-2"
              >
                {t.accessoriesNav.specifyDetails}
              </label>
              <Input
                id="specify-accessory-details"
                type="text"
                value={filters.specifyDetails}
                onChange={(e) =>
                  onChangeFilters({ ...filters, specifyDetails: e.target.value })
                }
                placeholder={t.accessoriesNav.specifyPlaceholder}
                className="h-10 text-xs sm:text-sm bg-[var(--color-surface)] text-[var(--color-text-primary)]"
              />
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className={`rounded-[28px] border p-10 text-center space-y-3 ${panelClass}`}>
          <p className="font-display text-2xl font-semibold">
            {inShoesMode || inBagsMode
              ? t.accessoriesNav.emptyTitle
              : t.womensFilters.emptyTitle}
          </p>
          {(inShoesMode || inBagsMode) && (
            <p className="text-sm opacity-85">{t.accessoriesNav.emptyDesc}</p>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={inShoesMode || inBagsMode ? resetCategoryFilters : resetAll}
            className={`rounded-full px-5 py-2 text-xs font-semibold ${chipActiveClass}`}
          >
            {inShoesMode || inBagsMode
              ? t.womensFilters.clearAll
              : t.accessoriesNav.resetDetails}
          </Button>
        </div>
      ) : (
        <AtelierStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-3">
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
                cardScope="accessories"
              />
            </AtelierStaggerItem>
          ))}
        </AtelierStaggerGrid>
      )}
    </section>
  );
}

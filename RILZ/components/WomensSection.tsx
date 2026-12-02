'use client';

import React from 'react';
import { SlidersHorizontal, Snowflake, Sun, X } from 'lucide-react';
import type {
  AddToCartFlyMeta,
  Language,
  Product,
  SeasonTheme,
  WomensFilterState,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { filterWomensProducts } from '@/lib/catalog-logic';
import { ProductCard } from './ProductCard';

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
  onOpenDetail: (product: Product) => void;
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
  const womensProducts = products.filter((p) => p.department === 'womens');
  const filtered = filterWomensProducts(products, filters, searchQuery);

  const uniqueColors = Array.from(new Set(womensProducts.flatMap((p) => p.colors)));
  const uniqueSizes = Array.from(new Set(womensProducts.flatMap((p) => p.sizes)));
  const uniqueMaterials = Array.from(new Set(womensProducts.map((p) => p.material.en)));
  const uniqueStyles = Array.from(new Set(womensProducts.map((p) => p.style.en)));
  const uniqueLengths = Array.from(new Set(womensProducts.map((p) => p.length)));

  const isSummer = filters.season === 'summer';
  const isWinter = filters.season === 'winter';

  // Internal seasonal palette styling strictly for Summer & Winter tabs!
  // Summer: Primary #619DC6 (60%), Secondary #A6C8E2 (30%), Secondary 2 #F4F0E2 (10%)
  // Winter: Primary #4B1426 (60%), Secondary #558467 (30%), Secondary 2 #EFEABB (10%)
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
    ? 'bg-[#F4F0E2] text-[#0F2333] font-semibold'
    : isWinter
    ? 'bg-[#EFEABB] text-[#4B1426] font-semibold'
    : 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] font-semibold';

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

  const clearFilters = () => {
    onChangeFilters({
      ...filters,
      season: 'all',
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
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            {filters.subTab === 'dresses'
              ? t.womensNav.dresses
              : filters.subTab === 'abayas'
              ? t.womensNav.abayas
              : filters.subTab === 'casual'
              ? t.womensNav.casual
              : filters.subTab === 'evening'
              ? t.womensNav.evening
              : filters.subTab === 'categories'
              ? t.womensNav.categories
              : t.womensNav.womens}
          </h1>
          <p className="text-sm opacity-90 mt-1">
            {filtered.length} {t.womensFilters.resultsCount}
            {isSummer && ` · ${t.womensFilters.summerBadge}`}
            {isWinter && ` · ${t.womensFilters.winterBadge}`}
          </p>
        </div>

        {/* Summer & Winter Seasonal Palette Selector */}
        <div
          role="group"
          data-guide-target="womens-season-tabs"
          aria-label={t.womensFilters.season}
          className={`inline-flex flex-wrap items-center gap-1.5 rounded-full p-1.5 border ${panelClass}`}
        >
          {seasonTabs.map((s) => {
            const active = filters.season === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChangeFilters({ ...filters, season: s.id })}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm transition-all whitespace-nowrap ${
                  active ? chipActiveClass : chipIdleClass
                }`}
              >
                {s.icon}
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comprehensive Categories Filter Panel (Colors, Sizes, Materials, Styles, Lengths, Price Range) */}
      <div
        data-guide-target="womens-filters-panel"
        className={`rounded-[28px] border p-5 space-y-4 ${panelClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal className="w-4 h-4" />
            <span>{t.womensFilters.title}</span>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold underline-offset-2 hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            {t.womensFilters.clearAll}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Colors */}
          <div>
            <p className="text-xs font-semibold mb-2">{t.womensFilters.color}</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, color: 'all' })}
                className={`rounded-full px-3 py-1 text-xs ${
                  filters.color === 'all' ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </button>
              {uniqueColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, color: c })}
                  className={`rounded-full px-3 py-1 text-xs ${
                    filters.color === c ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <p className="text-xs font-semibold mb-2">{t.womensFilters.size}</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, size: 'all' })}
                className={`rounded-full px-3 py-1 text-xs ${
                  filters.size === 'all' ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </button>
              {uniqueSizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, size: s })}
                  className={`rounded-full px-3 py-1 text-xs ${
                    filters.size === s ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Materials */}
          <div>
            <p className="text-xs font-semibold mb-2">{t.womensFilters.material}</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, material: 'all' })}
                className={`rounded-full px-3 py-1 text-xs ${
                  filters.material === 'all' ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </button>
              {uniqueMaterials.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, material: m })}
                  className={`rounded-full px-3 py-1 text-xs ${
                    filters.material === m ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Styles */}
          <div>
            <p className="text-xs font-semibold mb-2">{t.womensFilters.style}</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, style: 'all' })}
                className={`rounded-full px-3 py-1 text-xs ${
                  filters.style === 'all' ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </button>
              {uniqueStyles.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, style: st })}
                  className={`rounded-full px-3 py-1 text-xs ${
                    filters.style === st ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Lengths */}
          <div>
            <p className="text-xs font-semibold mb-2">{t.womensFilters.length}</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, length: 'all' })}
                className={`rounded-full px-3 py-1 text-xs ${
                  filters.length === 'all' ? chipActiveClass : chipIdleClass
                }`}
              >
                {t.womensFilters.all}
              </button>
              {uniqueLengths.map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, length: len })}
                  className={`rounded-full px-3 py-1 text-xs capitalize ${
                    filters.length === len ? chipActiveClass : chipIdleClass
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <label htmlFor="womens-price-range">{t.womensFilters.priceRange}</label>
              <span className="tabular-nums">
                {t.womensFilters.upTo} {t.common.currency}
                {filters.maxPrice}
              </span>
            </div>
            <input
              id="womens-price-range"
              type="range"
              min={100}
              max={600}
              step={10}
              value={filters.maxPrice}
              onChange={(e) =>
                onChangeFilters({ ...filters, maxPrice: Number(e.target.value) })
              }
              className={`w-full ${
                isSummer
                  ? 'accent-[#619DC6]'
                  : isWinter
                  ? 'accent-[#EFEABB]'
                  : 'accent-[var(--color-brand-accent)]'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className={`rounded-[28px] border p-10 text-center space-y-3 ${panelClass}`}>
          <p className="font-display text-2xl font-semibold">{t.womensFilters.emptyTitle}</p>
          <p className="text-sm opacity-85">{t.womensFilters.emptyDesc}</p>
          <button
            type="button"
            onClick={clearFilters}
            className={`rounded-full px-5 py-2 text-xs font-semibold ${chipActiveClass}`}
          >
            {t.womensFilters.clearAll}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              language={language}
              t={t}
              isFavorite={favorites.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onQuickAdd={onQuickAdd}
              onOpenDetail={onOpenDetail}
              cardBgClass={cardSurfaceClass}
            />
          ))}
        </div>
      )}
    </section>
  );
}

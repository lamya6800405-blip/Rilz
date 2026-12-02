'use client';

import React from 'react';
import { Crown, Gem, Sparkles, Watch, X } from 'lucide-react';
import type {
  AccessoriesFilterState,
  AccessoriesSubTab,
  AccessoryDetailOption,
  AddToCartFlyMeta,
  Language,
  Product,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { filterAccessoriesProducts } from '@/lib/catalog-logic';
import { ProductCard } from './ProductCard';

interface AccessoriesSectionProps {
  t: Translations;
  language: Language;
  products: Product[];
  filters: AccessoriesFilterState;
  onChangeFilters: (next: AccessoriesFilterState) => void;
  searchQuery: string;
  favorites: string[];
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onOpenDetail: (product: Product) => void;
}

export function AccessoriesSection({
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
}: AccessoriesSectionProps) {
  const accessories = products.filter((p) => p.department === 'accessories');
  const filtered = filterAccessoriesProducts(products, filters, searchQuery);
  const uniqueColors = Array.from(new Set(accessories.flatMap((p) => p.colors)));

  const subTabs: Array<{ id: AccessoriesSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'all', label: t.accessoriesNav.accessories, icon: <Gem className="w-4 h-4" /> },
    { id: 'watch', label: t.accessoriesNav.watch, icon: <Watch className="w-4 h-4" /> },
    { id: 'necklace', label: t.accessoriesNav.necklace, icon: <Sparkles className="w-4 h-4" /> },
    { id: 'earrings', label: t.accessoriesNav.earrings, icon: <Gem className="w-4 h-4" /> },
    { id: 'details', label: t.accessoriesNav.details, icon: <Crown className="w-4 h-4" /> },
  ];

  const detailOptions: Array<{ id: AccessoryDetailOption; label: string }> = [
    { id: 'evening', label: t.accessoriesNav.eveningWear },
    { id: 'outing', label: t.accessoriesNav.outfit },
    { id: 'crown', label: t.accessoriesNav.crown },
    { id: 'wreath', label: t.accessoriesNav.wreath },
  ];

  const resetDetails = () => {
    onChangeFilters({
      subTab: 'all',
      detailOption: 'all',
      color: 'all',
      specifyDetails: '',
    });
  };

  return (
    <section className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)]">
            {t.accessoriesNav.title}
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1 max-w-2xl">
            {t.accessoriesNav.subtitle}
          </p>
        </div>

        {/* Dedicated Accessories Navigation Pills */}
        <div
          role="tablist"
          data-guide-target="accessories-tabs"
          aria-label={t.accessoriesNav.accessories}
          className="flex flex-wrap items-center gap-2 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1.5"
        >
          {subTabs.map((tab) => {
            const active = filters.subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilters({ ...filters, subTab: tab.id })}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                    : 'text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Details Interface (Evening Wear, Outfit, Crown, Wreath, Color, Specify Details) */}
      <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
            {t.accessoriesNav.detailsTitle}
          </h2>
          <button
            type="button"
            onClick={resetDetails}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--color-button-secondary)] px-3 py-1 text-xs font-semibold text-[var(--color-button-secondary-text)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            {t.accessoriesNav.resetDetails}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
          {/* Evening Wear, Outfit, Crown, Wreath */}
          <div>
            <p className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2">
              {t.accessoriesNav.details}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {detailOptions.map((opt) => {
                const active = filters.detailOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeFilters({
                        ...filters,
                        subTab: 'details',
                        detailOption: active ? 'all' : opt.id,
                      })
                    }
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color */}
          <div>
            <p className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2">
              {t.accessoriesNav.color}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, color: 'all' })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filters.color === 'all'
                    ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                    : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                {t.womensFilters.all}
              </button>
              {uniqueColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, color: c })}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    filters.color === c
                      ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Specify Details */}
          <div>
            <label
              htmlFor="specify-accessory-details"
              className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-2"
            >
              {t.accessoriesNav.specifyDetails}
            </label>
            <input
              id="specify-accessory-details"
              type="text"
              value={filters.specifyDetails}
              onChange={(e) =>
                onChangeFilters({ ...filters, specifyDetails: e.target.value })
              }
              placeholder={t.accessoriesNav.specifyPlaceholder}
              className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-4 py-2 text-xs sm:text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-10 text-center space-y-3">
          <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
            {t.womensFilters.emptyTitle}
          </p>
          <button
            type="button"
            onClick={resetDetails}
            className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2 text-xs font-semibold transition-colors"
          >
            {t.accessoriesNav.resetDetails}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-3">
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
            />
          ))}
        </div>
      )}
    </section>
  );
}

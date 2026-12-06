'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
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
import type { CapturedProductCardHandle } from '@/lib/capture-card-origin';
import { AtelierStaggerGrid, AtelierStaggerItem } from './AtelierMotion';
import { ATELIER_SPRING } from '@/lib/atelier-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
  onOpenDetail: (product: Product, origin?: CapturedProductCardHandle | null) => void;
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
  const prefersReducedMotion = Boolean(useReducedMotion());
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

        {/* Dedicated Accessories Navigation Pills via shadcn Tabs */}
        <Tabs
          value={filters.subTab}
          onValueChange={(nextSubTab) =>
            onChangeFilters({ ...filters, subTab: nextSubTab as AccessoriesSubTab })
          }
        >
          <TabsList
            data-guide-target="accessories-tabs"
            aria-label={t.accessoriesNav.accessories}
            className="flex flex-wrap items-center gap-1.5 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1.5 h-auto"
          >
            {subTabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap"
              >
                {tab.icon}
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Details Interface (Evening Wear, Outfit, Crown, Wreath, Color, Specify Details) */}
      <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
            {t.accessoriesNav.detailsTitle}
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={resetDetails}
            className="h-8 rounded-full px-3 text-xs font-semibold"
          >
            <X className="w-3.5 h-3.5" />
            {t.accessoriesNav.resetDetails}
          </Button>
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
                      active
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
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
            <p className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2">
              {t.accessoriesNav.color}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                transition={ATELIER_SPRING}
                onClick={() => onChangeFilters({ ...filters, color: 'all' })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filters.color === 'all'
                    ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                    : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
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
                    filters.color === c
                      ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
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
              className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-2"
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
              className="h-10 text-xs sm:text-sm"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-10 text-center space-y-3">
          <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
            {t.womensFilters.emptyTitle}
          </p>
          <Button
            type="button"
            variant="default"
            onClick={resetDetails}
            className="px-5 py-2 text-xs font-semibold"
          >
            {t.accessoriesNav.resetDetails}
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
                cardScope="accessories"
              />
            </AtelierStaggerItem>
          ))}
        </AtelierStaggerGrid>
      )}
    </section>
  );
}

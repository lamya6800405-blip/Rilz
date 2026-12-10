'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, Star, Store as StoreIcon } from 'lucide-react';
import type { Language, Product, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import {
  getProductTypeDescriptor,
  getRecommendedStoresByCategory,
} from '@/lib/marketplace-taxonomy';
import { AtelierSectionHeader } from './AtelierMotion';
import { Button } from '@/components/ui/button';

interface HomepageCategoryStoreRecommendationsProps {
  stores: Store[];
  products: Product[];
  language: Language;
  t: Translations;
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
  onNavigateCategory: (category: 'hijabs' | 'shoes' | 'bags') => void;
}

export function HomepageCategoryStoreRecommendations({
  stores,
  products,
  language,
  t,
  onOpenStorefront,
  onNavigateCategory,
}: HomepageCategoryStoreRecommendationsProps) {
  const sections: Array<{
    category: 'hijabs' | 'shoes' | 'bags';
    title: string;
    subtitle: string;
  }> = [
    {
      category: 'hijabs',
      title: t.home.featuredHijabStoresTitle,
      subtitle: t.home.featuredHijabStoresSubtitle,
    },
    {
      category: 'shoes',
      title: t.home.featuredShoeStoresTitle,
      subtitle: t.home.featuredShoeStoresSubtitle,
    },
    {
      category: 'bags',
      title: t.home.featuredBagStoresTitle,
      subtitle: t.home.featuredBagStoresSubtitle,
    },
  ];

  const nonEmptySections = sections
    .map((sec) => ({
      ...sec,
      recommendations: getRecommendedStoresByCategory(stores, products, sec.category, 3),
    }))
    .filter((sec) => sec.recommendations.length > 0);

  if (nonEmptySections.length === 0) return null;

  return (
    <div
      data-testid="homepage-category-store-recommendations"
      className="space-y-8 pt-6 border-t border-[var(--color-border-subtle)]"
    >
      {nonEmptySections.map((sec) => (
        <section
          key={sec.category}
          data-testid={`recommended-stores-${sec.category}`}
          className="space-y-4"
        >
          <AtelierSectionHeader
            title={sec.title}
            subtitle={sec.subtitle}
            className="px-1"
            action={
              <Button
                type="button"
                variant="secondary"
                data-testid={`view-all-${sec.category}-btn`}
                onClick={() => onNavigateCategory(sec.category)}
                className="h-9 px-5 text-xs font-semibold hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] inline-flex items-center gap-1.5"
              >
                <span>{t.home.viewAllCategoryBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Button>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sec.recommendations.map((rec) => {
              const { store, representativeProduct } = rec;
              const typeLabel = getProductTypeDescriptor(
                representativeProduct.productTypeId
              )?.shortLabel[language];

              return (
                <article
                  key={`${sec.category}-${store.id}`}
                  data-testid={`recommended-store-card-${sec.category}-${store.id}`}
                  className="group rounded-[26px] bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-all flex flex-col"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-[var(--color-background-secondary)]">
                    {representativeProduct.customImageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={representativeProduct.customImageUrl}
                        alt={representativeProduct.name[language]}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Image
                        src={PRODUCT_IMAGES[representativeProduct.imageKey]}
                        alt={representativeProduct.name[language]}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                    <span className="absolute top-3 end-3 inline-flex items-center gap-1 rounded-full bg-black/45 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-[#FAF4EC] tabular-nums">
                      <Star className="w-3 h-3 fill-[#E8B9C8] text-[#E8B9C8]" />
                      {store.rating.toFixed(1)}
                    </span>

                    <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2 text-[#FAF4EC]">
                      <div className="min-w-0 flex items-center gap-2">
                        {store.logoUrl ? (
                          <span className="w-7 h-7 rounded-full overflow-hidden border border-white/70 shrink-0 bg-black/25">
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
                            className="w-3 h-3 rounded-full border border-white/70 shrink-0"
                            style={{ backgroundColor: store.accentColor }}
                            aria-hidden="true"
                          />
                        )}
                        <h3 className="font-display text-xl font-semibold truncate">
                          {store.name[language]}
                        </h3>
                      </div>
                      <span className="text-[11px] font-medium text-[#FAF4EC]/90 shrink-0 tabular-nums">
                        {rec.categoryProductCount}{' '}
                        {rec.categoryProductCount === 1 && language === 'en'
                          ? 'piece'
                          : rec.categoryProductCount === 1 && language === 'fr'
                          ? 'pièce'
                          : t.home.recommendedPiecesCount}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-[var(--color-text-secondary)] line-clamp-2">
                        {store.tagline[language]}
                      </p>
                      <p className="text-xs font-medium text-[var(--color-text-primary)] truncate pt-1">
                        {representativeProduct.name[language]}
                        {typeLabel ? ` · ${typeLabel}` : ''} · {t.common.currency}
                        {representativeProduct.price}
                      </p>
                    </div>

                    <div className="flex items-center justify-end pt-2 border-t border-[var(--color-border-subtle)]">
                      <button
                        type="button"
                        data-testid={`recommended-visit-${sec.category}-${store.id}`}
                        onClick={(e) => onOpenStorefront(store, e.currentTarget)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-button-primary)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-button-primary-text)] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <StoreIcon className="w-3.5 h-3.5" />
                        <span>{t.home.recommendedVisitStore}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

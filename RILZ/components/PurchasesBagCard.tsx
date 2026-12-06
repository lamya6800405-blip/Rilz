'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { Heart, Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem, Language, Product, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES, STORE_EDITORIAL_IMAGES } from '@/lib/media';
import { getBagItemBounds, getStoreDisplayName } from '@/lib/purchases-experience';

interface PurchasesBagCardProps {
  item: CartItem;
  product: Product;
  cart: readonly CartItem[];
  stores: readonly Store[];
  language: Language;
  t: Translations;
  isDeleting: boolean;
  isAlreadyFavorite: boolean;
  onUpdateQty: (productId: string, color: string, size: string, delta: number) => void;
  onTriggerFlyRemove: (payload: {
    item: CartItem;
    product: Product;
    sourceEl: HTMLDivElement | null;
    sourceImgEl: HTMLImageElement | null;
    imageSrc: string;
    fallbackSrc: string;
  }) => void;
  onSaveToFavorites: (item: CartItem) => void;
  onOpenProductDetail?: (product: Product, color: string, size: string) => void;
}

export function PurchasesBagCard({
  item,
  product,
  cart,
  stores,
  language,
  t,
  isDeleting,
  isAlreadyFavorite,
  onUpdateQty,
  onTriggerFlyRemove,
  onSaveToFavorites,
  onOpenProductDetail,
}: PurchasesBagCardProps) {
  const imageBoxRef = useRef<HTMLDivElement | null>(null);
  const [imgBroken, setImgBroken] = useState(false);

  const bounds = getBagItemBounds(item, product, cart);
  const storeDisplayName = getStoreDisplayName(product, stores, language);
  const staticFallbackImage =
    STORE_EDITORIAL_IMAGES[bounds.imageKey] ??
    PRODUCT_IMAGES[product.imageKey] ??
    PRODUCT_IMAGES.dress_silk_evening;
  const resolvedCustomSrc =
    !imgBroken && bounds.customImageUrl ? bounds.customImageUrl : undefined;

  const handleTrashClick = () => {
    if (isDeleting) return;
    const container = imageBoxRef.current;
    const imgEl = container?.querySelector('img') as HTMLImageElement | null;
    const fallbackSrc = staticFallbackImage.src;
    const liveSrc =
      (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && (imgEl.currentSrc || imgEl.src)) ||
      resolvedCustomSrc ||
      fallbackSrc;

    onTriggerFlyRemove({
      item,
      product,
      sourceEl: container,
      sourceImgEl: imgEl,
      imageSrc: liveSrc,
      fallbackSrc,
    });
  };

  return (
    <article
      data-testid={`bag-item-card-${item.productId}`}
      data-variant-key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
      aria-busy={isDeleting}
      className={`rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 sm:p-5 transition-opacity duration-200 shadow-[var(--shadow-sm)] ${
        isDeleting ? 'opacity-45 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        {/* Portrait 3:4 Product Presentation */}
        <div
          ref={imageBoxRef}
          className="relative w-24 sm:w-[110px] aspect-[3/4] rounded-[18px] overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shrink-0 self-start"
        >
          {onOpenProductDetail ? (
            <button
              type="button"
              onClick={() => onOpenProductDetail(product, item.selectedColor, item.selectedSize)}
              aria-label={product.name[language]}
              className="relative block w-full h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              {resolvedCustomSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={resolvedCustomSrc}
                  alt={product.name[language]}
                  onError={() => setImgBroken(true)}
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Image
                  src={staticFallbackImage}
                  alt={product.name[language]}
                  fill
                  sizes="110px"
                  className="object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              )}
            </button>
          ) : resolvedCustomSrc ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={resolvedCustomSrc}
              alt={product.name[language]}
              onError={() => setImgBroken(true)}
              className="w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
          ) : (
            <Image
              src={staticFallbackImage}
              alt={product.name[language]}
              fill
              sizes="110px"
              className="object-cover object-center"
              referrerPolicy="no-referrer"
            />
          )}
        </div>

        {/* Editorial Details, Pricing & Actions */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="font-display italic text-[13px] tracking-[0.02em] text-[var(--color-text-accent)] truncate">
                {storeDisplayName}
              </p>
              <h2 className="font-display text-xl sm:text-[22px] font-semibold leading-snug text-[var(--color-text-primary)]">
                {product.name[language]}
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                {item.selectedColor} · {item.selectedSize}
              </p>
            </div>

            <div className="text-end shrink-0">
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t.purchases.lineSubtotalLabel}
              </p>
              <p
                data-testid={`bag-item-subtotal-${item.productId}`}
                className="text-base sm:text-lg font-bold tabular-nums text-[var(--color-text-accent)]"
              >
                {t.common.currency}
                {bounds.lineSubtotal}
              </p>
              {item.quantity > 1 && (
                <p className="text-[11px] tabular-nums text-[var(--color-text-muted)]">
                  {t.common.currency}
                  {bounds.unitPrice} × {item.quantity}
                </p>
              )}
            </div>
          </div>

          {/* Quantity Controls + Save to Favorites + Fly-to-Bin Trash Action */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-[var(--color-border-subtle)]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!bounds.canDecrease || isDeleting}
                aria-label={`${t.purchases.decreaseQtyAria}: ${product.name[language]}`}
                data-testid={`bag-qty-dec-${item.productId}`}
                onClick={() =>
                  onUpdateQty(item.productId, item.selectedColor, item.selectedSize, -1)
                }
                className="w-10 h-10 rounded-full inline-flex items-center justify-center bg-[var(--color-surface)] border border-[var(--color-brand-accent)]/35 text-[var(--color-text-accent)] hover:bg-[var(--color-brand-secondary-soft)] transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <Minus className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>

              <span
                data-testid={`bag-qty-val-${item.productId}`}
                className="min-w-[28px] text-center text-sm font-semibold tabular-nums text-[var(--color-text-primary)]"
              >
                {item.quantity}
              </span>

              <button
                type="button"
                disabled={!bounds.canIncrease || isDeleting}
                aria-label={`${t.purchases.increaseQtyAria}: ${product.name[language]}`}
                title={!bounds.canIncrease ? t.purchases.maxStockReached : undefined}
                data-testid={`bag-qty-inc-${item.productId}`}
                onClick={() =>
                  onUpdateQty(item.productId, item.selectedColor, item.selectedSize, 1)
                }
                className="w-10 h-10 rounded-full inline-flex items-center justify-center bg-[var(--color-surface)] border border-[var(--color-brand-accent)]/35 text-[var(--color-text-accent)] hover:bg-[var(--color-brand-secondary-soft)] transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => onSaveToFavorites(item)}
                data-testid={`bag-save-fav-${item.productId}`}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-brand-secondary-soft)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-accent)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    isAlreadyFavorite ? 'fill-[var(--color-text-accent)]' : ''
                  }`}
                  strokeWidth={1.5}
                />
                <span>{t.purchases.saveToFavorites}</span>
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleTrashClick}
                title={t.purchases.removeItemAria}
                aria-label={`${t.purchases.removeItemAria}: ${product.name[language]}`}
                data-testid={`bag-remove-item-${item.productId}`}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full inline-flex items-center justify-center bg-[var(--color-surface)] hover:bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-accent)]/40 text-[var(--color-text-accent)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {!bounds.canIncrease && (
            <p className="text-[11px] text-[var(--color-text-muted)]">
              {t.purchases.maxStockReached}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

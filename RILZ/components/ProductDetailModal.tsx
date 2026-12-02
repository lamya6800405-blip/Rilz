'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { Check, Heart, ShoppingBag, Sparkles, Store as StoreIcon, X } from 'lucide-react';
import type { AddToCartFlyMeta, Language, Product, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';

interface ProductDetailModalProps {
  product: Product | null;
  store: Store | undefined;
  language: Language;
  t: Translations;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (
    productId: string,
    color: string,
    size: string,
    meta?: AddToCartFlyMeta
  ) => void;
  onOpenStore: (store: Store) => void;
}

export function ProductDetailModal({
  product,
  store,
  language,
  t,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToCart,
  onOpenStore,
}: ProductDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [tryOnPreview, setTryOnPreview] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement | null>(null);

  if (!product) return null;

  const activeColor = selectedColor || product.colors[0] || 'Standard';
  const activeSize = selectedSize || product.sizes[0] || 'One Size';
  const imageSrc = PRODUCT_IMAGES[product.imageKey];

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const container = imageContainerRef.current;
    const imgEl = container?.querySelector(
      `img[data-fly-product-id="${product.id}"]`
    ) as HTMLImageElement | null;
    const fallbackSrc = product.customImageUrl || imageSrc.src;
    const liveSrc =
      (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && (imgEl.currentSrc || imgEl.src)) ||
      imgEl?.currentSrc ||
      fallbackSrc;
    onAddToCart(product.id, activeColor, activeSize, {
      productId: product.id,
      sourceEl: container ?? imgEl,
      sourceImgEl: imgEl,
      imageSrc: liveSrc,
      fallbackSrc,
      imageFit: 'cover',
      alt: product.name[language],
      userTriggered: true,
      eventTimeStamp: e.timeStamp,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name[language]}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] backdrop-blur-[2px] p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden my-8">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="absolute top-4 end-4 z-10 rounded-full bg-[var(--color-button-secondary)] text-[var(--color-button-secondary-text)] p-2.5 hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Studio Imagery (untinted photography) */}
          <div
            ref={imageContainerRef}
            className="relative min-h-[340px] md:min-h-[480px] bg-[var(--color-background-secondary)]"
          >
            {product.customImageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={product.customImageUrl}
                alt={product.name[language]}
                data-fly-product-id={product.id}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                  tryOnPreview ? 'scale-[1.03] saturate-110' : ''
                }`}
                referrerPolicy="no-referrer"
              />
            ) : (
              <Image
                src={imageSrc}
                alt={product.name[language]}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                data-fly-product-id={product.id}
                className={`object-cover transition-all duration-500 ${
                  tryOnPreview ? 'scale-[1.03] saturate-110' : ''
                }`}
                referrerPolicy="no-referrer"
              />
            )}
            {tryOnPreview && (
              <div className="absolute inset-x-4 bottom-4 rounded-[22px] bg-[var(--color-surface)]/95 border border-[var(--color-brand-secondary)] p-3 text-xs text-[var(--color-text-primary)] shadow-[var(--shadow-md)]">
                <p className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                  {t.productModal.tryOnActive} ({activeColor} · {activeSize})
                </p>
                <p className="text-[var(--color-text-secondary)] mt-0.5">
                  {t.productModal.tryOnDesc}
                </p>
              </div>
            )}
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="flex flex-col justify-between p-6 sm:p-8 gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pe-8">
                {store ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStore(store);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3.5 py-1 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                  >
                    <StoreIcon className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                    {product.storeName}
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                    {product.storeName}
                  </span>
                )}

                <span className="text-xs font-medium text-[var(--color-text-muted)] tabular-nums">
                  {product.stock} {t.productModal.inStock}
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
                  {product.name[language]}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {product.description[language]}
                </p>
              </div>

              <div className="flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-bold text-[var(--color-text-accent)]">
                  {t.common.currency}
                  {product.price}
                </span>
                {product.originalPrice && (
                  <span className="text-sm line-through text-[var(--color-text-muted)]">
                    {t.common.currency}
                    {product.originalPrice}
                  </span>
                )}
              </div>

              {/* Color Selection */}
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-2">
                  {t.productModal.selectColor}: <span className="font-normal text-[var(--color-text-secondary)]">{activeColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        activeColor === c
                          ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] font-semibold'
                          : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)] mb-2">
                  {t.productModal.selectSize}: <span className="font-normal text-[var(--color-text-secondary)]">{activeSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        activeSize === s
                          ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                          : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                  {t.productModal.smartSizeLabel}
                </p>
              </div>

              {/* Material & Style details */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-text-secondary)] pt-1">
                <span>
                  {t.productModal.material}: <strong className="text-[var(--color-text-primary)]">{product.material[language]}</strong>
                </span>
                <span>·</span>
                <span>
                  {t.productModal.style}: <strong className="text-[var(--color-text-primary)]">{product.style[language]}</strong>
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[var(--color-border)]">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] active:bg-[var(--color-button-primary-active)] text-[var(--color-button-primary-text)] px-5 py-3 text-sm font-semibold transition-colors shadow-[var(--shadow-sm)]"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      {t.productModal.addedToBag}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      {t.productModal.addToBag}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  aria-label={t.productModal.saveFavorite}
                  className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold border border-[var(--color-border)] transition-colors ${
                    isFavorite
                      ? 'bg-[var(--color-selected)] text-[var(--color-heart)]'
                      : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setTryOnPreview((prev) => !prev)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] hover:border-[var(--color-brand-secondary)] hover:bg-[var(--color-hover)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                {tryOnPreview ? t.productModal.tryOnActive : t.productModal.tryOnBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

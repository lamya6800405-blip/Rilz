'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { Language, Product, Store, StoreAtelierRailItem } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import {
  addProductToStoreRail,
  getEffectiveStoreRailConfig,
  getProductTotalAvailableStock,
  normalizeStoreRailItems,
  removeProductFromStoreRail,
  reorderStoreRailItems,
  toggleStoreRailItemEnabled,
  updateStoreRailItemTag,
} from '@/lib/store-rail';
import { StoreAtelierRail } from './StoreAtelierRail';
import { Button } from '@/components/ui/button';
import { AtelierProximityText } from './AtelierProximityText';

interface ManageAtelierRailModalProps {
  open: boolean;
  store: Store;
  products: readonly Product[];
  savedConfig?: readonly StoreAtelierRailItem[] | null;
  language: Language;
  t: Translations;
  reducedMotion?: boolean;
  onSave: (storeId: string, nextItems: StoreAtelierRailItem[]) => void;
  onClose: () => void;
}

const RAIL_TAG_KEYS = ['signature', 'evening', 'seasonal', 'essentials', 'accessories'] as const;

function InnerManageAtelierRailDialog({
  store,
  products,
  savedConfig,
  language,
  t,
  reducedMotion = false,
  onSave,
  onClose,
}: Omit<ManageAtelierRailModalProps, 'open'>) {
  const storeProducts = useMemo(
    () => products.filter((p) => p.storeId === store.id),
    [products, store.id]
  );

  const productById = useMemo(
    () => new Map(storeProducts.map((p) => [p.id, p])),
    [storeProducts]
  );

  const [draftItems, setDraftItems] = useState<StoreAtelierRailItem[]>(() =>
    getEffectiveStoreRailConfig(store.id, products, savedConfig)
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const railProductIds = useMemo(
    () => new Set(draftItems.map((item) => item.productId)),
    [draftItems]
  );

  const enabledPositionMap = useMemo(() => {
    const map = new Map<string, number>();
    let seq = 0;
    for (const item of draftItems) {
      if (item.enabled && productById.has(item.productId)) {
        seq += 1;
        map.set(item.productId, seq);
      }
    }
    return map;
  }, [draftItems, productById]);

  const handleMove = (fromIdx: number, toIdx: number) => {
    setDraftItems((prev) => reorderStoreRailItems(prev, fromIdx, toIdx));
  };

  const handleToggleEnabled = (productId: string) => {
    setDraftItems((prev) => toggleStoreRailItemEnabled(prev, productId));
  };

  const handleTagChange = (productId: string, nextTag: string) => {
    setDraftItems((prev) => updateStoreRailItemTag(prev, productId, nextTag || undefined));
  };

  const handleRemoveFromRail = (productId: string) => {
    setDraftItems((prev) => removeProductFromStoreRail(prev, productId));
  };

  const handleAddToRail = (productId: string) => {
    setDraftItems((prev) =>
      addProductToStoreRail({
        storeId: store.id,
        productId,
        items: prev,
        allProducts: products,
      })
    );
  };

  const handleSavePublish = () => {
    const normalized = normalizeStoreRailItems(store.id, draftItems, products);
    onSave(store.id, normalized);
    onClose();
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={t.ownerDashboard.manageRailTitle}
      data-testid="manage-rail-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0.12 : 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--color-overlay)] p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div
        data-testid="manage-rail-modal-panel"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
        transition={{ duration: reducedMotion ? 0.12 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-5xl rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden my-3 sm:my-6"
      >
        {/* Modal Header */}
        <header className="flex items-start justify-between gap-4 px-5 sm:px-8 pt-6 pb-5 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-accent)]">
              {store.name[language]}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
              <AtelierProximityText>{t.ownerDashboard.manageRailTitle}</AtelierProximityText>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
              {t.ownerDashboard.manageRailSubtitle}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.ownerDashboard.cancelRailBtn}
            data-testid="manage-rail-close-x"
            className="shrink-0 w-9 h-9 rounded-full bg-[var(--color-button-secondary)] text-[var(--color-button-secondary-text)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 sm:p-8 space-y-6">
          {/* 1. Live Storefront Preview */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              {t.ownerDashboard.railPreviewTitle}
            </p>
            <StoreAtelierRail
              store={store}
              products={products}
              railConfig={draftItems}
              language={language}
              t={t}
              reducedMotion={reducedMotion}
              previewMode
            />
          </div>

          {/* 2. Hanging Sequence List (Drag & Drop + Move Up/Down + Enable/Disable + Collection Tag) */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h3 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">
                <AtelierProximityText>
                  {t.ownerDashboard.railOrderListTitle} ({draftItems.length})
                </AtelierProximityText>
              </h3>
              <p className="text-xs text-[var(--color-text-muted)]">
                {t.ownerDashboard.dragReorderHint}
              </p>
            </div>

            {draftItems.length === 0 ? (
              <div
                data-testid="manage-rail-empty-draft"
                className="rounded-[22px] border border-dashed border-[var(--color-border)] bg-[var(--color-background-secondary)]/55 p-6 text-center text-xs text-[var(--color-text-secondary)]"
              >
                {t.ownerDashboard.railEmptyOwnerMsg}
              </div>
            ) : (
              <ul className="space-y-2.5" data-testid="manage-rail-draft-list">
                {draftItems.map((item, idx) => {
                  const product = productById.get(item.productId);
                  if (!product) return null;
                  const seqNum = enabledPositionMap.get(item.productId);
                  const stockCount = getProductTotalAvailableStock(product);
                  const isDragOver = dragOverIndex === idx && draggedIndex !== idx;

                  return (
                    <li
                      key={item.productId}
                      draggable
                      data-testid={`manage-rail-row-${item.productId}`}
                      onDragStart={(e) => {
                        setDraggedIndex(idx);
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('text/plain', String(idx));
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverIndex !== idx) {
                          setDragOverIndex(idx);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const rawFrom = e.dataTransfer.getData('text/plain');
                        const parsedFrom =
                          draggedIndex !== null ? draggedIndex : Number.parseInt(rawFrom, 10);
                        if (Number.isInteger(parsedFrom) && parsedFrom !== idx) {
                          handleMove(parsedFrom, idx);
                        }
                        setDraggedIndex(null);
                        setDragOverIndex(null);
                      }}
                      onDragEnd={() => {
                        setDraggedIndex(null);
                        setDragOverIndex(null);
                      }}
                      className={`flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-[20px] border p-3.5 transition-all ${
                        isDragOver
                          ? 'border-[var(--color-text-accent)] bg-[var(--color-brand-secondary-soft)]/50'
                          : 'border-[var(--color-border)] bg-[var(--color-background-secondary)]'
                      } ${!item.enabled ? 'opacity-65' : ''}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="cursor-grab active:cursor-grabbing text-[var(--color-text-muted)] shrink-0"
                          aria-hidden="true"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>

                        <span className="w-7 text-xs font-semibold tabular-nums text-[var(--color-text-muted)] shrink-0">
                          {seqNum ? String(seqNum).padStart(2, '0') : '—'}
                        </span>

                        <div className="relative w-12 h-14 rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
                          {product.customImageUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={product.customImageUrl}
                              alt={product.name[language]}
                              className="w-full h-full object-contain p-0.5"
                            />
                          ) : (
                            <Image
                              src={PRODUCT_IMAGES[product.imageKey]}
                              alt={product.name[language]}
                              fill
                              sizes="48px"
                              referrerPolicy="no-referrer"
                              className="object-contain p-0.5"
                            />
                          )}
                        </div>

                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
                            {product.name[language]}
                          </p>
                          <p className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                            {t.common.currency}
                            {product.price} · {stockCount} {t.ownerDashboard.stockLabel}
                          </p>
                        </div>
                      </div>

                      {/* Controls: Tag, Up/Down, Visibility Toggle, Remove from Rail */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          aria-label={`${t.ownerDashboard.collectionTagLabel} — ${product.name[language]}`}
                          data-testid={`manage-rail-tag-${item.productId}`}
                          value={item.collectionTag ?? ''}
                          onChange={(e) => handleTagChange(item.productId, e.target.value)}
                          className="h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]"
                        >
                          <option value="">{t.ownerDashboard.tagNone}</option>
                          {RAIL_TAG_KEYS.map((tagKey) => (
                            <option key={tagKey} value={tagKey}>
                              {t.stores.railTags[tagKey]}
                            </option>
                          ))}
                        </select>

                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMove(idx, idx - 1)}
                            aria-label={`${t.ownerDashboard.moveUpAria}: ${product.name[language]}`}
                            data-testid={`manage-rail-up-${item.productId}`}
                            className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] disabled:opacity-35 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === draftItems.length - 1}
                            onClick={() => handleMove(idx, idx + 1)}
                            aria-label={`${t.ownerDashboard.moveDownAria}: ${product.name[language]}`}
                            data-testid={`manage-rail-down-${item.productId}`}
                            className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] disabled:opacity-35 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleEnabled(item.productId)}
                          aria-pressed={item.enabled}
                          data-testid={`manage-rail-toggle-${item.productId}`}
                          className={`h-8 rounded-full border px-3 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            item.enabled
                              ? 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                              : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                          }`}
                        >
                          {item.enabled ? (
                            <>
                              <Eye className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                              <span>{t.ownerDashboard.enableItemLabel}</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>{t.ownerDashboard.disableItemLabel}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveFromRail(item.productId)}
                          aria-label={`${t.ownerDashboard.removeFromRailBtn}: ${product.name[language]}`}
                          data-testid={`manage-rail-remove-${item.productId}`}
                          className="w-8 h-8 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-error)]/10 hover:text-[var(--color-error)] inline-flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 3. Scoped Store Catalog Picker (Add pieces without duplicating records) */}
          <div className="space-y-3 pt-2 border-t border-[var(--color-border-subtle)]">
            <h3 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">
              <AtelierProximityText>
                {t.ownerDashboard.railCatalogTitle} ({storeProducts.length})
              </AtelierProximityText>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {storeProducts.map((product) => {
                const isOnRail = railProductIds.has(product.id);
                return (
                  <div
                    key={product.id}
                    data-testid={`manage-rail-catalog-item-${product.id}`}
                    className="flex items-center justify-between gap-3 rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative w-10 h-12 rounded-lg overflow-hidden border border-[var(--color-border)] bg-[var(--color-background-secondary)] shrink-0">
                        {product.customImageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={product.customImageUrl}
                            alt={product.name[language]}
                            className="w-full h-full object-contain p-0.5"
                          />
                        ) : (
                          <Image
                            src={PRODUCT_IMAGES[product.imageKey]}
                            alt={product.name[language]}
                            fill
                            sizes="40px"
                            referrerPolicy="no-referrer"
                            className="object-contain p-0.5"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--color-text-primary)] truncate">
                          {product.name[language]}
                        </p>
                        <p className="text-[11px] text-[var(--color-text-muted)] tabular-nums">
                          {t.common.currency}
                          {product.price}
                        </p>
                      </div>
                    </div>

                    {isOnRail ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-text-accent)] shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        {t.ownerDashboard.onRailBadge}
                      </span>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        data-testid={`manage-rail-add-${product.id}`}
                        onClick={() => handleAddToRail(product.id)}
                        className="h-8 rounded-full px-3 text-xs font-semibold shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {t.ownerDashboard.addToRailBtn}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer: Explicit Cancel (Discard) vs Save & Publish */}
        <footer className="flex flex-wrap items-center justify-end gap-2.5 px-5 sm:px-8 py-4 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            data-testid="manage-rail-cancel-btn"
            className="h-10 rounded-full px-5 text-xs font-semibold"
          >
            {t.ownerDashboard.cancelRailBtn}
          </Button>
          <Button
            type="button"
            variant="default"
            onClick={handleSavePublish}
            data-testid="manage-rail-save-btn"
            className="h-10 rounded-full px-6 text-xs font-semibold shadow-[var(--shadow-sm)]"
          >
            <Check className="w-4 h-4" />
            {t.ownerDashboard.savePublishRailBtn}
          </Button>
        </footer>
      </motion.div>
    </motion.div>
  );
}

export function ManageAtelierRailModal(props: ManageAtelierRailModalProps) {
  return (
    <AnimatePresence>
      {props.open && (
        <InnerManageAtelierRailDialog
          key={props.store.id}
          store={props.store}
          products={props.products}
          savedConfig={props.savedConfig}
          language={props.language}
          t={props.t}
          reducedMotion={props.reducedMotion}
          onSave={props.onSave}
          onClose={props.onClose}
        />
      )}
    </AnimatePresence>
  );
}

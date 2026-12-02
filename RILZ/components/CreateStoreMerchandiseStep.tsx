'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Shirt,
  Trash2,
  X,
} from 'lucide-react';
import type { Language, Product } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import {
  createInitialProductEditorDraft,
  FASHION_COLOR_SWATCHES,
  getCategoriesForDepartment,
  getSupportedSizesForDepartment,
  MAX_IMAGE_FILE_BYTES,
  PRODUCT_DESC_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_SEASONS,
  productToEditorDraft,
  resolveFallbackImageKey,
  upsertDraftProduct,
  validateImageUploadFile,
  validateProductDraft,
  type AccessoryCategory,
  type ProductDepartment,
  type ProductEditorDraft,
  type ProductSeason,
  type ProductValidationErrors,
  type WomensCategory,
} from '@/lib/create-store';
import { resolveFashionColorHex } from '@/lib/store-atelier';
import { MasaSuggestPopover } from './MasaSuggestPopover';

interface CreateStoreMerchandiseStepProps {
  t: Translations;
  language: Language;
  storeName: string;
  draftProducts: Product[];
  reducedMotion: boolean;
  highlightQueue?: boolean;
  onChangeProducts: (updater: (prev: Product[]) => Product[]) => void;
  onBackToIdentity: () => void;
  onContinueToPreview: () => void;
}

export function CreateStoreMerchandiseStep({
  t,
  language,
  storeName,
  draftProducts,
  reducedMotion,
  highlightQueue = false,
  onChangeProducts,
  onBackToIdentity,
  onContinueToPreview,
}: CreateStoreMerchandiseStepProps) {
  const [editor, setEditor] = useState<ProductEditorDraft>(() =>
    createInitialProductEditorDraft('womens')
  );
  const [errors, setErrors] = useState<ProductValidationErrors>({});
  const [imageError, setImageError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [queueTick, setQueueTick] = useState(0);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const isEditing = Boolean(editor.id);
  const supportedCategories = getCategoriesForDepartment(editor.department);
  const supportedSizes = getSupportedSizesForDepartment(editor.department);
  const matchedImageKey = resolveFallbackImageKey({
    department: editor.department,
    womensCategory: editor.womensCategory,
    season: editor.season,
  });

  const getCategoryLabel = (cat: WomensCategory | AccessoryCategory): string => {
    if (cat === 'dresses') return t.womensNav.dresses;
    if (cat === 'abayas') return t.womensNav.abayas;
    if (cat === 'casual') return t.womensNav.casual;
    if (cat === 'evening') return t.womensNav.evening;
    if (cat === 'watch') return t.accessoriesNav.watch;
    if (cat === 'necklace') return t.accessoriesNav.necklace;
    if (cat === 'earrings') return t.accessoriesNav.earrings;
    if (cat === 'crown') return t.accessoriesNav.crown;
    return t.accessoriesNav.wreath;
  };

  const getSeasonLabel = (season: ProductSeason): string => {
    if (season === 'summer') return t.womensFilters.summer;
    if (season === 'winter') return t.womensFilters.winter;
    return t.womensFilters.allSeasons;
  };

  const handleDepartmentChange = (nextDept: ProductDepartment) => {
    const nextSupportedSizes = getSupportedSizesForDepartment(nextDept);
    setEditor((prev) => {
      const keptSizes = prev.sizes.filter((s) => nextSupportedSizes.includes(s));
      const nextSizes = prev.id
        ? keptSizes.length > 0
          ? keptSizes
          : [nextSupportedSizes[0]]
        : nextDept === 'accessories'
        ? ['One Size']
        : ['S', 'M', 'L'];
      return {
        ...prev,
        department: nextDept,
        sizes: nextSizes,
      };
    });
  };

  const handleToggleSize = (size: string) => {
    setEditor((prev) => {
      const exists = prev.sizes.includes(size);
      const nextSizes = exists ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size];
      return { ...prev, sizes: nextSizes };
    });
    if (errors.sizes) {
      setErrors((prev) => ({ ...prev, sizes: undefined }));
    }
  };

  const handleProductImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const status = validateImageUploadFile(file, MAX_IMAGE_FILE_BYTES);
    if (status === 'invalid_type') {
      setImageError(t.createStore.validationImageType);
      return;
    }
    if (status === 'too_large') {
      setImageError(t.createStore.validationImageSize);
      return;
    }

    setImageError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        setEditor((prev) => ({ ...prev, customImageUrl: resultUrl }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProductDraft(editor);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    onChangeProducts((prev) => upsertDraftProduct(prev, editor, storeName));
    setQueueTick((n) => n + 1);
    setEditor(createInitialProductEditorDraft(editor.department));
  };

  const handleEditQueued = (product: Product) => {
    setConfirmDeleteId(null);
    setErrors({});
    setImageError('');
    setEditor(productToEditorDraft(product));
  };

  const handleCancelEdit = () => {
    setErrors({});
    setImageError('');
    setEditor(createInitialProductEditorDraft(editor.department));
  };

  const handleDeleteQueued = (productId: string) => {
    onChangeProducts((prev) => prev.filter((p) => p.id !== productId));
    setConfirmDeleteId(null);
    if (editor.id === productId) {
      setEditor(createInitialProductEditorDraft(editor.department));
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Merchandise Studio Form */}
        <div className="lg:col-span-7 rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
              {isEditing ? t.createStore.editProductTitle : t.createStore.addProductTitle}
            </h2>
            {isEditing && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{t.createStore.cancelEditBtn}</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitProduct} className="space-y-5">
            {/* Item Name + Price */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-8 space-y-2">
                <label
                  htmlFor="item-name-input"
                  className="block text-xs font-semibold text-[var(--color-text-primary)]"
                >
                  {t.createStore.productNameLabel}
                </label>
                <input
                  id="item-name-input"
                  type="text"
                  maxLength={PRODUCT_NAME_MAX_LENGTH}
                  value={editor.name}
                  onChange={(e) => {
                    setEditor((prev) => ({
                      ...prev,
                      name: e.target.value.slice(0, PRODUCT_NAME_MAX_LENGTH),
                    }));
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder={t.createStore.productNamePlaceholder}
                  aria-invalid={Boolean(errors.name)}
                  className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] ${
                    errors.name
                      ? 'border-[var(--color-error)]'
                      : 'border-[var(--color-input-border)]'
                  }`}
                />
                <MasaSuggestPopover
                  t={t}
                  language={language}
                  field="productName"
                  context={{
                    storeName,
                    department: editor.department,
                    category:
                      editor.department === 'womens'
                        ? editor.womensCategory
                        : editor.accessoryCategory,
                    season: editor.season,
                    color: editor.color,
                    currentText: editor.name,
                  }}
                  onApplySuggestion={(val) => {
                    setEditor((prev) => ({
                      ...prev,
                      name: val.slice(0, PRODUCT_NAME_MAX_LENGTH),
                    }));
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                />
              </div>

              <div className="sm:col-span-4 space-y-2">
                <label
                  htmlFor="item-price-input"
                  className="block text-xs font-semibold text-[var(--color-text-primary)]"
                >
                  {t.createStore.productPriceLabel}
                </label>
                <input
                  id="item-price-input"
                  type="number"
                  min={1}
                  step="any"
                  value={editor.price}
                  onChange={(e) => {
                    setEditor((prev) => ({ ...prev, price: e.target.value }));
                    if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
                  }}
                  placeholder={t.createStore.productPricePlaceholder}
                  aria-invalid={Boolean(errors.price)}
                  className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-4 py-3 text-sm tabular-nums text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] ${
                    errors.price
                      ? 'border-[var(--color-error)]'
                      : 'border-[var(--color-input-border)]'
                  }`}
                />
              </div>
            </div>

            {(errors.name || errors.price) && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span>{t.createStore.validationProduct}</span>
              </p>
            )}

            {/* Department & Dependent Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="item-dept-select"
                  className="block text-xs font-semibold text-[var(--color-text-primary)]"
                >
                  {t.createStore.productDeptLabel}
                </label>
                <select
                  id="item-dept-select"
                  value={editor.department}
                  onChange={(e) =>
                    handleDepartmentChange(e.target.value as ProductDepartment)
                  }
                  className="w-full rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-4 py-3 text-sm text-[var(--color-text-primary)] focus:outline-2 focus:outline-[var(--color-focus-ring)]"
                >
                  <option value="womens">{t.nav.womens}</option>
                  <option value="accessories">{t.nav.accessories}</option>
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="item-cat-select"
                  className="block text-xs font-semibold text-[var(--color-text-primary)]"
                >
                  {t.createStore.productCategoryLabel}
                </label>
                <select
                  id="item-cat-select"
                  value={
                    editor.department === 'womens'
                      ? editor.womensCategory
                      : editor.accessoryCategory
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (editor.department === 'womens') {
                      setEditor((prev) => ({
                        ...prev,
                        womensCategory: val as WomensCategory,
                      }));
                    } else {
                      setEditor((prev) => ({
                        ...prev,
                        accessoryCategory: val as AccessoryCategory,
                      }));
                    }
                  }}
                  className="w-full rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-4 py-3 text-sm text-[var(--color-text-primary)] focus:outline-2 focus:outline-[var(--color-focus-ring)]"
                >
                  {supportedCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {getCategoryLabel(cat)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Season & Primary Color */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {t.createStore.productSeasonLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRODUCT_SEASONS.map((season) => {
                    const active = editor.season === season;
                    return (
                      <button
                        key={season}
                        type="button"
                        onClick={() => setEditor((prev) => ({ ...prev, season }))}
                        aria-pressed={active}
                        className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                          active
                            ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)]'
                            : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                        }`}
                      >
                        {getSeasonLabel(season)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                    {t.createStore.productColorLabel}
                  </p>
                  <span className="text-xs text-[var(--color-text-secondary)]">{editor.color}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {FASHION_COLOR_SWATCHES.map((swatch) => {
                    const active = editor.color === swatch.name;
                    return (
                      <button
                        key={swatch.name}
                        type="button"
                        onClick={() => setEditor((prev) => ({ ...prev, color: swatch.name }))}
                        aria-pressed={active}
                        aria-label={swatch.label[language]}
                        title={swatch.label[language]}
                        className={`w-7 h-7 rounded-full border transition-transform focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                          active
                            ? 'scale-110 ring-2 ring-[var(--color-text-accent)] ring-offset-2 ring-offset-[var(--color-surface)] border-[var(--color-text-primary)]/40'
                            : 'border-[var(--color-border)] hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Multi-select Supported Sizes */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {t.createStore.productSizeLabel}
                </p>
                <span className="text-[11px] text-[var(--color-text-muted)]">
                  {t.createStore.productSizeHint}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {supportedSizes.map((size) => {
                  const selected = editor.sizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleToggleSize(size)}
                      aria-pressed={selected}
                      className={`min-w-[44px] rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                        selected
                          ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] shadow-[var(--shadow-sm)]'
                          : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {errors.sizes && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{t.createStore.validationSizes}</span>
                </p>
              )}
            </div>

            {/* Optional Product Description + masa */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="item-desc-input"
                  className="text-xs font-semibold text-[var(--color-text-primary)]"
                >
                  {t.createStore.productDescLabel}
                </label>
                <span className="text-[11px] tabular-nums text-[var(--color-text-muted)]">
                  {editor.description.length}/{PRODUCT_DESC_MAX_LENGTH}
                </span>
              </div>
              <textarea
                id="item-desc-input"
                rows={2}
                maxLength={PRODUCT_DESC_MAX_LENGTH}
                value={editor.description}
                onChange={(e) =>
                  setEditor((prev) => ({
                    ...prev,
                    description: e.target.value.slice(0, PRODUCT_DESC_MAX_LENGTH),
                  }))
                }
                placeholder={t.createStore.productDescPlaceholder}
                className="w-full rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-4 py-2.5 text-xs leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] resize-none"
              />
              <MasaSuggestPopover
                t={t}
                language={language}
                field="productDescription"
                context={{
                  storeName,
                  department: editor.department,
                  category:
                    editor.department === 'womens'
                      ? editor.womensCategory
                      : editor.accessoryCategory,
                  season: editor.season,
                  color: editor.color,
                  productName: editor.name,
                  currentText: editor.description,
                }}
                onApplySuggestion={(val) =>
                  setEditor((prev) => ({
                    ...prev,
                    description: val.slice(0, PRODUCT_DESC_MAX_LENGTH),
                  }))
                }
              />
            </div>

            {/* Product Image Upload + Matched Studio Preview */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                {t.createStore.productImageLabel}
              </p>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleProductImageChange}
                className="sr-only"
              />

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] p-3.5">
                <div className="relative w-20 h-24 rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
                  {editor.customImageUrl ? (
                    <img
                      src={editor.customImageUrl}
                      alt={editor.name || t.createStore.productImageLabel}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Image
                      src={PRODUCT_IMAGES[matchedImageKey]}
                      alt={editor.name || t.createStore.productImageLabel}
                      fill
                      sizes="80px"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-primary)] transition-colors"
                    >
                      {editor.customImageUrl ? (
                        <RefreshCw className="w-3.5 h-3.5 text-[var(--color-text-accent)]" strokeWidth={1.5} />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5 text-[var(--color-text-accent)]" strokeWidth={1.5} />
                      )}
                      <span>
                        {editor.customImageUrl
                          ? t.createStore.productImageReplaceBtn
                          : t.createStore.productImageUploadBtn}
                      </span>
                    </button>

                    {editor.customImageUrl && (
                      <button
                        type="button"
                        onClick={() => setEditor((prev) => ({ ...prev, customImageUrl: '' }))}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-error-text)] transition-colors"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{t.createStore.productImageRemoveBtn}</span>
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-[var(--color-text-muted)]">
                    {editor.customImageUrl
                      ? t.createStore.productImageHint
                      : `${t.createStore.productImageSilhouetteNote} · ${t.createStore.productImageHint}`}
                  </p>

                  {imageError && (
                    <p className="text-xs font-medium text-[var(--color-error-text)]">{imageError}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              {isEditing && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-hover)] text-[var(--color-button-secondary-text)] px-5 py-2.5 text-xs font-semibold transition-colors"
                >
                  {t.createStore.cancelEditBtn}
                </button>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-3 text-sm font-semibold shadow-[var(--shadow-sm)] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                {isEditing ? (
                  <Check className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Plus className="w-4 h-4" strokeWidth={1.5} />
                )}
                <span>
                  {isEditing ? t.createStore.saveProductEditBtn : t.createStore.addProductBtn}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Store Merchandise Queue */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div
            data-testid="merchandise-queue-panel"
            className={`rounded-[28px] bg-[var(--color-surface)] border p-6 shadow-[var(--shadow-sm)] space-y-4 transition-shadow ${
              highlightQueue && draftProducts.length === 0
                ? 'border-[var(--color-brand-accent)] ring-2 ring-[var(--color-brand-accent)]/25'
                : 'border-[var(--color-border)]'
            }`}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3.5">
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-text-primary)]">
                {t.createStore.addedProductsTitle}
              </h3>

              <motion.span
                key={queueTick}
                initial={reducedMotion ? false : { scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.2 }}
                data-testid="queue-count-badge"
                className="inline-flex items-center justify-center min-w-[32px] h-7 px-2.5 rounded-full bg-[var(--color-brand-secondary-soft)] text-[var(--color-text-accent)] text-xs font-bold tabular-nums"
              >
                {draftProducts.length}
              </motion.span>
            </div>

            {draftProducts.length === 0 ? (
              <div
                data-testid="empty-merchandise-queue"
                className="rounded-2xl bg-[var(--color-background-secondary)]/70 border border-dashed border-[var(--color-border)] px-5 py-10 text-center space-y-2.5"
              >
                <div className="mx-auto w-11 h-11 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-accent)]">
                  <Shirt className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <p className="font-display text-xl font-semibold text-[var(--color-text-primary)]">
                  {t.createStore.emptyQueueTitle}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)] max-w-xs mx-auto leading-relaxed">
                  {t.createStore.emptyQueueDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pe-1">
                {draftProducts.map((dp) => {
                  const categoryLabel =
                    dp.department === 'womens' && dp.womensCategory
                      ? getCategoryLabel(dp.womensCategory)
                      : dp.accessoryCategory
                      ? getCategoryLabel(dp.accessoryCategory)
                      : t.nav.womens;
                  const isBeingEdited = editor.id === dp.id;
                  const awaitingDelete = confirmDeleteId === dp.id;

                  return (
                    <motion.article
                      key={dp.id}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      data-testid={`queued-product-${dp.id}`}
                      className={`rounded-2xl border p-3.5 transition-colors ${
                        isBeingEdited
                          ? 'bg-[var(--color-brand-secondary-soft)]/55 border-[var(--color-brand-accent)]'
                          : 'bg-[var(--color-background-secondary)]/75 border-[var(--color-border-subtle)]'
                      }`}
                    >
                      <div className="flex gap-3.5">
                        <div className="relative w-16 h-20 rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
                          {dp.customImageUrl ? (
                            <img
                              src={dp.customImageUrl}
                              alt={dp.name[language]}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <Image
                              src={PRODUCT_IMAGES[dp.imageKey]}
                              alt={dp.name[language]}
                              fill
                              sizes="64px"
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-display text-base font-semibold text-[var(--color-text-primary)] truncate">
                              {dp.name[language]}
                            </h4>
                            <span className="text-sm font-bold tabular-nums text-[var(--color-text-accent)] shrink-0">
                              {t.common.currency}
                              {dp.price}
                            </span>
                          </div>

                          <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                            {dp.department === 'womens' ? t.nav.womens : t.nav.accessories} ·{' '}
                            {categoryLabel} · {getSeasonLabel(dp.season ?? 'all-season')}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--color-text-muted)]">
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]"
                                style={{ backgroundColor: resolveFashionColorHex(dp.colors[0] || '') }}
                                aria-hidden="true"
                              />
                              <span>{dp.colors[0]}</span>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{dp.sizes.join(', ')}</span>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-2 pt-1.5">
                            {awaitingDelete ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteQueued(dp.id)}
                                  className="rounded-full bg-[var(--color-error)] text-[#FAF4EC] px-3 py-1 text-[11px] font-semibold transition-opacity hover:opacity-90"
                                >
                                  {t.createStore.confirmDeleteBtn}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-secondary)] px-3 py-1 text-[11px] font-semibold"
                                >
                                  {t.createStore.cancelDeleteBtn}
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleEditQueued(dp)}
                                  className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] px-3 py-1 text-[11px] font-semibold text-[var(--color-text-primary)] transition-colors"
                                >
                                  <Pencil className="w-3 h-3" strokeWidth={1.5} />
                                  <span>{t.createStore.editItemBtn}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(dp.id)}
                                  className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-error-bg)] border border-[var(--color-border)] px-3 py-1 text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-error-text)] transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                                  <span>{t.createStore.deleteItemBtn}</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Step Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-[var(--color-surface)] border border-[var(--color-border)] px-5 py-4 shadow-[var(--shadow-sm)]">
        <button
          type="button"
          onClick={onBackToIdentity}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-hover)] text-[var(--color-button-secondary-text)] px-5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
          <span>{t.createStore.backToIdentity}</span>
        </button>

        <button
          type="button"
          onClick={onContinueToPreview}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-2.5 text-sm font-semibold shadow-[var(--shadow-sm)] transition-colors whitespace-nowrap"
        >
          <span>{t.createStore.continueToPreview}</span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

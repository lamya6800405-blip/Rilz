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
import type {
  Language,
  Product,
  ProductPublishStatus,
  ProductTypeId,
  SoleMaterialId,
  StructuredMaterialId,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import {
  createInitialProductEditorDraft,
  FASHION_COLOR_SWATCHES,
  getCategoriesForDepartment,
  getDefaultMaterialForCategory,
  getDefaultTypeForCategory,
  getSupportedSizesForProduct,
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
import {
  computeDiscountPercent,
  getLocalizedProductMaterialSummary,
  getMaterialGroupsForCategory,
  getMaterialsForCategory,
  getProductTypeDescriptor,
  getProductTypesForCategory,
  requiresSoleMaterial,
  SOLE_MATERIALS,
  supportsProductType,
} from '@/lib/marketplace-taxonomy';
import { resolveFashionColorHex } from '@/lib/store-atelier';
import { MasaSuggestPopover } from './MasaSuggestPopover';
import { AtelierProximityText } from './AtelierProximityText';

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
  const activeCategory: WomensCategory | AccessoryCategory =
    editor.department === 'womens' ? editor.womensCategory : editor.accessoryCategory;
  const isStructuredCategory = supportsProductType(activeCategory);
  const showSoleMaterial = requiresSoleMaterial(editor.department, editor.accessoryCategory);
  const showBagDimensions =
    editor.department === 'accessories' && editor.accessoryCategory === 'bags';

  const supportedSizes = getSupportedSizesForProduct(
    editor.department,
    editor.womensCategory,
    editor.accessoryCategory
  );
  const matchedImageKey = resolveFallbackImageKey({
    department: editor.department,
    womensCategory: editor.womensCategory,
    accessoryCategory: editor.accessoryCategory,
    productTypeId: editor.productTypeId,
    season: editor.season,
  });

  const structuredTypes = isStructuredCategory
    ? getProductTypesForCategory(activeCategory)
    : [];
  const structuredMaterials = isStructuredCategory
    ? getMaterialsForCategory(activeCategory)
    : [];
  const materialGroups =
    activeCategory === 'shoes' || activeCategory === 'bags'
      ? getMaterialGroupsForCategory(activeCategory)
      : null;

  const numericPrice = Number(editor.price);
  const numericOrig = Number(editor.originalPrice);
  const liveDiscount =
    Number.isFinite(numericPrice) &&
    Number.isFinite(numericOrig) &&
    numericPrice > 0 &&
    numericOrig > numericPrice
      ? computeDiscountPercent(numericPrice, numericOrig)
      : null;

  const getCategoryLabel = (cat: WomensCategory | AccessoryCategory): string => {
    if (cat === 'dresses') return t.womensNav.dresses;
    if (cat === 'abayas') return t.womensNav.abayas;
    if (cat === 'hijabs') return t.womensNav.hijabs;
    if (cat === 'casual') return t.womensNav.casual;
    if (cat === 'evening') return t.womensNav.evening;
    if (cat === 'shoes') return t.accessoriesNav.shoes;
    if (cat === 'bags') return t.accessoriesNav.bags;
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

  const applyCategoryDefaults = (
    prev: ProductEditorDraft,
    nextDept: ProductDepartment,
    nextCat: WomensCategory | AccessoryCategory
  ): ProductEditorDraft => {
    const nextSizesPool = getSupportedSizesForProduct(
      nextDept,
      nextDept === 'womens' ? (nextCat as WomensCategory) : prev.womensCategory,
      nextDept === 'accessories' ? (nextCat as AccessoryCategory) : prev.accessoryCategory
    );
    const keptSizes = prev.sizes.filter((s) => nextSizesPool.includes(s));
    const defaultSizes =
      keptSizes.length > 0
        ? keptSizes
        : nextCat === 'shoes'
        ? ['37', '38', '39']
        : nextDept === 'accessories'
        ? [nextSizesPool[0]]
        : nextCat === 'hijabs'
        ? ['Standard (180x70cm)']
        : ['S', 'M', 'L'];

    const defaultType = getDefaultTypeForCategory(nextCat);
    const defaultMat = getDefaultMaterialForCategory(nextCat);

    return {
      ...prev,
      department: nextDept,
      womensCategory:
        nextDept === 'womens' ? (nextCat as WomensCategory) : prev.womensCategory,
      accessoryCategory:
        nextDept === 'accessories' ? (nextCat as AccessoryCategory) : prev.accessoryCategory,
      productTypeId: defaultType,
      materialId: defaultMat,
      materialIds: defaultMat ? [defaultMat] : [],
      soleMaterialId:
        nextDept === 'accessories' && nextCat === 'shoes'
          ? prev.soleMaterialId ?? 'rubber'
          : undefined,
      dimensions:
        nextDept === 'accessories' && nextCat === 'bags' ? prev.dimensions ?? '' : '',
      sizes: defaultSizes,
    };
  };

  const handleDepartmentChange = (nextDept: ProductDepartment) => {
    setErrors((prev) => ({
      ...prev,
      productTypeId: undefined,
      materialId: undefined,
      sizes: undefined,
    }));
    setEditor((prev) => {
      const targetCat = nextDept === 'womens' ? prev.womensCategory : prev.accessoryCategory;
      return applyCategoryDefaults(prev, nextDept, targetCat);
    });
  };

  const handleCategoryChange = (nextCat: WomensCategory | AccessoryCategory) => {
    setErrors((prev) => ({
      ...prev,
      productTypeId: undefined,
      materialId: undefined,
      sizes: undefined,
    }));
    setEditor((prev) => applyCategoryDefaults(prev, prev.department, nextCat));
  };

  const handleSelectStructuredMaterial = (matId: StructuredMaterialId) => {
    setEditor((prev) => {
      const currentList = prev.materialIds ?? [];
      if (prev.materialId === matId) {
        // Clicking primary again does nothing if it's the only one; keeps valid primary
        return prev;
      }
      const existsInMulti = currentList.includes(matId);
      if (existsInMulti) {
        // Promote existing secondary to primary
        return {
          ...prev,
          materialId: matId,
        };
      }
      // Make newly clicked material primary while keeping up to 3 blend selections
      const nextList = [matId, ...currentList.filter((id) => id !== matId)].slice(0, 3);
      return {
        ...prev,
        materialId: matId,
        materialIds: nextList,
      };
    });
    if (errors.materialId) {
      setErrors((prev) => ({ ...prev, materialId: undefined }));
    }
  };

  const handleToggleSecondaryMaterial = (matId: StructuredMaterialId) => {
    setEditor((prev) => {
      const current = prev.materialIds ?? (prev.materialId ? [prev.materialId] : []);
      const exists = current.includes(matId);
      if (exists) {
        const remaining = current.filter((id) => id !== matId);
        if (remaining.length === 0) return prev;
        return {
          ...prev,
          materialId: prev.materialId === matId ? remaining[0] : prev.materialId,
          materialIds: remaining,
        };
      }
      const nextList = [...current, matId].slice(0, 3);
      return {
        ...prev,
        materialId: prev.materialId ?? matId,
        materialIds: nextList,
      };
    });
    if (errors.materialId) {
      setErrors((prev) => ({ ...prev, materialId: undefined }));
    }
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
    const fresh = createInitialProductEditorDraft(editor.department);
    setEditor(applyCategoryDefaults(fresh, editor.department, activeCategory));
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
        {/* Left: Hierarchical 5-Step Merchandise Studio Form */}
        <div className="lg:col-span-7 rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
              <AtelierProximityText>
                {isEditing ? t.createStore.editProductTitle : t.createStore.addProductTitle}
              </AtelierProximityText>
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

          <form onSubmit={handleSubmitProduct} className="space-y-6">
            {/* Step 1: Select Department */}
            <div className="space-y-2.5 rounded-2xl bg-[var(--color-background-secondary)]/55 border border-[var(--color-border-subtle)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                {t.createStore.guideStep1Dept}
              </p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.createStore.productDeptLabel}>
                {(['womens', 'accessories'] as const).map((dept) => {
                  const active = editor.department === dept;
                  return (
                    <button
                      key={dept}
                      type="button"
                      data-testid={`create-dept-${dept}`}
                      aria-pressed={active}
                      onClick={() => handleDepartmentChange(dept)}
                      className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                        active
                          ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] shadow-[var(--shadow-sm)]'
                          : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                      }`}
                    >
                      {dept === 'womens' ? t.nav.womens : t.nav.accessories}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Select Category */}
            <div className="space-y-2.5 rounded-2xl bg-[var(--color-background-secondary)]/55 border border-[var(--color-border-subtle)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                {t.createStore.guideStep2Category}
              </p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.createStore.productCategoryLabel}>
                {supportedCategories.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      data-testid={`create-cat-${cat}`}
                      aria-pressed={active}
                      onClick={() => handleCategoryChange(cat)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                        active
                          ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-[var(--shadow-sm)]'
                          : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                      }`}
                    >
                      {getCategoryLabel(cat)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Select Product Type (Hijabs / Shoes / Bags) */}
            {isStructuredCategory && structuredTypes.length > 0 && (
              <div
                data-testid="create-step-type"
                className="space-y-2.5 rounded-2xl bg-[var(--color-background-secondary)]/55 border border-[var(--color-border-subtle)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                    {t.createStore.guideStep3Type}
                  </p>
                  {editor.productTypeId && (
                    <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                      {getProductTypeDescriptor(editor.productTypeId)?.label[language]}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {structuredTypes.map((typeDesc) => {
                    const active = editor.productTypeId === typeDesc.id;
                    return (
                      <button
                        key={typeDesc.id}
                        type="button"
                        data-testid={`create-type-${typeDesc.id}`}
                        aria-pressed={active}
                        onClick={() => {
                          setEditor((prev) => ({
                            ...prev,
                            productTypeId: typeDesc.id as ProductTypeId,
                          }));
                          if (errors.productTypeId) {
                            setErrors((prev) => ({ ...prev, productTypeId: undefined }));
                          }
                        }}
                        className={`rounded-2xl p-3 text-start transition-colors border focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                          active
                            ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-accent)] text-[var(--color-text-primary)]'
                            : 'bg-[var(--color-surface)] border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)]'
                        }`}
                      >
                        <p className="text-xs font-semibold">{typeDesc.label[language]}</p>
                        <p className="text-[11px] text-[var(--color-text-muted)] line-clamp-2 mt-0.5">
                          {typeDesc.description[language]}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {errors.productTypeId && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    <span>{t.createStore.validationType}</span>
                  </p>
                )}
              </div>
            )}

            {/* Step 4: Select Material (+ Shoe Sole Material ONLY for Shoes) */}
            {isStructuredCategory && structuredMaterials.length > 0 && (
              <div
                data-testid="create-step-material"
                className="space-y-4 rounded-2xl bg-[var(--color-background-secondary)]/55 border border-[var(--color-border-subtle)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                    {t.createStore.guideStep4Material}
                  </p>
                  <span className="text-[11px] text-[var(--color-text-muted)]">
                    {t.createStore.productMaterialMultiHint}
                  </span>
                </div>

                {materialGroups ? (
                  <div className="space-y-3">
                    {materialGroups.map((group) => {
                      const items = structuredMaterials.filter((m) => m.groupId === group.id);
                      if (items.length === 0) return null;
                      return (
                        <div key={group.id} className="space-y-1.5">
                          <p className="text-[11px] font-semibold text-[var(--color-text-secondary)]">
                            {group.label[language]}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {items.map((mat) => {
                              const isPrimary = editor.materialId === mat.id;
                              const isInList = (editor.materialIds ?? []).includes(mat.id);
                              const active = isPrimary || isInList;
                              return (
                                <button
                                  key={mat.id}
                                  type="button"
                                  data-testid={`create-mat-${mat.id}`}
                                  aria-pressed={active}
                                  title={mat.description[language]}
                                  onClick={() => {
                                    if (!editor.materialId) {
                                      handleSelectStructuredMaterial(mat.id);
                                    } else if (isInList && editor.materialId !== mat.id) {
                                      handleToggleSecondaryMaterial(mat.id);
                                    } else {
                                      handleSelectStructuredMaterial(mat.id);
                                    }
                                  }}
                                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                                    isPrimary
                                      ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] font-semibold'
                                      : active
                                      ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] font-semibold'
                                      : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                                  }`}
                                >
                                  {mat.label[language]}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {structuredMaterials.map((mat) => {
                      const isPrimary = editor.materialId === mat.id;
                      const isInList = (editor.materialIds ?? []).includes(mat.id);
                      const active = isPrimary || isInList;
                      return (
                        <button
                          key={mat.id}
                          type="button"
                          data-testid={`create-mat-${mat.id}`}
                          aria-pressed={active}
                          title={mat.description[language]}
                          onClick={() => {
                            if (!editor.materialId) {
                              handleSelectStructuredMaterial(mat.id);
                            } else if (isInList && editor.materialId !== mat.id) {
                              handleToggleSecondaryMaterial(mat.id);
                            } else {
                              handleSelectStructuredMaterial(mat.id);
                            }
                          }}
                          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                            isPrimary
                              ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] font-semibold'
                              : active
                              ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] font-semibold'
                              : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                          }`}
                        >
                          {mat.label[language]}
                        </button>
                      );
                    })}
                  </div>
                )}

                {errors.materialId && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    <span>{t.createStore.validationMaterial}</span>
                  </p>
                )}

                {/* Optional Composition Detail */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="item-composition-input"
                    className="block text-xs font-semibold text-[var(--color-text-primary)]"
                  >
                    {t.createStore.productCompositionLabel}
                  </label>
                  <input
                    id="item-composition-input"
                    type="text"
                    maxLength={90}
                    value={editor.materialComposition ?? ''}
                    onChange={(e) =>
                      setEditor((prev) => ({
                        ...prev,
                        materialComposition: e.target.value,
                      }))
                    }
                    placeholder={t.createStore.productCompositionPlaceholder}
                    className="w-full rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-4 py-2.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)]"
                  />
                </div>

                {/* Sole Material — Strictly Exclusive to Shoes */}
                {showSoleMaterial && (
                  <div data-testid="create-sole-material-section" className="space-y-2 pt-2 border-t border-[var(--color-border-subtle)]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                        {t.createStore.productSoleMaterialLabel}
                      </p>
                      <span className="text-[11px] text-[var(--color-text-muted)]">
                        {t.createStore.productSoleMaterialOptional}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {SOLE_MATERIALS.map((sole) => {
                        const active = editor.soleMaterialId === sole.id;
                        return (
                          <button
                            key={sole.id}
                            type="button"
                            data-testid={`create-sole-${sole.id}`}
                            aria-pressed={active}
                            title={sole.description[language]}
                            onClick={() =>
                              setEditor((prev) => ({
                                ...prev,
                                soleMaterialId:
                                  prev.soleMaterialId === sole.id
                                    ? undefined
                                    : (sole.id as SoleMaterialId),
                              }))
                            }
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              active
                                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                                : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {sole.label[language]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 5: Product Details, Pricing, Sizes, Stock & Publish Status */}
            <div className="space-y-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                {t.createStore.guideStep5Details}
              </p>

              {/* Item Name + Price + Optional Original Price */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6 space-y-2">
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
                      category: activeCategory,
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

                <div className="sm:col-span-3 space-y-2">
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

                <div className="sm:col-span-3 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <label
                      htmlFor="item-original-price-input"
                      className="block text-xs font-semibold text-[var(--color-text-primary)] truncate"
                    >
                      {t.createStore.productOriginalPriceLabel}
                    </label>
                    {liveDiscount !== null && (
                      <span className="text-[11px] font-bold text-[var(--color-text-accent)] tabular-nums shrink-0">
                        -{liveDiscount}%
                      </span>
                    )}
                  </div>
                  <input
                    id="item-original-price-input"
                    type="number"
                    min={1}
                    step="any"
                    value={editor.originalPrice ?? ''}
                    onChange={(e) => {
                      setEditor((prev) => ({ ...prev, originalPrice: e.target.value }));
                      if (errors.originalPrice) {
                        setErrors((prev) => ({ ...prev, originalPrice: undefined }));
                      }
                    }}
                    placeholder={t.createStore.productOriginalPricePlaceholder}
                    aria-invalid={Boolean(errors.originalPrice)}
                    className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-4 py-3 text-sm tabular-nums text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] ${
                      errors.originalPrice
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

              {errors.originalPrice && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{t.createStore.validationOriginalPrice}</span>
                </p>
              )}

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

              {/* Context-Appropriate Sizes */}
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
                        data-testid={`create-size-${size}`}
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

              {/* Optional Dimensions (Strictly for Bags) + Stock + Publish Status */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                {showBagDimensions && (
                  <div className="sm:col-span-5 space-y-2">
                    <label
                      htmlFor="item-dimensions-input"
                      className="block text-xs font-semibold text-[var(--color-text-primary)]"
                    >
                      {t.createStore.productDimensionsLabel}
                    </label>
                    <input
                      id="item-dimensions-input"
                      type="text"
                      maxLength={48}
                      value={editor.dimensions ?? ''}
                      onChange={(e) =>
                        setEditor((prev) => ({ ...prev, dimensions: e.target.value }))
                      }
                      placeholder={t.createStore.productDimensionsPlaceholder}
                      className="w-full rounded-2xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-4 py-2.5 text-xs tabular-nums text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)]"
                    />
                  </div>
                )}

                <div className={`${showBagDimensions ? 'sm:col-span-3' : 'sm:col-span-5'} space-y-2`}>
                  <label
                    htmlFor="item-stock-input"
                    className="block text-xs font-semibold text-[var(--color-text-primary)]"
                  >
                    {t.createStore.productStockLabel}
                  </label>
                  <input
                    id="item-stock-input"
                    type="number"
                    min={0}
                    max={9999}
                    step={1}
                    value={editor.stock ?? '15'}
                    onChange={(e) => {
                      setEditor((prev) => ({ ...prev, stock: e.target.value }));
                      if (errors.stock) setErrors((prev) => ({ ...prev, stock: undefined }));
                    }}
                    aria-invalid={Boolean(errors.stock)}
                    className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-4 py-2.5 text-sm tabular-nums text-[var(--color-text-primary)] focus:outline-2 focus:outline-[var(--color-focus-ring)] ${
                      errors.stock
                        ? 'border-[var(--color-error)]'
                        : 'border-[var(--color-input-border)]'
                    }`}
                  />
                </div>

                <div className={`${showBagDimensions ? 'sm:col-span-4' : 'sm:col-span-7'} space-y-2`}>
                  <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                    {t.createStore.productStatusLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(['published', 'draft'] as const).map((statusVal: ProductPublishStatus) => {
                      const active = (editor.status ?? 'published') === statusVal;
                      return (
                        <button
                          key={statusVal}
                          type="button"
                          data-testid={`create-status-${statusVal}`}
                          aria-pressed={active}
                          onClick={() =>
                            setEditor((prev) => ({ ...prev, status: statusVal }))
                          }
                          className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)]'
                              : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                          }`}
                        >
                          {statusVal === 'published'
                            ? t.createStore.statusPublished
                            : t.createStore.statusDraft}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {errors.stock && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span>{t.createStore.validationStock}</span>
                </p>
              )}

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
                    category: activeCategory,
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
                      /* eslint-disable-next-line @next/next/no-img-element */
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
                  data-testid="create-submit-product-btn"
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
                <AtelierProximityText>{t.createStore.addedProductsTitle}</AtelierProximityText>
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
                  const typeLabel = getProductTypeDescriptor(dp.productTypeId)?.shortLabel[language];
                  const matLabel = getLocalizedProductMaterialSummary(dp, language);
                  const discountPct = computeDiscountPercent(dp.price, dp.originalPrice);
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
                            /* eslint-disable-next-line @next/next/no-img-element */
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
                            <div className="min-w-0 flex items-center gap-1.5">
                              <h4 className="font-display text-base font-semibold text-[var(--color-text-primary)] truncate">
                                {dp.name[language]}
                              </h4>
                              {dp.status === 'draft' && (
                                <span className="rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-text-muted)] shrink-0">
                                  {t.createStore.draftBadge}
                                </span>
                              )}
                            </div>
                            <div className="flex items-baseline gap-1.5 tabular-nums shrink-0">
                              <span className="text-sm font-bold text-[var(--color-text-accent)]">
                                {t.common.currency}
                                {dp.price}
                              </span>
                              {dp.originalPrice && (
                                <span className="text-[11px] line-through text-[var(--color-text-muted)]">
                                  {t.common.currency}
                                  {dp.originalPrice}
                                </span>
                              )}
                              {discountPct !== null && (
                                <span className="text-[10px] font-bold text-[var(--color-text-accent)]">
                                  -{discountPct}%
                                </span>
                              )}
                            </div>
                          </div>

                          <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                            {categoryLabel}
                            {typeLabel ? ` · ${typeLabel}` : ''} · {matLabel} ·{' '}
                            {getSeasonLabel(dp.season ?? 'all-season')}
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
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {dp.stock} {t.ownerDashboard.stockLabel}
                            </span>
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

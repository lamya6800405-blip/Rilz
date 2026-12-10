'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Monitor,
  Pencil,
  Plus,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Store as StoreIcon,
  Truck,
} from 'lucide-react';
import type { Language, Product, Store, UserRole } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import {
  computeStorePublishSummary,
  getAccessibleContrastTextColor,
  type CreateStoreIdentityDraft,
  type CreateStoreStep,
} from '@/lib/create-store';
import { resolveFashionColorHex } from '@/lib/store-atelier';
import { AtelierProximityText } from './AtelierProximityText';

interface CreateStorePreviewPublishStepProps {
  t: Translations;
  language: Language;
  role: UserRole;
  identity: CreateStoreIdentityDraft;
  draftProducts: Product[];
  existingStores: Store[];
  isPublishing: boolean;
  publishedStore: Store | null;
  onJumpToStep: (step: CreateStoreStep, opts?: { highlightQueue?: boolean }) => void;
  onPromptOwnerLogin: () => void;
  onPublish: () => void;
  onOpenStorefront: (store: Store, originEl?: HTMLElement | null) => void;
  onOpenMyStore?: () => void;
  onResetCreateAnother: () => void;
}

export function CreateStorePreviewPublishStep({
  t,
  language,
  role,
  identity,
  draftProducts,
  existingStores,
  isPublishing,
  publishedStore,
  onJumpToStep,
  onPromptOwnerLogin,
  onPublish,
  onOpenStorefront,
  onOpenMyStore,
  onResetCreateAnother,
}: CreateStorePreviewPublishStepProps) {
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  // Celebratory Success State — ONLY rendered after genuine publish completes
  if (publishedStore) {
    return (
      <section
        data-testid="store-published-success"
        className="rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] p-8 sm:p-12 shadow-[var(--shadow-md)] text-center max-w-3xl mx-auto space-y-6"
      >
        <div className="mx-auto w-16 h-16 rounded-full bg-[var(--color-success-bg)] border border-[var(--color-success)]/35 flex items-center justify-center text-[var(--color-success)]">
          <CheckCircle2 className="w-8 h-8" strokeWidth={1.5} />
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)]">
            <AtelierProximityText>{t.createStore.publishedTitle}</AtelierProximityText>
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] max-w-xl mx-auto leading-relaxed">
            {t.createStore.publishedSuccess}
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-5 py-3.5 inline-flex flex-col sm:flex-row items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--color-text-muted)]">
            {t.createStore.publishedUrlLabel}:
          </span>
          <strong dir="ltr" className="text-[var(--color-text-primary)] font-semibold">
            rilz.fashion/stores/{publishedStore.slug}
          </strong>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={(e) => onOpenStorefront(publishedStore, e.currentTarget)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-3 text-sm font-semibold shadow-[var(--shadow-sm)] transition-colors"
          >
            <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.createStore.viewStorefrontBtn}</span>
          </button>

          {role === 'store_owner' && onOpenMyStore && (
            <button
              type="button"
              onClick={onOpenMyStore}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-hover)] text-[var(--color-button-secondary-text)] border border-[var(--color-border)] px-5 py-3 text-xs font-semibold transition-colors"
            >
              <StoreIcon className="w-4 h-4" strokeWidth={1.5} />
              <span>{t.createStore.openMyStoreBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetCreateAnother}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] border border-[var(--color-border)] px-5 py-3 text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.createStore.createAnotherBtn}</span>
          </button>
        </div>
      </section>
    );
  }

  const summary = computeStorePublishSummary({
    identity,
    draftProducts,
    existingStores,
    role,
  });

  const accentContrast = getAccessibleContrastTextColor(identity.accentColor);
  const monogram =
    identity.storeName
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'RL';

  const checklistRows: Array<{
    key: string;
    label: string;
    ok: boolean;
    action: () => void;
  }> = [
    {
      key: 'name-url',
      label: t.createStore.summaryCheckNameUrl,
      ok: summary.hasValidNameAndUrl,
      action: () => onJumpToStep(1),
    },
    {
      key: 'tagline-palette',
      label: t.createStore.summaryCheckTaglinePalette,
      ok: summary.hasTaglineAndPalette,
      action: () => onJumpToStep(1),
    },
    {
      key: 'policies',
      label: t.createStore.summaryCheckPolicies,
      ok: summary.hasPolicies,
      action: () => onJumpToStep(1),
    },
    {
      key: 'merchandise',
      label: `${t.createStore.summaryCheckMerchandise} (${draftProducts.length})`,
      ok: summary.hasMerchandise,
      action: () => onJumpToStep(2, { highlightQueue: true }),
    },
    {
      key: 'owner',
      label: t.createStore.summaryCheckOwnerAuth,
      ok: summary.isAuthorizedOwner,
      action: onPromptOwnerLogin,
    },
  ];

  const handlePublishClick = () => {
    if (!summary.isAuthorizedOwner) {
      onPromptOwnerLogin();
      return;
    }
    if (!summary.hasValidNameAndUrl || !summary.hasTaglineAndPalette || !summary.hasPolicies) {
      onJumpToStep(1);
      return;
    }
    if (!summary.hasMerchandise) {
      onJumpToStep(2, { highlightQueue: true });
      return;
    }
    onPublish();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Full Responsive Live Storefront Preview */}
        <div className="lg:col-span-8 rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
              <AtelierProximityText>{t.createStore.stepPreview}</AtelierProximityText>
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Preview viewport width"
                className="inline-flex rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1"
              >
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  aria-pressed={previewMode === 'desktop'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    previewMode === 'desktop'
                      ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                      : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{t.createStore.desktopPreviewBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  aria-pressed={previewMode === 'mobile'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    previewMode === 'mobile'
                      ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                      : 'text-[var(--color-text-secondary)]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{t.createStore.mobilePreviewBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Boutique Window Simulation */}
          <div
            data-testid="live-store-preview-frame"
            data-preview-mode={previewMode}
            className={`rounded-[26px] border border-[var(--color-border)] bg-[var(--color-modal)] overflow-hidden shadow-[var(--shadow-sm)] transition-all duration-300 ${
              previewMode === 'mobile' ? 'max-w-[390px] mx-auto' : 'w-full'
            }`}
          >
            {/* Simulated Store Header */}
            <div
              className="px-5 sm:px-7 py-6 border-b border-[var(--color-border-subtle)] space-y-4"
              style={{
                background: `linear-gradient(135deg, ${identity.accentColor}26 0%, transparent 72%)`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  {identity.logoUrl ? (
                    <div
                      className={`relative rounded-full overflow-hidden border-2 border-[var(--color-surface)] shadow-[var(--shadow-sm)] shrink-0 ${
                        previewMode === 'mobile' ? 'w-12 h-12' : 'w-16 h-16'
                      }`}
                    >
                      <img
                        src={identity.logoUrl}
                        alt={identity.storeName || t.createStore.miniPreviewPlaceholderName}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ) : (
                    <div
                      className={`rounded-full border-2 border-[var(--color-surface)] shadow-[var(--shadow-sm)] flex items-center justify-center font-display font-semibold shrink-0 ${
                        previewMode === 'mobile' ? 'w-12 h-12 text-base' : 'w-16 h-16 text-xl'
                      }`}
                      style={{
                        backgroundColor: identity.accentColor,
                        color: accentContrast,
                      }}
                    >
                      {monogram}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3
                      className={`font-display font-semibold text-[var(--color-text-primary)] leading-tight ${
                        previewMode === 'mobile' ? 'text-xl break-words' : 'text-2xl sm:text-3xl truncate'
                      }`}
                    >
                      <AtelierProximityText className={previewMode === 'mobile' ? undefined : 'truncate'}>
                        {identity.storeName.trim() || t.createStore.miniPreviewPlaceholderName}
                      </AtelierProximityText>
                    </h3>
                    <p dir="ltr" className="text-xs text-[var(--color-text-muted)] truncate">
                      rilz.fashion/stores/{identity.slug || t.createStore.slugPlaceholder}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToStep(1)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] px-3 py-1 text-[11px] font-semibold text-[var(--color-text-primary)] shrink-0 transition-colors"
                >
                  <Pencil className="w-3 h-3" strokeWidth={1.5} />
                  <span>{t.createStore.editStepBtn}</span>
                </button>
              </div>

              <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                {identity.tagline.trim() || t.createStore.miniPreviewPlaceholderTagline}
              </p>

              {(identity.shippingPolicy.trim() || identity.returnPolicy.trim()) && (
                <div className="flex flex-wrap gap-2 text-xs text-[var(--color-text-secondary)]">
                  {identity.shippingPolicy.trim() && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] px-3 py-1">
                      <Truck className="w-3.5 h-3.5 text-[var(--color-text-accent)] shrink-0" strokeWidth={1.5} />
                      <span>{identity.shippingPolicy.trim()}</span>
                    </span>
                  )}
                  {identity.returnPolicy.trim() && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] px-3 py-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-text-accent)] shrink-0" strokeWidth={1.5} />
                      <span>{identity.returnPolicy.trim()}</span>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Simulated Store Catalog */}
            <div className="p-5 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">
                  <AtelierProximityText>
                    {t.stores.storeCatalog} ({draftProducts.length})
                  </AtelierProximityText>
                </h4>
                <button
                  type="button"
                  onClick={() => onJumpToStep(2)}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--color-background-secondary)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] px-3 py-1 text-[11px] font-semibold text-[var(--color-text-primary)] transition-colors"
                >
                  <Pencil className="w-3 h-3" strokeWidth={1.5} />
                  <span>{t.createStore.editStepBtn}</span>
                </button>
              </div>

              {draftProducts.length === 0 ? (
                <div className="rounded-2xl bg-[var(--color-background-secondary)]/65 border border-dashed border-[var(--color-border)] px-5 py-9 text-center space-y-3">
                  <Shirt className="w-6 h-6 mx-auto text-[var(--color-text-accent)]" strokeWidth={1.5} />
                  <p className="font-display text-lg font-semibold text-[var(--color-text-primary)]">
                    {t.createStore.emptyQueueTitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => onJumpToStep(2, { highlightQueue: true })}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] px-4 py-2 text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{t.createStore.addProductBtn}</span>
                  </button>
                </div>
              ) : (
                <div
                  className={`grid gap-4 ${
                    previewMode === 'mobile'
                      ? 'grid-cols-1'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {draftProducts.map((product) => (
                    <article
                      key={product.id}
                      className="rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-[var(--shadow-sm)] flex flex-col"
                    >
                      <div className="relative aspect-[3/4] w-full bg-[var(--color-background-secondary)] overflow-hidden">
                        {product.customImageUrl ? (
                          <img
                            src={product.customImageUrl}
                            alt={product.name[language]}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <Image
                            src={PRODUCT_IMAGES[product.imageKey]}
                            alt={product.name[language]}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="font-display text-base font-semibold text-[var(--color-text-primary)] line-clamp-2">
                              {product.name[language]}
                            </h5>
                            {product.status === 'draft' && (
                              <span className="rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-text-muted)] shrink-0">
                                {t.createStore.draftBadge}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-[var(--color-text-secondary)]">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-[var(--color-border)]"
                              style={{
                                backgroundColor: resolveFashionColorHex(product.colors[0] || ''),
                              }}
                              aria-hidden="true"
                            />
                            <span>{product.colors[0]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{product.sizes.join(', ')}</span>
                          </div>
                        </div>
                        <p className="text-sm font-bold tabular-nums text-[var(--color-text-accent)]">
                          {t.common.currency}
                          {product.price}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Final Store Summary & Publish Action */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 shadow-[var(--shadow-sm)] space-y-5">
            <h3 className="font-display text-2xl font-semibold text-[var(--color-text-primary)] border-b border-[var(--color-border-subtle)] pb-3">
              <AtelierProximityText>{t.createStore.summaryTitle}</AtelierProximityText>
            </h3>

            <ul className="space-y-2.5">
              {checklistRows.map((row) => (
                <li key={row.key}>
                  <button
                    type="button"
                    onClick={row.action}
                    className="w-full flex items-center justify-between gap-2 rounded-2xl bg-[var(--color-background-secondary)]/70 hover:bg-[var(--color-hover)] border border-[var(--color-border-subtle)] px-3.5 py-2.5 text-start transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0 text-xs font-medium text-[var(--color-text-primary)]">
                      {row.ok ? (
                        <CheckCircle2
                          className="w-4 h-4 text-[var(--color-success)] shrink-0"
                          strokeWidth={1.5}
                        />
                      ) : (
                        <AlertCircle
                          className="w-4 h-4 text-[var(--color-warning)] shrink-0"
                          strokeWidth={1.5}
                        />
                      )}
                      <span className="truncate">{row.label}</span>
                    </span>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${
                        row.ok
                          ? 'text-[var(--color-success-text)]'
                          : 'text-[var(--color-warning-text)]'
                      }`}
                    >
                      {row.ok ? t.createStore.summaryReadyBadge : t.createStore.summaryMissingBadge}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {!summary.hasMerchandise && (
              <div className="rounded-2xl bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)]/55 p-3.5 text-xs text-[var(--color-text-primary)] space-y-2">
                <p className="flex items-start gap-2 leading-relaxed">
                  <Sparkles className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>{t.createStore.summaryEmptyQueueMasa}</span>
                </p>
              </div>
            )}

            {!summary.isAuthorizedOwner && (
              <button
                type="button"
                onClick={onPromptOwnerLogin}
                className="w-full rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-ink-on-pink)] border border-[var(--color-border)] px-4 py-2.5 text-xs font-semibold transition-colors"
              >
                {t.createStore.signInAsOwner}
              </button>
            )}

            <button
              type="button"
              data-guide-target="create-store-publish"
              disabled={isPublishing}
              onClick={handlePublishClick}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] disabled:opacity-65 text-[var(--color-button-primary-text)] px-6 py-3.5 text-sm font-bold shadow-[var(--shadow-sm)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>{t.createStore.publishingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t.createStore.publishStoreBtn}</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </div>

      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={() => onJumpToStep(2)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-hover)] text-[var(--color-button-secondary-text)] px-5 py-2.5 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
          <span>{t.createStore.backToMerchandise}</span>
        </button>
      </div>
    </div>
  );
}

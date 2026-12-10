'use client';

import React, { useRef, useState } from 'react';
import { AtelierProximityText } from './AtelierProximityText';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Link2,
  Palette,
  RotateCcw,
  ShieldCheck,
  Store as StoreIcon,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import type { Language, Store } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import {
  checkStoreIdentityAvailability,
  generateStoreSlug,
  getAccessibleContrastTextColor,
  isValidSlugFormat,
  MAX_LOGO_FILE_BYTES,
  POLICY_MAX_LENGTH,
  sanitizeSlugInput,
  STORE_ACCENT_SWATCHES,
  STORE_NAME_MAX_LENGTH,
  TAGLINE_MAX_LENGTH,
  validateImageUploadFile,
  type CreateStoreIdentityDraft,
  type IdentityValidationErrors,
} from '@/lib/create-store';
import { MasaSuggestPopover } from './MasaSuggestPopover';

interface CreateStoreIdentityStepProps {
  t: Translations;
  language: Language;
  identity: CreateStoreIdentityDraft;
  existingStores: Store[];
  draftProductCount: number;
  errors: IdentityValidationErrors;
  onChangeIdentity: (updater: (prev: CreateStoreIdentityDraft) => CreateStoreIdentityDraft) => void;
  onContinue: () => void;
}

export function CreateStoreIdentityStep({
  t,
  language,
  identity,
  existingStores,
  draftProductCount,
  errors,
  onChangeIdentity,
  onContinue,
}: CreateStoreIdentityStepProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const [logoUploadError, setLogoUploadError] = useState('');

  const { slugAvailable, nameAvailable } = checkStoreIdentityAvailability(
    identity.storeName,
    identity.slug,
    existingStores
  );
  const slugFormatValid = isValidSlugFormat(identity.slug);

  const handleNameChange = (value: string) => {
    const trimmedMax = value.slice(0, STORE_NAME_MAX_LENGTH);
    onChangeIdentity((prev) => ({
      ...prev,
      storeName: trimmedMax,
      slug: prev.slugManuallyEdited ? prev.slug : generateStoreSlug(trimmedMax),
    }));
  };

  const handleSlugChange = (value: string) => {
    const sanitized = sanitizeSlugInput(value);
    onChangeIdentity((prev) => ({
      ...prev,
      slug: sanitized,
      slugManuallyEdited: sanitized.length > 0,
    }));
  };

  const handleLogoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const status = validateImageUploadFile(file, MAX_LOGO_FILE_BYTES);
    if (status === 'invalid_type') {
      setLogoUploadError(t.createStore.validationImageType);
      return;
    }
    if (status === 'too_large') {
      setLogoUploadError(t.createStore.validationImageSize);
      return;
    }

    setLogoUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        onChangeIdentity((prev) => ({ ...prev, logoUrl: resultUrl }));
      }
    };
    reader.readAsDataURL(file);
  };

  const monogram =
    identity.storeName
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'RL';

  const previewAccentContrast = getAccessibleContrastTextColor(identity.accentColor);

  const storeNameErrorText =
    errors.storeName === 'duplicate_name'
      ? t.createStore.validationStoreNameDuplicate
      : errors.storeName
      ? t.createStore.validationStoreName
      : !nameAvailable && identity.storeName.trim().length >= 2
      ? t.createStore.validationStoreNameDuplicate
      : '';

  const slugErrorText =
    errors.slug === 'taken'
      ? t.createStore.validationSlugTaken
      : errors.slug
      ? t.createStore.validationSlug
      : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Store Identity Form */}
      <div className="lg:col-span-7 rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
            <AtelierProximityText>{t.createStore.stepIdentity}</AtelierProximityText>
          </h2>
        </div>

        {/* Store Name */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="store-name-input"
              className="text-xs font-semibold text-[var(--color-text-primary)]"
            >
              {t.createStore.storeNameLabel}
            </label>
            <div className="flex items-center gap-3">
              <span className="text-[11px] tabular-nums text-[var(--color-text-muted)]">
                {identity.storeName.length}/{STORE_NAME_MAX_LENGTH}
              </span>
            </div>
          </div>

          <input
            id="store-name-input"
            data-guide-target="create-store-name"
            type="text"
            maxLength={STORE_NAME_MAX_LENGTH}
            value={identity.storeName}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder={t.createStore.storeNamePlaceholder}
            aria-invalid={Boolean(storeNameErrorText)}
            className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] transition-colors ${
              storeNameErrorText
                ? 'border-[var(--color-error)]'
                : 'border-[var(--color-input-border)]'
            }`}
          />

          <MasaSuggestPopover
            t={t}
            language={language}
            field="storeName"
            context={{ currentText: identity.storeName }}
            onApplySuggestion={(val) => handleNameChange(val)}
          />

          {storeNameErrorText && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>{storeNameErrorText}</span>
            </p>
          )}
        </div>

        {/* Store URL / Slug */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="store-slug-input"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-primary)]"
            >
              <Link2 className="w-3.5 h-3.5 text-[var(--color-text-accent)]" strokeWidth={1.5} />
              <span>{t.createStore.slugLabel}</span>
            </label>

            {identity.slug.length > 0 && (
              <span
                data-testid="slug-availability-status"
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  !slugFormatValid
                    ? 'text-[var(--color-error-text)]'
                    : slugAvailable
                    ? 'text-[var(--color-success-text)]'
                    : 'text-[var(--color-error-text)]'
                }`}
              >
                {!slugFormatValid ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{t.createStore.slugInvalid}</span>
                  </>
                ) : slugAvailable ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{t.createStore.slugAvailable}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{t.createStore.slugTaken}</span>
                  </>
                )}
              </span>
            )}
          </div>

          <div
            dir="ltr"
            className={`flex items-center rounded-2xl bg-[var(--color-input-bg)] border overflow-hidden focus-within:outline-2 focus-within:outline-[var(--color-focus-ring)] ${
              slugErrorText || (identity.slug && (!slugFormatValid || !slugAvailable))
                ? 'border-[var(--color-error)]'
                : 'border-[var(--color-input-border)]'
            }`}
          >
            <span className="px-3.5 py-3 text-xs font-medium text-[var(--color-text-muted)] bg-[var(--color-background-secondary)] border-r border-[var(--color-border-subtle)] select-none shrink-0">
              rilz.fashion/stores/
            </span>
            <input
              id="store-slug-input"
              dir="ltr"
              type="text"
              value={identity.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder={t.createStore.slugPlaceholder}
              aria-invalid={Boolean(slugErrorText)}
              className="flex-1 min-w-0 bg-transparent px-3.5 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none"
            />
          </div>
          <p className="text-[11px] text-[var(--color-text-muted)]">{t.createStore.slugHint}</p>
          {slugErrorText && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>{slugErrorText}</span>
            </p>
          )}
        </div>

        {/* Editorial Tagline */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="store-tagline-input"
              className="text-xs font-semibold text-[var(--color-text-primary)]"
            >
              {t.createStore.taglineLabel}
            </label>
            <span className="text-[11px] tabular-nums text-[var(--color-text-muted)]">
              {identity.tagline.length}/{TAGLINE_MAX_LENGTH}
            </span>
          </div>

          <input
            id="store-tagline-input"
            type="text"
            maxLength={TAGLINE_MAX_LENGTH}
            value={identity.tagline}
            onChange={(e) =>
              onChangeIdentity((prev) => ({
                ...prev,
                tagline: e.target.value.slice(0, TAGLINE_MAX_LENGTH),
              }))
            }
            placeholder={t.createStore.taglinePlaceholder}
            aria-invalid={Boolean(errors.tagline)}
            className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] ${
              errors.tagline ? 'border-[var(--color-error)]' : 'border-[var(--color-input-border)]'
            }`}
          />

          <MasaSuggestPopover
            t={t}
            language={language}
            field="tagline"
            context={{
              storeName: identity.storeName,
              currentText: identity.tagline,
            }}
            onApplySuggestion={(val) =>
              onChangeIdentity((prev) => ({
                ...prev,
                tagline: val.slice(0, TAGLINE_MAX_LENGTH),
              }))
            }
          />

          {errors.tagline && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>{t.createStore.validationTagline}</span>
            </p>
          )}
        </div>

        {/* Store Accent Color + Optional Logo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
          <div className="space-y-2.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-primary)]">
              <Palette className="w-3.5 h-3.5 text-[var(--color-text-accent)]" strokeWidth={1.5} />
              <span>{t.createStore.accentColorLabel}</span>
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              {STORE_ACCENT_SWATCHES.map((swatch) => {
                const selected = identity.accentColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() =>
                      onChangeIdentity((prev) => ({ ...prev, accentColor: swatch.hex }))
                    }
                    aria-pressed={selected}
                    aria-label={`${swatch.label[language]} (${swatch.hex})`}
                    title={swatch.label[language]}
                    className={`w-9 h-9 rounded-full border transition-transform focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                      selected
                        ? 'scale-110 ring-2 ring-[var(--color-text-accent)] ring-offset-2 ring-offset-[var(--color-surface)] border-[var(--color-text-primary)]/40'
                        : 'border-[var(--color-border)] hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}

              <label className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] cursor-pointer hover:bg-[var(--color-hover)] transition-colors">
                <input
                  type="color"
                  aria-label={t.createStore.customColorLabel}
                  value={identity.accentColor}
                  onChange={(e) =>
                    onChangeIdentity((prev) => ({ ...prev, accentColor: e.target.value }))
                  }
                  className="w-4 h-4 rounded-full border-0 bg-transparent p-0 cursor-pointer"
                />
                <span dir="ltr" className="tabular-nums text-[11px]">{identity.accentColor.toUpperCase()}</span>
              </label>
            </div>
          </div>

          {/* Optional Logo Upload */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[var(--color-text-primary)]">
              {t.createStore.logoUploadLabel}
            </p>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleLogoSelected}
              className="sr-only"
            />
            <div className="flex items-center gap-3">
              {identity.logoUrl ? (
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[var(--color-border)] shrink-0">
                  <img
                    src={identity.logoUrl}
                    alt={identity.storeName || t.createStore.logoUploadLabel}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-background-secondary)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] px-3.5 py-2 text-xs font-semibold text-[var(--color-text-primary)] transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-[var(--color-text-accent)]" strokeWidth={1.5} />
                  <span>{t.createStore.logoUploadLabel.split(' (')[0]}</span>
                </button>
                {identity.logoUrl && (
                  <button
                    type="button"
                    onClick={() => onChangeIdentity((prev) => ({ ...prev, logoUrl: '' }))}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-error-text)] transition-colors"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{t.createStore.logoRemove}</span>
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-[var(--color-text-muted)]">{t.createStore.logoUploadHint}</p>
            {logoUploadError && (
              <p className="text-xs font-medium text-[var(--color-error-text)]">{logoUploadError}</p>
            )}
          </div>
        </div>

        {/* Policies: Shipping & Returns (Owner-authored, zero pre-filled defaults) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--color-border-subtle)]">
          <div className="space-y-1.5">
            <label
              htmlFor="store-shipping"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-primary)]"
            >
              <Truck className="w-4 h-4 text-[var(--color-text-accent)]" strokeWidth={1.5} />
              <span>{t.createStore.shippingLabel}</span>
            </label>
            <textarea
              id="store-shipping"
              rows={2}
              maxLength={POLICY_MAX_LENGTH}
              value={identity.shippingPolicy}
              onChange={(e) =>
                onChangeIdentity((prev) => ({
                  ...prev,
                  shippingPolicy: e.target.value.slice(0, POLICY_MAX_LENGTH),
                }))
              }
              placeholder={t.createStore.shippingPlaceholder}
              aria-invalid={Boolean(errors.shippingPolicy)}
              className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] resize-none ${
                errors.shippingPolicy
                  ? 'border-[var(--color-error)]'
                  : 'border-[var(--color-input-border)]'
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="store-returns"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-primary)]"
            >
              <RotateCcw className="w-4 h-4 text-[var(--color-text-accent)]" strokeWidth={1.5} />
              <span>{t.createStore.returnLabel}</span>
            </label>
            <textarea
              id="store-returns"
              rows={2}
              maxLength={POLICY_MAX_LENGTH}
              value={identity.returnPolicy}
              onChange={(e) =>
                onChangeIdentity((prev) => ({
                  ...prev,
                  returnPolicy: e.target.value.slice(0, POLICY_MAX_LENGTH),
                }))
              }
              placeholder={t.createStore.returnPlaceholder}
              aria-invalid={Boolean(errors.returnPolicy)}
              className={`w-full rounded-2xl bg-[var(--color-input-bg)] border px-3.5 py-2.5 text-xs leading-relaxed text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)] resize-none ${
                errors.returnPolicy
                  ? 'border-[var(--color-error)]'
                  : 'border-[var(--color-input-border)]'
              }`}
            />
          </div>
        </div>

        {(errors.shippingPolicy || errors.returnPolicy) && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-error-text)]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span>{t.createStore.validationPolicies}</span>
          </p>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-3 text-sm font-semibold shadow-[var(--shadow-sm)] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <span>{t.createStore.continueToMerchandise}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Right: Responsive Live Storefront Mini-Preview Card */}
      <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
        <div className="rounded-[28px] bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-[var(--shadow-sm)]">
          <div className="px-5 py-3 border-b border-[var(--color-border-subtle)] flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-text-accent)]">
              {t.createStore.miniPreviewEyebrow}
            </span>
            <span
              dir="ltr"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: identity.accentColor,
                color: previewAccentContrast,
              }}
            >
              {identity.accentColor.toUpperCase()}
            </span>
          </div>

          <div
            className="p-6 space-y-5"
            style={{
              background: `linear-gradient(145deg, ${identity.accentColor}26 0%, transparent 70%)`,
            }}
          >
            <div className="flex items-center gap-4">
              {identity.logoUrl ? (
                <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[var(--color-surface)] shadow-[var(--shadow-sm)] shrink-0">
                  <img
                    src={identity.logoUrl}
                    alt={identity.storeName || t.createStore.miniPreviewPlaceholderName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div
                  className="w-16 h-16 rounded-full border-2 border-[var(--color-surface)] shadow-[var(--shadow-sm)] flex items-center justify-center font-display text-xl font-semibold shrink-0"
                  style={{
                    backgroundColor: identity.accentColor,
                    color: previewAccentContrast,
                  }}
                >
                  {identity.storeName.trim() ? (
                    monogram
                  ) : (
                    <StoreIcon className="w-6 h-6" strokeWidth={1.5} />
                  )}
                </div>
              )}

              <div className="min-w-0">
                <h3 className="font-display text-2xl font-semibold text-[var(--color-text-primary)] truncate">
                  {identity.storeName.trim() || t.createStore.miniPreviewPlaceholderName}
                </h3>
                <p dir="ltr" className="text-xs text-[var(--color-text-muted)] truncate">
                  rilz.fashion/stores/{identity.slug || t.createStore.slugPlaceholder}
                </p>
              </div>
            </div>

            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed min-h-[2.5rem]">
              {identity.tagline.trim() || t.createStore.miniPreviewPlaceholderTagline}
            </p>

            <div className="space-y-2 pt-3 border-t border-[var(--color-border-subtle)] text-xs text-[var(--color-text-secondary)]">
              {identity.shippingPolicy.trim() || identity.returnPolicy.trim() ? (
                <>
                  {identity.shippingPolicy.trim() && (
                    <p className="flex items-start gap-2">
                      <Truck className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span>{identity.shippingPolicy.trim()}</span>
                    </p>
                  )}
                  {identity.returnPolicy.trim() && (
                    <p className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span>{identity.returnPolicy.trim()}</span>
                    </p>
                  )}
                </>
              ) : (
                <p className="text-[var(--color-text-muted)] italic">
                  {t.createStore.miniPreviewNoPolicies}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between text-xs text-[var(--color-text-muted)] tabular-nums">
              <span>
                {draftProductCount} {t.createStore.miniPreviewPiecesQueued}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

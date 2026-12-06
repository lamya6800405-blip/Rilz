'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Spool,
} from 'lucide-react';
import type {
  CartItem,
  Language,
  Product,
  RestockSubscription,
  UserAccount,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES, STORE_EDITORIAL_IMAGES } from '@/lib/media';
import { resolveFashionColorHex } from '@/lib/store-atelier';
import {
  hasDuplicateRestockSubscription,
  recommendSimilarPieces,
  validateRestockEmail,
  type ProductAvailabilityAnalysis,
} from '@/lib/variant-availability';

export interface RestockRegisterResult {
  ok: boolean;
  duplicate?: boolean;
  error?: string;
}

interface LuxuryAvailabilityNoticeProps {
  product: Product;
  catalogProducts: readonly Product[];
  cart: readonly CartItem[];
  analysis: ProductAvailabilityAnalysis;
  activeColor: string;
  activeSize: string;
  language: Language;
  t: Translations;
  user: UserAccount;
  restockSubscriptions: readonly RestockSubscription[];
  reducedMotion: boolean;
  onSelectAlternativeVariant: (color: string, size: string) => void;
  onSelectRecommendedProduct: (product: Product, color: string, size: string) => void;
  onRegisterRestock: (payload: {
    productId: string;
    color: string;
    size: string;
    email: string;
  }) => RestockRegisterResult;
  onPromptSignIn: () => void;
}

function formatCopy(
  template: string,
  tokens: Record<string, string>
): string {
  return Object.entries(tokens).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, value),
    template
  );
}

export function LuxuryAvailabilityNotice({
  product,
  catalogProducts,
  cart,
  analysis,
  activeColor,
  activeSize,
  language,
  t,
  user,
  restockSubscriptions,
  reducedMotion,
  onSelectAlternativeVariant,
  onSelectRecommendedProduct,
  onRegisterRestock,
  onPromptSignIn,
}: LuxuryAvailabilityNoticeProps) {
  const copy = t.productModal.availability;

  const [expandedPanel, setExpandedPanel] = useState<'none' | 'options' | 'similar'>('none');
  const [guestEmailInput, setGuestEmailInput] = useState<string>('');
  const [showEmailForm, setShowEmailForm] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<{
    variantKey: string;
    kind: 'saved' | 'duplicate' | 'error';
    message: string;
  } | null>(null);

  const variantKey = `${product.id}::${activeColor}::${activeSize}`;
  const authenticatedEmail =
    user.role !== 'guest' && user.email && validateRestockEmail(user.email)
      ? user.email.trim()
      : '';
  const effectiveEmail = authenticatedEmail || guestEmailInput.trim();

  const alreadySubscribed = useMemo(
    () =>
      hasDuplicateRestockSubscription(restockSubscriptions, {
        productId: product.id,
        color: activeColor,
        size: activeSize,
        email: effectiveEmail || undefined,
        userId: user.role !== 'guest' ? user.id : undefined,
      }),
    [restockSubscriptions, product.id, activeColor, activeSize, effectiveEmail, user.role, user.id]
  );

  const similarPieces = useMemo(
    () =>
      recommendSimilarPieces({
        product,
        selectedColor: activeColor,
        selectedSize: activeSize,
        catalog: catalogProducts,
        cart,
        limit: 3,
      }),
    [product, activeColor, activeSize, catalogProducts, cart]
  );

  const contextualMessage = useMemo(() => {
    switch (analysis.kind) {
      case 'product_out_of_stock':
        return copy.productOutOfStockMsg;
      case 'color_unavailable':
        return formatCopy(copy.colorUnavailableMsg, { color: activeColor });
      case 'size_unavailable':
        return formatCopy(copy.sizeUnavailableMsg, { size: activeSize });
      case 'combination_unavailable':
      default:
        return formatCopy(copy.combinationUnavailableMsg, {
          color: activeColor,
          size: activeSize,
        });
    }
  }, [analysis.kind, activeColor, activeSize, copy]);

  const masaLine = useMemo(() => {
    if (analysis.kind === 'product_out_of_stock') {
      return copy.masaPromptProductOutLine;
    }
    return formatCopy(copy.masaPromptLine, { size: activeSize });
  }, [analysis.kind, activeSize, copy]);

  const activeFeedbackForVariant =
    statusFeedback && statusFeedback.variantKey === variantKey ? statusFeedback : null;

  const submitRestock = (emailToRegister: string) => {
    setEmailError(null);
    if (!validateRestockEmail(emailToRegister)) {
      setEmailError(copy.notifyInvalidEmail);
      return;
    }
    const result = onRegisterRestock({
      productId: product.id,
      color: activeColor,
      size: activeSize,
      email: emailToRegister.trim(),
    });
    if (result.ok) {
      setShowEmailForm(false);
      setStatusFeedback({
        variantKey,
        kind: 'saved',
        message: copy.notifySuccessMsg,
      });
    } else if (result.duplicate) {
      setShowEmailForm(false);
      setStatusFeedback({
        variantKey,
        kind: 'duplicate',
        message: copy.notifyDuplicateMsg,
      });
    } else {
      setEmailError(result.error ?? copy.notifyInvalidEmail);
    }
  };

  const handleNotifyClick = () => {
    setEmailError(null);
    if (alreadySubscribed) {
      setStatusFeedback({
        variantKey,
        kind: 'duplicate',
        message: copy.notifyDuplicateMsg,
      });
      return;
    }

    if (authenticatedEmail) {
      submitRestock(authenticatedEmail);
      return;
    }

    setShowEmailForm((prev) => !prev);
  };

  const handleGuestEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitRestock(guestEmailInput);
  };

  const isRegistered = alreadySubscribed || activeFeedbackForVariant?.kind === 'saved';

  const hasExploreAlternatives =
    analysis.availableSizesForActiveColor.length > 0 ||
    analysis.availableColorsForActiveSize.length > 0 ||
    analysis.availableCombinations.length > 0;

  return (
    <AnimatePresence initial={false}>
      {!analysis.isSelectedAvailable && (
        <motion.section
          key="luxury-availability-notice"
          role="status"
          aria-live="polite"
          data-testid="luxury-availability-notice"
          data-availability-kind={analysis.kind}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{
            duration: reducedMotion ? 0 : 0.28,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="rounded-[20px] bg-[#FBF6F5] dark:bg-[#332329] border border-[rgba(107,45,60,0.25)] dark:border-[rgba(223,158,177,0.28)] px-4 py-3.5 text-[#261A1E] dark:text-[#F1E5D8]"
        >
          {/* Editorial Header */}
          <div className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full bg-[rgba(107,45,60,0.08)] dark:bg-[rgba(223,158,177,0.14)] text-[#6B2D3C] dark:text-[#DF9EB1] shrink-0"
            >
              <Spool className="w-4 h-4" strokeWidth={1.5} />
            </span>

            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="font-display text-base sm:text-[17px] font-semibold leading-snug text-[#6B2D3C] dark:text-[#F1E5D8]">
                {copy.noticeTitle}
              </h3>
              <p className="text-xs leading-relaxed text-[#574248] dark:text-[#D4C0C5]">
                {contextualMessage}
              </p>
              <p className="text-[11px] leading-relaxed text-[#6B2D3C]/90 dark:text-[#DF9EB1] pt-0.5">
                {masaLine}
              </p>
            </div>
          </div>

          {/* Three Smart Actions */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {/* 01. Primary: Notify Me */}
            <button
              type="button"
              onClick={handleNotifyClick}
              data-testid="availability-notify-btn"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                isRegistered
                  ? 'bg-[rgba(107,45,60,0.12)] dark:bg-[rgba(223,158,177,0.2)] text-[#6B2D3C] dark:text-[#F1E5D8] border border-[rgba(107,45,60,0.28)] dark:border-[rgba(223,158,177,0.35)]'
                  : 'bg-[#6B2D3C] hover:bg-[#582230] dark:bg-[#9D3B59] dark:hover:bg-[#B04868] text-[#FAF4EC]'
              }`}
            >
              {isRegistered ? (
                <Check className="w-3.5 h-3.5" strokeWidth={1.7} />
              ) : (
                <Bell className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
              <span>{isRegistered ? copy.notifySavedBtn : copy.notifyBtn}</span>
            </button>

            {/* 02. Secondary: Explore Available Options */}
            <button
              type="button"
              onClick={() =>
                setExpandedPanel((prev) => (prev === 'options' ? 'none' : 'options'))
              }
              aria-expanded={expandedPanel === 'options'}
              data-testid="availability-explore-btn"
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                expandedPanel === 'options'
                  ? 'bg-[#E8B9C8]/45 dark:bg-[#D99CAD]/22 border-[rgba(107,45,60,0.4)] dark:border-[rgba(223,158,177,0.45)] text-[#261A1E] dark:text-[#F1E5D8]'
                  : 'bg-[#FFFDF9]/80 dark:bg-[#2C2025]/85 border-[rgba(107,45,60,0.22)] dark:border-[rgba(223,158,177,0.24)] text-[#574248] dark:text-[#D4C0C5] hover:text-[#261A1E] dark:hover:text-[#F1E5D8]'
              }`}
            >
              <span>{copy.exploreOptionsBtn}</span>
              {expandedPanel === 'options' ? (
                <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
            </button>

            {/* 03. Secondary: Suggest a Similar Piece (masa) */}
            <button
              type="button"
              onClick={() =>
                setExpandedPanel((prev) => (prev === 'similar' ? 'none' : 'similar'))
              }
              aria-expanded={expandedPanel === 'similar'}
              data-testid="availability-similar-btn"
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                expandedPanel === 'similar'
                  ? 'bg-[#E8B9C8]/45 dark:bg-[#D99CAD]/22 border-[rgba(107,45,60,0.4)] dark:border-[rgba(223,158,177,0.45)] text-[#261A1E] dark:text-[#F1E5D8]'
                  : 'bg-[#FFFDF9]/80 dark:bg-[#2C2025]/85 border-[rgba(107,45,60,0.22)] dark:border-[rgba(223,158,177,0.24)] text-[#574248] dark:text-[#D4C0C5] hover:text-[#261A1E] dark:hover:text-[#F1E5D8]'
              }`}
            >
              <span>{copy.suggestSimilarBtn}</span>
            </button>
          </div>

          {/* Guest Email Capture Form for Notify Me */}
          <AnimatePresence initial={false}>
            {showEmailForm && !isRegistered && (
              <motion.form
                key="restock-email-form"
                onSubmit={handleGuestEmailSubmit}
                noValidate
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
                className="mt-3 pt-2.5 border-t border-[rgba(107,45,60,0.14)] dark:border-[rgba(223,158,177,0.18)] space-y-2"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="sr-only" htmlFor={`restock-email-${product.id}`}>
                    {copy.notifyEmailLabel}
                  </label>
                  <input
                    id={`restock-email-${product.id}`}
                    type="email"
                    value={guestEmailInput}
                    onChange={(e) => {
                      setGuestEmailInput(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder={copy.notifyEmailPlaceholder}
                    data-testid="availability-email-input"
                    className="flex-1 min-w-0 rounded-full bg-[#FFFDF9] dark:bg-[#251A1E] border border-[rgba(107,45,60,0.22)] dark:border-[rgba(223,158,177,0.26)] px-3.5 py-1.5 text-xs text-[#261A1E] dark:text-[#F1E5D8] placeholder:text-[#7A636A] dark:placeholder:text-[#A68E96] focus:outline-none focus:border-[#6B2D3C] dark:focus:border-[#DF9EB1]"
                  />
                  <button
                    type="submit"
                    data-testid="availability-email-submit"
                    className="rounded-full bg-[#6B2D3C] hover:bg-[#582230] dark:bg-[#9D3B59] dark:hover:bg-[#B04868] text-[#FAF4EC] px-4 py-1.5 text-xs font-semibold transition-colors shrink-0"
                  >
                    {copy.notifySubmitEmailBtn}
                  </button>
                </div>

                {emailError && (
                  <p
                    data-testid="availability-email-error"
                    className="text-[11px] font-medium text-[#6B2D3C] dark:text-[#DF9EB1]"
                  >
                    {emailError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={onPromptSignIn}
                  className="text-[11px] underline underline-offset-2 text-[#6B2D3C] dark:text-[#DF9EB1] hover:opacity-80"
                >
                  {copy.notifySignInPrompt}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Confirmed Restock Alert Feedback */}
          {(isRegistered || activeFeedbackForVariant) && (
            <div
              data-testid="availability-notify-confirmation"
              className="mt-2.5 pt-2.5 border-t border-[rgba(107,45,60,0.14)] dark:border-[rgba(223,158,177,0.18)] space-y-0.5"
            >
              <p className="text-xs font-medium text-[#6B2D3C] dark:text-[#DF9EB1] flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                <span>
                  {activeFeedbackForVariant?.kind === 'duplicate'
                    ? copy.notifyDuplicateMsg
                    : copy.notifySuccessMsg}
                </span>
              </p>
              <p className="text-[11px] text-[#735C63] dark:text-[#B29AA2]">
                {copy.notifyLocalNote}
              </p>
            </div>
          )}

          {/* Panel 02: Explore Available Options (In-Stock Variants for This Product) */}
          <AnimatePresence initial={false}>
            {expandedPanel === 'options' && (
              <motion.div
                key="explore-options-panel"
                data-testid="availability-options-panel"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reducedMotion ? 0 : 0.22 }}
                className="mt-3 pt-3 border-t border-[rgba(107,45,60,0.14)] dark:border-[rgba(223,158,177,0.18)] space-y-2.5"
              >
                {!hasExploreAlternatives ? (
                  <p className="text-xs text-[#574248] dark:text-[#D4C0C5]">
                    {copy.noAlternativeVariants}
                  </p>
                ) : (
                  <>
                    {analysis.availableSizesForActiveColor.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold text-[#574248] dark:text-[#D4C0C5]">
                          {formatCopy(copy.availableSizesForShade, { color: activeColor })}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.availableSizesForActiveColor.map((size) => (
                            <button
                              key={`alt-size-${size}`}
                              type="button"
                              onClick={() => onSelectAlternativeVariant(activeColor, size)}
                              className="rounded-full bg-[#FFFDF9] dark:bg-[#2C2025] border border-[rgba(107,45,60,0.22)] dark:border-[rgba(223,158,177,0.26)] hover:border-[#6B2D3C] dark:hover:border-[#DF9EB1] px-3 py-1 text-xs font-semibold text-[#261A1E] dark:text-[#F1E5D8] transition-colors"
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysis.availableColorsForActiveSize.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold text-[#574248] dark:text-[#D4C0C5]">
                          {formatCopy(copy.availableShadesForSize, { size: activeSize })}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.availableColorsForActiveSize.map((color) => (
                            <button
                              key={`alt-color-${color}`}
                              type="button"
                              onClick={() => onSelectAlternativeVariant(color, activeSize)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9] dark:bg-[#2C2025] border border-[rgba(107,45,60,0.22)] dark:border-[rgba(223,158,177,0.26)] hover:border-[#6B2D3C] dark:hover:border-[#DF9EB1] px-3 py-1 text-xs font-medium text-[#261A1E] dark:text-[#F1E5D8] transition-colors"
                            >
                              <span
                                aria-hidden="true"
                                className="w-2.5 h-2.5 rounded-full border border-black/15"
                                style={{ backgroundColor: resolveFashionColorHex(color) }}
                              />
                              <span>{color}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysis.availableSizesForActiveColor.length === 0 &&
                      analysis.availableColorsForActiveSize.length === 0 &&
                      analysis.availableCombinations.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold text-[#574248] dark:text-[#D4C0C5]">
                            {copy.availableCombinationsLabel}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {analysis.availableCombinations.slice(0, 6).map((combo) => (
                              <button
                                key={`alt-combo-${combo.color}-${combo.size}`}
                                type="button"
                                onClick={() =>
                                  onSelectAlternativeVariant(combo.color, combo.size)
                                }
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9] dark:bg-[#2C2025] border border-[rgba(107,45,60,0.22)] dark:border-[rgba(223,158,177,0.26)] hover:border-[#6B2D3C] dark:hover:border-[#DF9EB1] px-3 py-1 text-xs font-medium text-[#261A1E] dark:text-[#F1E5D8] transition-colors"
                              >
                                <span
                                  aria-hidden="true"
                                  className="w-2.5 h-2.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: resolveFashionColorHex(combo.color) }}
                                />
                                <span>
                                  {combo.color} · {combo.size}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Panel 03: Suggest a Similar Piece (masa In-Stock Recommendations) */}
          <AnimatePresence initial={false}>
            {expandedPanel === 'similar' && (
              <motion.div
                key="similar-pieces-panel"
                data-testid="availability-similar-panel"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reducedMotion ? 0 : 0.22 }}
                className="mt-3 pt-3 border-t border-[rgba(107,45,60,0.14)] dark:border-[rgba(223,158,177,0.18)] space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6B2D3C] dark:text-[#DF9EB1] whitespace-nowrap shrink-0">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                    <span>{copy.masaHeader}</span>
                  </p>
                  <span className="text-[11px] text-[#735C63] dark:text-[#B29AA2]">
                    {copy.masaHelperLine}
                  </span>
                </div>

                {similarPieces.length === 0 ? (
                  <p className="text-xs text-[#574248] dark:text-[#D4C0C5]">
                    {formatCopy(copy.similarEmpty, { size: activeSize })}
                  </p>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[11px] text-[#574248] dark:text-[#D4C0C5]">
                      {formatCopy(copy.similarIntro, { size: activeSize })}
                    </p>
                    <div className="space-y-2">
                      {similarPieces.map((rec) => {
                        const thumb =
                          STORE_EDITORIAL_IMAGES[rec.imageKey] ??
                          PRODUCT_IMAGES[rec.product.imageKey];
                        return (
                          <div
                            key={rec.product.id}
                            data-testid={`similar-piece-${rec.product.id}`}
                            className="flex items-center gap-3 rounded-[14px] bg-[#FFFDF9] dark:bg-[#2C2025] border border-[rgba(107,45,60,0.16)] dark:border-[rgba(223,158,177,0.2)] p-2"
                          >
                            <div className="relative w-12 h-14 rounded-[10px] overflow-hidden bg-[var(--color-background-secondary)] shrink-0">
                              {rec.customImageUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={rec.customImageUrl}
                                  alt={rec.product.name[language]}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <Image
                                  src={thumb}
                                  alt={rec.product.name[language]}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              )}
                            </div>

                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="text-xs font-semibold text-[#261A1E] dark:text-[#F1E5D8] truncate">
                                {rec.product.name[language]}
                              </p>
                              <p className="text-[11px] text-[#735C63] dark:text-[#B29AA2] truncate">
                                {rec.product.storeName} ·{' '}
                                {formatCopy(copy.similarSizeTag, { size: rec.matchedSize })}
                              </p>
                              <p className="text-xs font-bold text-[#6B2D3C] dark:text-[#DF9EB1] tabular-nums">
                                {t.common.currency}
                                {rec.price}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                onSelectRecommendedProduct(
                                  rec.product,
                                  rec.matchedColor,
                                  rec.matchedSize
                                )
                              }
                              data-testid={`view-similar-${rec.product.id}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#E8D5C0] hover:bg-[#E8B9C8] dark:bg-[#3E2E34] dark:hover:bg-[#4D3941] px-3 py-1.5 text-[11px] font-semibold text-[#261A1E] dark:text-[#F1E5D8] transition-colors shrink-0"
                            >
                              <span>{copy.viewPieceBtn}</span>
                              <ArrowRight
                                className="w-3 h-3 rtl:rotate-180"
                                strokeWidth={1.6}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

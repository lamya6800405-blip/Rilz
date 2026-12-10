'use client';

import React, { useEffect, useState } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import {
  Banknote,
  Check,
  CreditCard,
  Loader2,
  MapPin,
  Pencil,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import type { DeliveryMethod } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import {
  COMPLIMENTARY_SHIPPING_THRESHOLD,
  EXPRESS_DELIVERY_FEE,
  type CheckoutInvoiceBreakdown,
} from '@/lib/catalog-logic';
import { AtelierProximityText } from './AtelierProximityText';

interface PurchasesOrderSummaryProps {
  t: Translations;
  invoice: CheckoutInvoiceBreakdown;
  deliveryMethod: DeliveryMethod;
  onChangeDeliveryMethod: (method: DeliveryMethod) => void;
  address: string;
  onChangeAddress: (nextAddress: string) => void;
  paymentMethod: 'card' | 'cod';
  onChangePaymentMethod: (method: 'card' | 'cod') => void;
  giftWrapping: boolean;
  onToggleGiftWrapping: (next: boolean) => void;
  giftNote: string;
  onChangeGiftNote: (note: string) => void;
  submitting: boolean;
  cartEmpty: boolean;
  deleteError: string | null;
  onDismissDeleteError: () => void;
  onSubmitOrder: (e: React.FormEvent) => void;
  onAskMasaBeforeCheckout: () => void;
  deleteBinRef: React.RefObject<HTMLButtonElement | null>;
  isFlightActive: boolean;
  binReceiveTick: number;
  reducedMotion: boolean;
}

export function PurchasesOrderSummary({
  t,
  invoice,
  deliveryMethod,
  onChangeDeliveryMethod,
  address,
  onChangeAddress,
  paymentMethod,
  onChangePaymentMethod,
  giftWrapping,
  onToggleGiftWrapping,
  giftNote,
  onChangeGiftNote,
  submitting,
  cartEmpty,
  deleteError,
  onDismissDeleteError,
  onSubmitOrder,
  onAskMasaBeforeCheckout,
  deleteBinRef,
  isFlightActive,
  binReceiveTick,
  reducedMotion,
}: PurchasesOrderSummaryProps) {
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState(address);
  const [binIdleHintVisible, setBinIdleHintVisible] = useState(false);

  const binControls = useAnimationControls();

  useEffect(() => {
    if (binReceiveTick <= 0 || reducedMotion) return;
    binControls.start({
      scale: [1, 1.18, 0.94, 1],
      transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
    });
  }, [binReceiveTick, reducedMotion, binControls]);

  const handleSaveAddress = () => {
    const cleaned = addressDraft.trim();
    if (cleaned) {
      onChangeAddress(cleaned);
    } else {
      setAddressDraft(address);
    }
    setEditingAddress(false);
  };

  const handleBinClick = () => {
    setBinIdleHintVisible(true);
    window.setTimeout(() => setBinIdleHintVisible(false), 2600);
  };

  const netMerchandise = Math.max(0, invoice.subtotal - invoice.discount);

  return (
    <form
      onSubmit={onSubmitOrder}
      data-testid="purchases-order-summary"
      className="lg:col-span-5 rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 sm:p-6 shadow-[var(--shadow-sm)] h-fit"
    >
      <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)] pb-3.5 border-b border-[var(--color-border)]">
        <AtelierProximityText>{t.purchases.orderSummaryTitle}</AtelierProximityText>
      </h2>

      {/* Section A: Transparent Invoice Breakdown (Subtotal - Discounts + Delivery Fee + Taxes) */}
      <div className="py-4 border-b border-[var(--color-border)] space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--color-text-secondary)]">{t.purchases.subtotal}</span>
          <span
            data-testid="summary-subtotal-value"
            className="font-semibold tabular-nums text-[var(--color-text-primary)]"
          >
            {t.common.currency}
            {invoice.subtotal}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--color-text-secondary)]">{t.purchases.discounts}</span>
          <span
            data-testid="summary-discount-value"
            className="font-semibold tabular-nums text-[var(--color-text-primary)]"
          >
            {invoice.discount > 0
              ? `-${t.common.currency}${invoice.discount}`
              : `${t.common.currency}0`}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--color-text-secondary)]">{t.purchases.deliveryFee}</span>
          <span
            data-testid="summary-shipping-value"
            className={`font-semibold tabular-nums text-end ${
              !invoice.deliveryFeeDetermined
                ? 'text-xs text-[var(--color-text-muted)] font-medium'
                : invoice.deliveryFee === 0
                ? 'text-[var(--color-text-accent)]'
                : 'text-[var(--color-text-primary)]'
            }`}
          >
            {!invoice.deliveryFeeDetermined
              ? t.purchases.deliveryFeePendingAddress
              : invoice.deliveryFee === 0
              ? t.purchases.free
              : `${t.common.currency}${invoice.deliveryFee}`}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--color-text-secondary)]">{t.purchases.taxesAndFees}</span>
          <span
            data-testid="summary-tax-value"
            className="font-semibold tabular-nums text-[var(--color-text-primary)]"
          >
            {t.common.currency}
            {invoice.taxAmount}
          </span>
        </div>

        {deliveryMethod === 'standard' &&
          invoice.deliveryFeeDetermined &&
          invoice.deliveryFee > 0 &&
          netMerchandise > 0 &&
          netMerchandise < COMPLIMENTARY_SHIPPING_THRESHOLD && (
            <p className="text-[11px] text-[var(--color-text-muted)]">
              {t.purchases.shippingThresholdHint}
            </p>
          )}

        <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[var(--color-border-subtle)]">
          <span className="text-base font-bold text-[var(--color-text-primary)]">
            {t.purchases.total}
          </span>
          <span
            data-testid="summary-total-value"
            className="text-xl font-bold tabular-nums text-[var(--color-text-accent)]"
          >
            {t.common.currency}
            {invoice.finalTotal}
          </span>
        </div>
      </div>

      {/* Section B: Delivery Method Selector + Address */}
      <div className="py-4 border-b border-[var(--color-border)] space-y-3">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {t.purchases.deliveryMethodLabel}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeDeliveryMethod('standard')}
              data-testid="delivery-method-standard"
              className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer text-center leading-snug ${
                deliveryMethod === 'standard'
                  ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-accent)]/55 text-[var(--color-text-accent)] shadow-xs'
                  : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
              }`}
            >
              <Truck className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>{t.purchases.standardDeliveryOption}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDeliveryMethod('express')}
              data-testid="delivery-method-express"
              className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer text-center leading-snug ${
                deliveryMethod === 'express'
                  ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-accent)]/55 text-[var(--color-text-accent)] shadow-xs'
                  : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>
                {t.purchases.expressDeliveryOption} ({t.common.currency}
                {EXPRESS_DELIVERY_FEE})
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
            {t.purchases.addressLabel}
          </span>
          {!editingAddress && (
            <button
              type="button"
              onClick={() => {
                setAddressDraft(address);
                setEditingAddress(true);
              }}
              aria-label={t.purchases.editAddressAria}
              data-testid="edit-delivery-address-btn"
              className="w-10 h-10 -me-2 rounded-full inline-flex items-center justify-center text-[var(--color-text-accent)] hover:bg-[var(--color-brand-secondary-soft)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {editingAddress ? (
          <div className="space-y-2">
            <input
              id="checkout-address"
              type="text"
              required
              value={addressDraft}
              onChange={(e) => setAddressDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSaveAddress();
                } else if (e.key === 'Escape') {
                  setAddressDraft(address);
                  setEditingAddress(false);
                }
              }}
              aria-label={t.purchases.addressLabel}
              data-testid="checkout-address-input"
              className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-[var(--color-text-primary)] px-4 py-2.5 text-sm focus:outline-2 focus:outline-[var(--color-focus-ring)]"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAddressDraft(address);
                  setEditingAddress(false);
                }}
                className="min-h-[36px] px-3.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-xs font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] transition-colors cursor-pointer"
              >
                {t.purchases.cancelAddressBtn}
              </button>
              <button
                type="button"
                onClick={handleSaveAddress}
                data-testid="save-delivery-address-btn"
                className="min-h-[36px] px-4 rounded-full bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] text-xs font-semibold hover:bg-[var(--color-button-primary-hover)] transition-colors cursor-pointer"
              >
                {t.purchases.saveAddressBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 text-sm text-[var(--color-text-primary)]">
            <MapPin
              className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5"
              strokeWidth={1.5}
            />
            <p data-testid="delivery-address-display" className="leading-relaxed">
              {address}
            </p>
          </div>
        )}
      </div>

      {/* Section C: Payment Method */}
      <div className="py-4 border-b border-[var(--color-border)] space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-text-muted)]">
          {t.purchases.paymentMethodLabel}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangePaymentMethod('card')}
            data-testid="payment-method-card"
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer text-center leading-snug ${
              paymentMethod === 'card'
                ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-accent)]/55 text-[var(--color-text-accent)] shadow-xs'
                : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span>{t.purchases.payCard}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangePaymentMethod('cod')}
            data-testid="payment-method-cod"
            className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer text-center leading-snug ${
              paymentMethod === 'cod'
                ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-accent)]/55 text-[var(--color-text-accent)] shadow-xs'
                : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)]'
            }`}
          >
            <Banknote className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
            <span>{t.purchases.payCod}</span>
          </button>
        </div>
      </div>

      {/* Section D: Gift Wrapping & Personalized Note (Unchecked by default) */}
      <div className="py-4 border-b border-[var(--color-border)] space-y-2.5">
        <label className="flex items-center gap-2.5 min-h-[40px] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={giftWrapping}
            onChange={(e) => onToggleGiftWrapping(e.target.checked)}
            data-testid="gift-wrapping-checkbox"
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`w-5 h-5 rounded-md border inline-flex items-center justify-center transition-colors shrink-0 ${
              giftWrapping
                ? 'bg-[var(--color-button-primary)] border-[var(--color-button-primary)] text-[var(--color-button-primary-text)]'
                : 'bg-[var(--color-surface)] border-[var(--color-brand-accent)]/40 text-transparent'
            }`}
          >
            <Check className="w-3.5 h-3.5" strokeWidth={2} />
          </span>
          <span className="text-xs font-medium text-[var(--color-text-primary)] leading-snug">
            {t.purchases.giftWrappingLabel}
          </span>
        </label>

        {giftWrapping && (
          <div className="pt-1">
            <label htmlFor="purchases-gift-note" className="sr-only">
              {t.purchases.giftNoteLabel}
            </label>
            <textarea
              id="purchases-gift-note"
              rows={2}
              maxLength={220}
              value={giftNote}
              onChange={(e) => onChangeGiftNote(e.target.value)}
              placeholder={t.purchases.giftNotePlaceholder}
              data-testid="gift-note-textarea"
              className="w-full rounded-[18px] bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] px-3.5 py-2.5 text-xs leading-relaxed resize-none focus:outline-2 focus:outline-[var(--color-focus-ring)]"
            />
          </div>
        )}
      </div>

      {/* Section E & F: Confirm Purchase CTA + Pre-Checkout masa Suggestion */}
      <div className="pt-4 space-y-3">
        {deleteError && (
          <div
            role="status"
            className="rounded-[16px] bg-[var(--color-error-bg)] border border-[var(--color-error)]/25 px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-[var(--color-error-text)]"
          >
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={onDismissDeleteError}
              className="font-semibold underline hover:no-underline shrink-0"
            >
              {t.common.close}
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || cartEmpty}
          data-testid="checkout-place-order-btn"
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-3 text-sm font-semibold tracking-[0.02em] transition-colors shadow-[var(--shadow-sm)] disabled:opacity-55 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.6} />}
          <span>{submitting ? t.purchases.confirmingPurchase : t.purchases.placeOrder}</span>
        </button>

        <button
          type="button"
          onClick={onAskMasaBeforeCheckout}
          data-testid="ask-masa-before-checkout-btn"
          className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-[var(--color-text-accent)] hover:bg-[var(--color-brand-secondary-soft)] transition-colors cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
          <span>{t.purchases.masaCheckoutSuggestion}</span>
        </button>
      </div>

      {/* Fixed Bottom Centered Burgundy Delete Bin Target */}
      <div className="mt-4 pt-4 border-t border-[var(--color-border-subtle)] flex flex-col items-center justify-center gap-1.5">
        <motion.button
          ref={deleteBinRef}
          type="button"
          onClick={handleBinClick}
          animate={binControls}
          aria-label={t.purchases.deleteBinAria}
          title={t.purchases.deleteBinAria}
          data-testid="purchases-delete-bin"
          className={`w-12 h-12 rounded-full inline-flex items-center justify-center border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
            isFlightActive
              ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-accent)] text-[var(--color-text-accent)] ring-4 ring-[var(--color-brand-secondary)]/45 scale-105'
              : 'bg-[var(--color-surface)] border-[var(--color-brand-accent)]/35 text-[var(--color-text-accent)] hover:bg-[var(--color-brand-secondary-soft)] hover:border-[var(--color-brand-accent)]/60'
          }`}
        >
          <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.5} />
        </motion.button>
        {binIdleHintVisible && (
          <p className="text-[11px] text-[var(--color-text-muted)] text-center max-w-[240px]">
            {t.purchases.deleteBinIdleHint}
          </p>
        )}
      </div>
    </form>
  );
}

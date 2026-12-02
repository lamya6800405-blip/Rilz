'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  CreditCard,
  Heart,
  LogOut,
  Minus,
  Plus,
  Shield,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type {
  AddToCartFlyMeta,
  CartItem,
  Language,
  Order,
  Product,
  UserAccount,
  UserRole,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { computeCartSummary } from '@/lib/catalog-logic';
import { PRODUCT_IMAGES } from '@/lib/media';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
  currentRole: UserRole;
  blockedNotice?: string;
  onSelectAccount: (account: UserAccount) => void;
}

export function AuthModal({
  open,
  onClose,
  t,
  currentRole,
  blockedNotice,
  onSelectAccount,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [selectedRole, setSelectedRole] = useState<UserRole>(
    currentRole === 'guest' ? 'customer' : currentRole
  );
  const [fullName, setFullName] = useState('Zakaria Baker');
  const [email, setEmail] = useState('zakaria.baker012@gmail.com');

  if (!open) return null;

  const roles: Array<{ id: UserRole; title: string; desc: string }> = [
    { id: 'guest', ...t.auth.roles.guest },
    { id: 'customer', ...t.auth.roles.customer },
    { id: 'store_owner', ...t.auth.roles.store_owner },
    { id: 'admin', ...t.auth.roles.admin },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim() || 'RILZ Member';
    const cleanEmail = email.trim() || 'member@gmail.com';
    const initials = cleanName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    onSelectAccount({
      id: `user-${selectedRole}`,
      name: selectedRole === 'guest' ? 'Guest Host' : cleanName,
      email: selectedRole === 'guest' ? '' : cleanEmail,
      role: selectedRole,
      avatarInitials: selectedRole === 'guest' ? 'G' : initials || 'R',
      googleConnected: selectedRole !== 'guest',
      ownedStoreId: selectedRole === 'store_owner' ? 'store-lumiere' : undefined,
      city: 'Paris',
      phone: '+33 1 42 68 55 00',
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.auth.signInSignUpTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-xl rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] p-6 sm:p-8 space-y-5 my-8">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="absolute top-4 end-4 rounded-full bg-[var(--color-button-secondary)] text-[var(--color-button-secondary-text)] p-2.5 hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
            {t.auth.signInSignUpTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-1">
            {t.auth.signInSignUpSubtitle}
          </p>
        </div>

        {blockedNotice && (
          <div className="rounded-[20px] bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)] p-3 text-xs font-medium text-[var(--color-text-primary)]">
            {blockedNotice}
          </div>
        )}

        {/* Sign In / Sign Up Switch */}
        <div className="inline-flex rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`rounded-full px-5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'signin'
                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                : 'text-[var(--color-text-secondary)]'
            }`}
          >
            {t.auth.signInTab}
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`rounded-full px-5 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'signup'
                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                : 'text-[var(--color-text-secondary)]'
            }`}
          >
            {t.auth.signUpTab}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 4 Login Types */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--color-text-primary)]">
              {t.auth.selectLoginType}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {roles.map((r) => {
                const active = selectedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(r.id)}
                    className={`rounded-[22px] border p-3 text-start transition-all ${
                      active
                        ? 'bg-[var(--color-brand-secondary-soft)] border-[var(--color-brand-secondary)] shadow-[var(--shadow-sm)]'
                        : 'bg-[var(--color-background-secondary)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[var(--color-text-primary)]">
                      {r.title}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-snug">
                      {r.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedRole !== 'guest' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-fullname" className="block text-xs font-semibold mb-1 text-[var(--color-text-primary)]">
                  {t.auth.fullNameLabel}
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-[var(--color-text-primary)] px-4 py-2 text-sm focus:outline-2 focus:outline-[var(--color-focus-ring)]"
                />
              </div>
              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold mb-1 text-[var(--color-text-primary)]">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-[var(--color-text-primary)] px-4 py-2 text-sm focus:outline-2 focus:outline-[var(--color-focus-ring)]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] py-3 px-6 text-sm font-bold transition-colors shadow-[var(--shadow-sm)]"
          >
            {selectedRole === 'guest'
              ? t.auth.roles.guest.title
              : `${mode === 'signin' ? t.auth.signInTab : t.auth.signUpTab} · ${t.auth.googleButton}`}
          </button>
        </form>
      </div>
    </div>
  );
}

interface FavoritesViewProps {
  t: Translations;
  language: Language;
  products: Product[];
  favorites: string[];
  onRemoveFavorite: (productId: string) => void;
  onAddToCart: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onOpenDetail: (product: Product) => void;
  onBrowseWomens: () => void;
}

export function FavoritesView({
  t,
  language,
  products,
  favorites,
  onRemoveFavorite,
  onAddToCart,
  onOpenDetail,
  onBrowseWomens,
}: FavoritesViewProps) {
  const likedProducts = products.filter((p) => favorites.includes(p.id));
  const favImgRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  return (
    <section className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)] flex items-center gap-2.5">
          <Heart className="w-7 h-7 fill-[var(--color-heart)] text-[var(--color-heart)]" />
          {t.favorites.title} ({likedProducts.length})
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          {t.favorites.subtitle}
        </p>
      </div>

      {likedProducts.length === 0 ? (
        <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-10 text-center space-y-4">
          <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">{t.favorites.emptyTitle}</p>
          <p className="text-sm text-[var(--color-text-secondary)]">{t.favorites.emptyDesc}</p>
          <button
            type="button"
            onClick={onBrowseWomens}
            className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-2.5 text-sm font-semibold transition-colors shadow-[var(--shadow-sm)]"
          >
            {t.favorites.browseNow}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {likedProducts.map((product) => (
            <div
              key={product.id}
              className="rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 flex flex-col gap-3"
            >
              <button
                ref={(el) => {
                  favImgRefs.current[product.id] = el;
                }}
                type="button"
                onClick={() => onOpenDetail(product)}
                className="relative aspect-[4/3] w-full rounded-[20px] overflow-hidden"
              >
                {product.customImageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={product.customImageUrl}
                    alt={product.name[language]}
                    data-fly-product-id={product.id}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Image
                    src={PRODUCT_IMAGES[product.imageKey]}
                    alt={product.name[language]}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    data-fly-product-id={product.id}
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                )}
              </button>
              <div>
                <p className="text-xs text-[var(--color-text-muted)]">{product.storeName}</p>
                <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">{product.name[language]}</h2>
                <p className="text-sm font-bold tabular-nums mt-1 text-[var(--color-text-accent)]">
                  {t.common.currency}
                  {product.price}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const container = favImgRefs.current[product.id] ?? null;
                    const imgEl = container?.querySelector(
                      `img[data-fly-product-id="${product.id}"]`
                    ) as HTMLImageElement | null;
                    const fallbackSrc =
                      product.customImageUrl || PRODUCT_IMAGES[product.imageKey].src;
                    const liveSrc =
                      (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && (imgEl.currentSrc || imgEl.src)) ||
                      imgEl?.currentSrc ||
                      fallbackSrc;
                    onAddToCart(product, {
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
                  }}
                  className="flex-1 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] py-2 px-4 text-xs font-semibold transition-colors"
                >
                  {t.favorites.moveToBag}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveFavorite(product.id)}
                  aria-label={`${t.favorites.remove}: ${product.name[language]}`}
                  className="rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-secondary)] p-2 hover:bg-[var(--color-hover)] hover:text-[var(--color-heart)] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface PurchasesViewProps {
  t: Translations;
  language: Language;
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  onUpdateQty: (productId: string, color: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string, size: string) => void;
  onPlaceOrder: (address: string, paymentMethod: 'card' | 'cod') => void;
}

export function PurchasesView({
  t,
  language,
  products,
  cart,
  orders,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: PurchasesViewProps) {
  const [tab, setTab] = useState<'bag' | 'orders'>('bag');
  const [address, setAddress] = useState('24 Avenue Montaigne, Paris');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [placedSuccess, setPlacedSuccess] = useState(false);

  const summary = computeCartSummary(cart, products);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    onPlaceOrder(address.trim() || '24 Avenue Montaigne', paymentMethod);
    setPlacedSuccess(true);
    setTab('orders');
    setTimeout(() => setPlacedSuccess(false), 3500);
  };

  return (
    <section className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)] flex items-center gap-2.5">
          <ShoppingBag className="w-7 h-7 text-[var(--color-text-accent)]" />
          {t.purchases.title}
        </h1>

        <div className="inline-flex rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1">
          <button
            type="button"
            onClick={() => setTab('bag')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'bag'
                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                : 'text-[var(--color-text-secondary)]'
            }`}
          >
            {t.purchases.currentBagTab} ({summary.totalCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'orders'
                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                : 'text-[var(--color-text-secondary)]'
            }`}
          >
            {t.purchases.recentOrdersTab} ({orders.length})
          </button>
        </div>
      </div>

      {placedSuccess && (
        <div className="flex items-center gap-2 rounded-full bg-[var(--color-success)] text-[#FAF4EC] px-5 py-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{t.purchases.orderPlaced}</span>
        </div>
      )}

      {tab === 'bag' ? (
        cart.length === 0 ? (
          <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-10 text-center space-y-2">
            <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">{t.purchases.emptyBagTitle}</p>
            <p className="text-sm text-[var(--color-text-secondary)]">{t.purchases.emptyBagDesc}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                    className="flex items-center gap-4 rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4"
                  >
                    <div className="relative w-20 h-24 rounded-[18px] overflow-hidden shrink-0">
                      {product.customImageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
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
                          sizes="80px"
                          className="object-cover"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[var(--color-text-muted)]">{product.storeName}</p>
                      <h2 className="font-display text-lg font-semibold truncate text-[var(--color-text-primary)]">
                        {product.name[language]}
                      </h2>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {item.selectedColor} · {item.selectedSize}
                      </p>
                      <p className="text-sm font-bold tabular-nums mt-1 text-[var(--color-text-accent)]">
                        {t.common.currency}
                        {product.price * item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          onUpdateQty(item.productId, item.selectedColor, item.selectedSize, -1)
                        }
                        className="rounded-full bg-[var(--color-surface)] p-1.5 border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold tabular-nums text-[var(--color-text-primary)]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          onUpdateQty(item.productId, item.selectedColor, item.selectedSize, 1)
                        }
                        className="rounded-full bg-[var(--color-surface)] p-1.5 border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() =>
                          onRemoveItem(item.productId, item.selectedColor, item.selectedSize)
                        }
                        className="rounded-full bg-[var(--color-surface)] p-1.5 border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-heart)] ms-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleCheckout}
              className="lg:col-span-5 rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-6 space-y-4 h-fit"
            >
              <div className="space-y-2 text-sm text-[var(--color-text-primary)]">
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">{t.purchases.subtotal}</span>
                  <span className="font-semibold tabular-nums">
                    {t.common.currency}
                    {summary.subtotal}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">{t.purchases.shipping}</span>
                  <span className="font-semibold tabular-nums">
                    {summary.shipping === 0
                      ? t.purchases.free
                      : `${t.common.currency}${summary.shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 border-t border-[var(--color-border)]">
                  <span>{t.purchases.total}</span>
                  <span className="tabular-nums text-[var(--color-text-accent)]">
                    {t.common.currency}
                    {summary.total}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-semibold mb-1 text-[var(--color-text-primary)]">
                  {t.purchases.addressLabel}
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-[var(--color-text-primary)] px-4 py-2 text-sm focus:outline-2 focus:outline-[var(--color-focus-ring)]"
                />
              </div>

              <div>
                <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.purchases.paymentMethodLabel}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-3 text-xs font-semibold transition-colors ${
                      paymentMethod === 'card'
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)]'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {t.purchases.payCard}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`flex-1 rounded-full py-2 px-3 text-xs font-semibold transition-colors ${
                      paymentMethod === 'cod'
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)]'
                    }`}
                  >
                    {t.purchases.payCod}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] py-3 text-sm font-bold transition-colors shadow-[var(--shadow-sm)]"
              >
                {t.purchases.placeOrder}
              </button>
            </form>
          </div>
        )
      ) : orders.length === 0 ? (
        <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-10 text-center">
          <p className="text-sm text-[var(--color-text-secondary)]">{t.purchases.emptyOrders}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm tabular-nums text-[var(--color-text-primary)]">
                    {t.purchases.orderNumber} #{order.orderNumber}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)] tabular-nums">
                    {order.createdAt}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)] text-[var(--color-text-primary)] px-3 py-1 text-xs font-semibold">
                    {order.status === 'confirmed'
                      ? t.purchases.statusConfirmed
                      : order.status === 'preparing'
                      ? t.purchases.statusPreparing
                      : order.status === 'shipped'
                      ? t.purchases.statusShipped
                      : t.purchases.statusCompleted}
                  </span>
                  <span className="text-sm font-bold tabular-nums text-[var(--color-text-accent)]">
                    {t.common.currency}
                    {order.total}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-[var(--color-text-secondary)]">
                {order.items.map((item, idx) => (
                  <span key={`${order.id}-${idx}`}>
                    {item.name[language]} × {item.quantity} ({item.color}, {item.size})
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface AccountViewProps {
  t: Translations;
  user: UserAccount;
  favoritesCount: number;
  ordersCount: number;
  onOpenAuth: () => void;
  onUpdateUser: (next: UserAccount) => void;
  onSignOutToGuest: () => void;
}

export function AccountView({
  t,
  user,
  favoritesCount,
  ordersCount,
  onOpenAuth,
  onUpdateUser,
  onSignOutToGuest,
}: AccountViewProps) {
  const [city, setCity] = useState(user.city || 'Paris');
  const [phone, setPhone] = useState(user.phone || '+33 1 42 68 55 00');
  const [savedNotice, setSavedNotice] = useState(false);

  const isGuest = user.role === 'guest';

  const roleLabel =
    user.role === 'customer'
      ? t.auth.roles.customer.title
      : user.role === 'store_owner'
      ? t.auth.roles.store_owner.title
      : user.role === 'admin'
      ? t.auth.roles.admin.title
      : t.auth.roles.guest.title;

  return (
    <section className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] flex items-center justify-center font-display text-2xl font-bold shadow-[var(--shadow-sm)]">
            {isGuest ? <User className="w-7 h-7" /> : user.avatarInitials}
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-[var(--color-text-primary)]">
              {isGuest ? t.auth.guestStatusTitle : user.name}
            </h1>
            <p className="text-xs font-semibold text-[var(--color-text-secondary)] mt-0.5 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
              {roleLabel}
              {!isGuest && ` · ${t.auth.registeredMember}`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2.5 text-xs font-bold shadow-[var(--shadow-sm)] transition-colors"
          >
            {isGuest ? t.auth.continueWithGoogle : t.auth.switchAccount}
          </button>
          {!isGuest && (
            <button
              type="button"
              onClick={onSignOutToGuest}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] text-[var(--color-button-secondary-text)] px-4 py-2.5 text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.auth.signOut}
            </button>
          )}
        </div>
      </div>

      {isGuest ? (
        <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-6 space-y-4">
          <p className="text-sm text-[var(--color-text-primary)] leading-relaxed">
            {t.auth.guestStatusDesc}
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-2.5 text-sm font-semibold transition-colors"
          >
            {t.auth.continueWithGoogle}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">{t.account.profileDetails}</h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {t.account.emailLabel}: <strong className="text-[var(--color-text-primary)]">{user.email}</strong>
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {t.account.roleLabel}: <strong className="text-[var(--color-text-primary)]">{roleLabel}</strong>
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-[20px] bg-[var(--color-surface)] p-3 border border-[var(--color-border-subtle)]">
                <p className="text-xs text-[var(--color-text-muted)]">{t.account.savedCount}</p>
                <p className="text-xl font-bold tabular-nums text-[var(--color-text-primary)]">{favoritesCount}</p>
              </div>
              <div className="rounded-[20px] bg-[var(--color-surface)] p-3 border border-[var(--color-border-subtle)]">
                <p className="text-xs text-[var(--color-text-muted)]">{t.account.ordersCount}</p>
                <p className="text-xl font-bold tabular-nums text-[var(--color-text-primary)]">{ordersCount}</p>
              </div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateUser({ ...user, city, phone });
              setSavedNotice(true);
              setTimeout(() => setSavedNotice(false), 2000);
            }}
            className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 space-y-3"
          >
            <div>
              <label htmlFor="acc-city" className="block text-xs font-semibold mb-1 text-[var(--color-text-primary)]">
                {t.account.cityLabel}
              </label>
              <input
                id="acc-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-[var(--color-text-primary)] px-4 py-2 text-sm focus:outline-2 focus:outline-[var(--color-focus-ring)]"
              />
            </div>
            <div>
              <label htmlFor="acc-phone" className="block text-xs font-semibold mb-1 text-[var(--color-text-primary)]">
                {t.account.phoneLabel}
              </label>
              <input
                id="acc-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] text-[var(--color-text-primary)] px-4 py-2 text-sm focus:outline-2 focus:outline-[var(--color-focus-ring)]"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <button
                type="submit"
                className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-5 py-2 text-xs font-semibold transition-colors"
              >
                {t.account.saveProfile}
              </button>
              {savedNotice && (
                <span className="text-xs font-semibold text-[var(--color-success-text)]">
                  {t.account.savedToast}
                </span>
              )}
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

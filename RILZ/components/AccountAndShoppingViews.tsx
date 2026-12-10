'use client';

import React, { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AtelierProximityText } from './AtelierProximityText';
import {
  CheckCircle2,
  ChevronDown,
  Gift,
  Heart,
  LogOut,
  MapPin,
  Package,
  Shield,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type {
  AddToCartFlyMeta,
  CartItem,
  DeliveryMethod,
  Language,
  Order,
  Product,
  Store,
  UserAccount,
  UserRole,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { computeCheckoutInvoice, getTextDirection } from '@/lib/catalog-logic';
import { PRODUCT_IMAGES, STORE_EDITORIAL_IMAGES } from '@/lib/media';
import {
  captureProductCardOrigin,
  type CapturedProductCardHandle,
} from '@/lib/capture-card-origin';
import {
  getOrderPaymentStatusLabel,
  getOrderStatusLabel,
  getOrderStatusStepIndex,
  resolveOrderInvoiceBreakdown,
  resolveOrderPaymentStatus,
} from '@/lib/order-confirmation';
import {
  canCustomerCompleteOrder,
  formatEstimatedDeliveryTime,
} from '@/lib/order-tracking';
import {
  canTriggerDeleteFlight,
  getBagItemVariantKey,
  resolveFallbackBinTarget,
} from '@/lib/fly-to-bin';
import {
  bagSupportsSilkGarmentBag,
  resolveBagTabSlideDirection,
} from '@/lib/purchases-experience';
import { FlyToBinOverlay, type FlyToBinFlight } from './FlyToBinOverlay';
import { PurchasesBagCard } from './PurchasesBagCard';
import { PurchasesOrderSummary } from './PurchasesOrderSummary';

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
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        closeLabel={t.common.close}
        aria-label={t.auth.signInSignUpTitle}
        className="w-full max-w-xl sm:max-w-xl rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader className="pe-10 text-start">
          <DialogTitle className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
            <AtelierProximityText>{t.auth.signInSignUpTitle}</AtelierProximityText>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
            {t.auth.signInSignUpSubtitle}
          </DialogDescription>
        </DialogHeader>

        {blockedNotice && (
          <div className="rounded-[20px] bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-secondary)] p-3 text-xs font-medium text-[var(--color-text-primary)]">
            {blockedNotice}
          </div>
        )}

        {/* Sign In / Sign Up Switch via shadcn Tabs */}
        <Tabs
          value={mode}
          onValueChange={(nextMode) => setMode(nextMode as 'signin' | 'signup')}
        >
          <TabsList className="bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1">
            <TabsTrigger value="signin" className="px-5 py-1.5 text-xs font-semibold">
              {t.auth.signInTab}
            </TabsTrigger>
            <TabsTrigger value="signup" className="px-5 py-1.5 text-xs font-semibold">
              {t.auth.signUpTab}
            </TabsTrigger>
          </TabsList>
        </Tabs>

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
                  <motion.button
                    key={r.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedRole(r.id)}
                    className={`rounded-[22px] border p-3 text-start transition-all cursor-pointer ${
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
                  </motion.button>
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
                <Input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-10 text-sm"
                />
              </div>
              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold mb-1 text-[var(--color-text-primary)]">
                  {t.auth.emailLabel}
                </label>
                <Input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 text-sm"
                />
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="default"
            className="w-full h-11 px-6 text-sm font-bold shadow-[var(--shadow-sm)]"
          >
            {selectedRole === 'guest'
              ? t.auth.roles.guest.title
              : `${mode === 'signin' ? t.auth.signInTab : t.auth.signUpTab} · ${t.auth.googleButton}`}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface FavoritesViewProps {
  t: Translations;
  language: Language;
  products: Product[];
  favorites: string[];
  onRemoveFavorite: (productId: string) => void;
  onAddToCart: (product: Product, flyMeta?: AddToCartFlyMeta) => void;
  onOpenDetail: (product: Product, origin?: CapturedProductCardHandle | null) => void;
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
  const favCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const favImgRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  return (
    <section className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)] flex items-center gap-2.5">
          <Heart className="w-7 h-7 fill-[var(--color-heart)] text-[var(--color-heart)] shrink-0" />
          <AtelierProximityText>
            {t.favorites.title} ({likedProducts.length})
          </AtelierProximityText>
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
              ref={(el) => {
                favCardRefs.current[product.id] = el;
              }}
              data-product-card={product.id}
              data-product-card-scope="favorites"
              className="rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 flex flex-col gap-3"
            >
              <button
                ref={(el) => {
                  favImgRefs.current[product.id] = el;
                }}
                data-product-card-image={product.id}
                type="button"
                onClick={(e) => {
                  const captured = captureProductCardOrigin({
                    productId: product.id,
                    scope: 'favorites',
                    cardEl: favCardRefs.current[product.id] ?? null,
                    imageBoxEl: favImgRefs.current[product.id] ?? null,
                    triggerEl: e.currentTarget,
                    fallbackImageSrc:
                      product.customImageUrl || PRODUCT_IMAGES[product.imageKey].src,
                  });
                  onOpenDetail(product, captured);
                }}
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
  stores: Store[];
  cart: CartItem[];
  favorites: string[];
  orders: Order[];
  user?: UserAccount;
  reducedMotion?: boolean;
  trackedOrderId?: string | null;
  onSelectTrackedOrder?: (orderId: string | null) => void;
  onUpdateQty: (productId: string, color: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string, size: string) => boolean | void;
  onSaveToFavorites?: (item: CartItem) => boolean;
  onPlaceOrder: (
    address: string,
    paymentMethod: 'card' | 'cod',
    options?: {
      giftWrapping?: boolean;
      giftNote?: string;
      deliveryMethod?: DeliveryMethod;
    }
  ) => Order | null;
  onCompleteOrder?: (orderId: string) => void;
  onAskMasaBeforeCheckout?: () => void;
  onBrowseCollections?: () => void;
  onOpenProductDetail?: (product: Product, color: string, size: string) => void;
  onOpenSmartTracking?: (orderId: string) => void;
}

export function PurchasesView({
  t,
  language,
  products,
  stores,
  cart,
  favorites,
  orders,
  user,
  reducedMotion,
  trackedOrderId = null,
  onSelectTrackedOrder,
  onUpdateQty,
  onRemoveItem,
  onSaveToFavorites,
  onPlaceOrder,
  onCompleteOrder,
  onAskMasaBeforeCheckout,
  onBrowseCollections,
  onOpenProductDetail,
  onOpenSmartTracking,
}: PurchasesViewProps) {
  const prefersReducedMotion = Boolean(useReducedMotion()) || Boolean(reducedMotion);
  const isRtl = getTextDirection(language) === 'rtl';

  const [tab, setTab] = useState<'bag' | 'orders'>(trackedOrderId ? 'orders' : 'bag');
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [localTrackedOrderId, setLocalTrackedOrderId] = useState<string | null>(trackedOrderId);
  const [address, setAddress] = useState(
    user?.city && user.city.trim()
      ? user.city === 'Paris'
        ? '24 Avenue Montaigne, Paris'
        : user.city
      : '24 Avenue Montaigne, Paris'
  );
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [giftWrapping, setGiftWrapping] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmCompleteOrderId, setConfirmCompleteOrderId] = useState<string | null>(null);

  // Fly Into the Bin overlay & deletion lock state
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const deleteBinRef = useRef<HTMLButtonElement | null>(null);
  const deletingKeysRef = useRef<Set<string>>(new Set());
  const [deletingKeys, setDeletingKeys] = useState<string[]>([]);
  const [binFlights, setBinFlights] = useState<FlyToBinFlight[]>([]);
  const [binReceiveTick, setBinReceiveTick] = useState(0);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const activeTrackedId = onSelectTrackedOrder ? trackedOrderId : localTrackedOrderId;
  const setActiveTrackedId = (nextId: string | null) => {
    if (onSelectTrackedOrder) {
      onSelectTrackedOrder(nextId);
    } else {
      setLocalTrackedOrderId(nextId);
    }
  };

  const activeTab: 'bag' | 'orders' = activeTrackedId ? 'orders' : tab;
  const invoice = computeCheckoutInvoice({
    cart,
    products,
    address,
    deliveryMethod,
  });
  const showSilkCareNote = bagSupportsSilkGarmentBag(cart, products, stores);

  const switchTab = (nextTab: 'bag' | 'orders') => {
    if (nextTab === 'bag') {
      setActiveTrackedId(null);
    }
    setSlideDirection(resolveBagTabSlideDirection(activeTab, nextTab, isRtl));
    setTab(nextTab);
  };

  const getLiveBinRect = useCallback(() => {
    const el = deleteBinRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    if (r.bottom < 0 || r.top > window.innerHeight) return null;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }, []);

  const handleTriggerFlyRemove = useCallback(
    (payload: {
      item: CartItem;
      product: Product;
      sourceEl: HTMLDivElement | null;
      sourceImgEl: HTMLImageElement | null;
      imageSrc: string;
      fallbackSrc: string;
    }) => {
      const variantKey = getBagItemVariantKey(
        payload.item.productId,
        payload.item.selectedColor,
        payload.item.selectedSize
      );
      if (!canTriggerDeleteFlight(deletingKeysRef.current, variantKey)) {
        return;
      }

      setDeleteError(null);
      deletingKeysRef.current.add(variantKey);
      setDeletingKeys((prev) => (prev.includes(variantKey) ? prev : [...prev, variantKey]));

      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
      const sourceRectRaw = payload.sourceEl?.getBoundingClientRect();
      const sourceRect =
        sourceRectRaw && sourceRectRaw.width > 0 && sourceRectRaw.height > 0
          ? {
              left: sourceRectRaw.left,
              top: sourceRectRaw.top,
              width: sourceRectRaw.width,
              height: sourceRectRaw.height,
            }
          : {
              left: vw * 0.2,
              top: vh * 0.35,
              width: 96,
              height: 128,
            };

      const targetRect =
        getLiveBinRect() ?? resolveFallbackBinTarget(vw, vh, isRtl);

      const flightId = `bin-fly-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setBinFlights((prev) => [
        ...prev,
        {
          id: flightId,
          variantKey,
          productId: payload.item.productId,
          selectedColor: payload.item.selectedColor,
          selectedSize: payload.item.selectedSize,
          imageSrc: payload.imageSrc,
          fallbackSrc: payload.fallbackSrc,
          alt: payload.product.name[language],
          sourceRect,
          targetRect,
          viewportWidth: vw,
          viewportHeight: vh,
          isRtl,
        },
      ]);
    },
    [getLiveBinRect, isRtl, language]
  );

  const handleBinArrive = useCallback(() => {
    setBinReceiveTick((tick) => tick + 1);
  }, []);

  const handleBinFlightComplete = useCallback(
    (flight: FlyToBinFlight) => {
      try {
        const result = onRemoveItem(
          flight.productId,
          flight.selectedColor,
          flight.selectedSize
        );
        if (result === false) {
          setDeleteError(t.purchases.deleteFailedNotice);
        }
      } catch {
        setDeleteError(t.purchases.deleteFailedNotice);
      } finally {
        deletingKeysRef.current.delete(flight.variantKey);
        setDeletingKeys((prev) => prev.filter((k) => k !== flight.variantKey));
        setBinFlights((prev) => prev.filter((f) => f.id !== flight.id));
      }
    },
    [onRemoveItem, t.purchases.deleteFailedNotice]
  );

  const handleSaveFavorite = useCallback(
    (item: CartItem) => {
      if (onSaveToFavorites) {
        onSaveToFavorites(item);
      }
    },
    [onSaveToFavorites]
  );

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
    const created = onPlaceOrder(
      address.trim() || '24 Avenue Montaigne, Paris',
      paymentMethod,
      {
        giftWrapping,
        giftNote: giftWrapping ? giftNote : '',
        deliveryMethod,
      }
    );
    if (created) {
      setGiftWrapping(false);
      setGiftNote('');
      setSlideDirection(resolveBagTabSlideDirection('bag', 'orders', isRtl));
      setTab('orders');
      setActiveTrackedId(created.id);
    }
    window.setTimeout(() => setSubmitting(false), 350);
  };

  const timelineStages: Array<Order['status']> = [
    'confirmed',
    'preparing',
    'shipped',
    'completed',
  ];

  return (
    <section
      data-testid="purchases-view"
      className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-5 sm:p-8 shadow-[var(--shadow-sm)] space-y-6 overflow-hidden"
    >
      {/* Luxury Header + Unified Capsule Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--color-border-subtle)]">
        <div className="flex items-center gap-3.5">
          <div
            aria-hidden="true"
            className="relative w-12 h-12 rounded-2xl bg-[var(--color-background-secondary)] border border-[var(--color-brand-accent)]/25 flex items-center justify-center text-[var(--color-text-accent)] shadow-xs shrink-0"
          >
            <ShoppingBag className="w-[22px] h-[22px]" strokeWidth={1.5} />
            <Sparkles
              className="w-3 h-3 absolute -top-1 -end-1 text-[var(--color-text-accent)] bg-[var(--color-surface)] rounded-full p-[1px]"
              strokeWidth={1.5}
            />
          </div>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-text-primary)] leading-tight">
              <AtelierProximityText>{t.purchases.title}</AtelierProximityText>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
              {t.purchases.editorialSubtitle}
            </p>
          </div>
        </div>

        {/* Unified Capsule Tab Container with Spring-Sliding Active Pill */}
        <div
          role="tablist"
          aria-label={t.purchases.title}
          className="relative inline-flex items-center self-start md:self-auto rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-1 shadow-xs max-w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bag'}
            onClick={() => switchTab('bag')}
            data-testid="purchases-tab-bag"
            className={`relative z-10 min-h-[40px] rounded-full px-4 sm:px-5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'bag'
                ? 'text-[var(--color-text-accent)]'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {activeTab === 'bag' && (
              <motion.span
                layoutId="purchases-active-tab-pill"
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 400, damping: 32 }
                }
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-accent)]/40 shadow-[var(--shadow-sm)]"
              />
            )}
            <span className="relative z-10 tabular-nums">
              {t.purchases.currentBagTab} ({invoice.totalCount})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            onClick={() => switchTab('orders')}
            data-testid="purchases-tab-orders"
            className={`relative z-10 min-h-[40px] rounded-full px-4 sm:px-5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'orders'
                ? 'text-[var(--color-text-accent)]'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {activeTab === 'orders' && (
              <motion.span
                layoutId="purchases-active-tab-pill"
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 400, damping: 32 }
                }
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-brand-accent)]/40 shadow-[var(--shadow-sm)]"
              />
            )}
            <span className="relative z-10 tabular-nums">
              {t.purchases.recentOrdersTab} ({orders.length})
            </span>
          </button>
        </div>
      </div>

      {/* Smooth Horizontal Tab Content Transition */}
      <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
        {activeTab === 'bag' ? (
          <motion.div
            key="purchases-tab-panel-bag"
            role="tabpanel"
            custom={slideDirection}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: slideDirection * 18 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -slideDirection * 18 }
            }
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {cart.length === 0 ? (
              <div
                data-testid="purchases-empty-bag"
                className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-10 sm:p-12 text-center space-y-4"
              >
                <div className="mx-auto w-14 h-14 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-accent)]">
                  <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <div className="space-y-1.5">
                  <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
                    {t.purchases.emptyBagTitle}
                  </p>
                  <p className="text-sm text-[var(--color-text-secondary)] max-w-md mx-auto">
                    {t.purchases.emptyBagDesc}
                  </p>
                </div>
                {onBrowseCollections && (
                  <button
                    type="button"
                    onClick={onBrowseCollections}
                    className="inline-flex items-center justify-center min-h-[44px] rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-6 py-2.5 text-xs font-semibold transition-colors shadow-[var(--shadow-sm)] cursor-pointer"
                  >
                    {t.purchases.browseCollectionsBtn}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Editorial Bag Product Cards & Conditional Atelier Care Note */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="space-y-3.5">
                    {cart.map((item) => {
                      const product = products.find((p) => p.id === item.productId);
                      if (!product) return null;
                      const variantKey = getBagItemVariantKey(
                        item.productId,
                        item.selectedColor,
                        item.selectedSize
                      );
                      return (
                        <PurchasesBagCard
                          key={`${item.productId}-${item.selectedColor}-${item.selectedSize}`}
                          item={item}
                          product={product}
                          cart={cart}
                          stores={stores}
                          language={language}
                          t={t}
                          isDeleting={deletingKeys.includes(variantKey)}
                          isAlreadyFavorite={favorites.includes(item.productId)}
                          onUpdateQty={onUpdateQty}
                          onTriggerFlyRemove={handleTriggerFlyRemove}
                          onSaveToFavorites={handleSaveFavorite}
                          onOpenProductDetail={onOpenProductDetail}
                        />
                      );
                    })}
                  </div>

                  {/* Atelier Care Note (Shown only when all items' stores genuinely support silk-fabric garment bags) */}
                  {showSilkCareNote && (
                    <div
                      data-testid="atelier-care-note"
                      className="rounded-[22px] bg-[var(--color-surface-elevated)] border border-[var(--color-border-subtle)] px-4 py-3.5 flex items-start gap-2.5 text-xs text-[var(--color-text-secondary)]"
                    >
                      <Sparkles
                        className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5"
                        strokeWidth={1.5}
                      />
                      <p className="italic leading-relaxed">
                        {t.purchases.atelierCareNote}
                      </p>
                    </div>
                  )}
                </div>

                {/* Right Column: Editorial Order Summary & Bottom Burgundy Delete Bin */}
                <PurchasesOrderSummary
                  t={t}
                  invoice={invoice}
                  deliveryMethod={deliveryMethod}
                  onChangeDeliveryMethod={setDeliveryMethod}
                  address={address}
                  onChangeAddress={setAddress}
                  paymentMethod={paymentMethod}
                  onChangePaymentMethod={setPaymentMethod}
                  giftWrapping={giftWrapping}
                  onToggleGiftWrapping={setGiftWrapping}
                  giftNote={giftNote}
                  onChangeGiftNote={setGiftNote}
                  submitting={submitting}
                  cartEmpty={cart.length === 0}
                  deleteError={deleteError}
                  onDismissDeleteError={() => setDeleteError(null)}
                  onSubmitOrder={handleCheckout}
                  onAskMasaBeforeCheckout={() => onAskMasaBeforeCheckout?.()}
                  deleteBinRef={deleteBinRef}
                  isFlightActive={binFlights.length > 0}
                  binReceiveTick={binReceiveTick}
                  reducedMotion={prefersReducedMotion}
                />
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="purchases-tab-panel-orders"
            role="tabpanel"
            custom={slideDirection}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: slideDirection * 18 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -slideDirection * 18 }
            }
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {orders.length === 0 ? (
              <div className="rounded-[28px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-10 text-center">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  {t.purchases.emptyOrders}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const isTracked = activeTrackedId === order.id;
                  const currentStepIdx = getOrderStatusStepIndex(order.status);
                  const paymentStatus = resolveOrderPaymentStatus(order);
                  const paymentLabel = getOrderPaymentStatusLabel(paymentStatus, language);
                  const statusLabel = getOrderStatusLabel(order.status, language);
                  const orderInvoice = resolveOrderInvoiceBreakdown(order);
                  const estDelivery = formatEstimatedDeliveryTime(order, language);
                  const canComplete = Boolean(onCompleteOrder && canCustomerCompleteOrder(order));
                  const showHistoryConfirm = canComplete && confirmCompleteOrderId === order.id;

                  return (
                    <div
                      key={order.id}
                      data-testid={`order-history-card-${order.id}`}
                      className={`rounded-[26px] bg-[var(--color-background-secondary)] border p-5 space-y-3 transition-colors ${
                        isTracked
                          ? 'border-[var(--color-text-accent)] shadow-[var(--shadow-sm)]'
                          : 'border-[var(--color-border)]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="font-semibold text-sm tabular-nums text-[var(--color-text-primary)]">
                            {t.purchases.orderNumber} #{order.orderNumber}
                          </span>
                          <span className="text-xs text-[var(--color-text-muted)] tabular-nums">
                            {order.createdAt}
                          </span>
                          {order.giftWrapping && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-text-accent)]">
                              <Gift className="w-3 h-3" strokeWidth={1.5} />
                              {t.purchases.giftWrappingIncludedTag}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-xs font-semibold text-[var(--color-text-accent)]">
                            {statusLabel}
                          </span>
                          <span className="text-xs text-[var(--color-text-muted)]">·</span>
                          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                            {paymentLabel}
                          </span>
                          <span className="text-sm font-bold tabular-nums text-[var(--color-text-accent)]">
                            {t.common.currency}
                            {order.total}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-3 text-xs text-[var(--color-text-secondary)]">
                          {order.items.map((item, idx) => (
                            <span key={`${order.id}-${idx}`}>
                              {item.name[language]} × {item.quantity} ({item.color}, {item.size})
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {canComplete && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmCompleteOrderId(
                                  showHistoryConfirm ? null : order.id
                                )
                              }
                              data-testid={`history-complete-order-btn-${order.id}`}
                              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.65} />
                              <span>{t.purchases.tracking.completeOrderBtn}</span>
                            </button>
                          )}

                          {onOpenSmartTracking && (
                            <button
                              type="button"
                              onClick={() => onOpenSmartTracking(order.id)}
                              data-testid={`open-smart-tracking-${order.id}`}
                              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-hover)] border border-[var(--color-tracking-button-border)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5 text-[#70263D] dark:text-[#E8B9C8]" strokeWidth={1.6} />
                              <span>{t.purchases.tracking.openInteractiveMapBtn}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setActiveTrackedId(isTracked ? null : order.id)}
                            aria-expanded={isTracked}
                            data-testid={`track-order-toggle-${order.id}`}
                            className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full bg-[var(--color-surface)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors cursor-pointer"
                          >
                            <Package className="w-3.5 h-3.5 text-[var(--color-text-accent)]" strokeWidth={1.5} />
                            <span>
                              {isTracked
                                ? t.purchases.tracking.hideDetailsBtn
                                : t.purchases.tracking.viewDetailsBtn}
                            </span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform ${isTracked ? 'rotate-180' : ''}`}
                              strokeWidth={1.5}
                            />
                          </button>
                        </div>
                      </div>

                      {showHistoryConfirm && onCompleteOrder && (
                        <div
                          data-testid={`history-complete-confirm-box-${order.id}`}
                          className="rounded-[18px] bg-[var(--color-surface)] border border-[var(--color-border)] p-3.5 space-y-2 text-xs"
                        >
                          <p className="font-semibold text-[var(--color-text-primary)]">
                            {t.purchases.tracking.completeOrderConfirmTitle}
                          </p>
                          <p className="text-[var(--color-text-secondary)]">
                            {t.purchases.tracking.completeOrderConfirmDesc}
                          </p>
                          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setConfirmCompleteOrderId(null)}
                              data-testid={`history-complete-cancel-btn-${order.id}`}
                              className="rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] transition-colors cursor-pointer"
                            >
                              {t.purchases.tracking.completeOrderCancelAction}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmCompleteOrderId(null);
                                onCompleteOrder(order.id);
                              }}
                              data-testid={`history-complete-confirm-btn-${order.id}`}
                              className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {t.purchases.tracking.completeOrderConfirmAction}
                            </button>
                          </div>
                        </div>
                      )}

                      {isTracked && (
                        <div
                          data-testid={`order-tracking-panel-${order.id}`}
                          className="mt-2 pt-4 border-t border-[var(--color-border)] space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-display text-lg font-semibold text-[var(--color-text-primary)]">
                              {t.purchases.tracking.title}
                            </p>
                            <span className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                              #{order.orderNumber}
                            </span>
                          </div>

                          {/* Honest 4-Step Order Progression Timeline */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {timelineStages.map((stage, idx) => {
                              const isReached = idx <= currentStepIdx;
                              const isCurrent = idx === currentStepIdx;
                              return (
                                <div
                                  key={stage}
                                  data-stage={stage}
                                  data-reached={isReached ? 'true' : 'false'}
                                  className={`rounded-[16px] px-3 py-2.5 border text-xs transition-colors ${
                                    isCurrent
                                      ? 'bg-[var(--color-surface)] border-[var(--color-text-accent)] text-[var(--color-text-primary)] font-semibold'
                                      : isReached
                                      ? 'bg-[var(--color-surface)]/80 border-[var(--color-border)] text-[var(--color-text-primary)]'
                                      : 'bg-transparent border-[var(--color-border-subtle)] text-[var(--color-text-muted)] opacity-70'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`w-2 h-2 rounded-full shrink-0 ${
                                        isReached
                                          ? 'bg-[var(--color-text-accent)]'
                                          : 'bg-[var(--color-border)]'
                                      }`}
                                    />
                                    <span className="truncate">{getOrderStatusLabel(stage, language)}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Real Shipping, Payment & Estimated Delivery Metadata */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[18px] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] p-3.5 text-xs">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-3.5 h-3.5 text-[var(--color-text-accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
                              <div>
                                <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                                  {t.purchases.addressLabel}
                                </p>
                                <p className="font-medium text-[var(--color-text-primary)] mt-0.5">
                                  {order.shippingAddress}
                                </p>
                              </div>
                            </div>

                            <div>
                              <p className="text-[10px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                                {t.purchases.confirmation.paymentStatusLabel}
                              </p>
                              <p className="font-medium text-[var(--color-text-primary)] mt-0.5">
                                {paymentLabel} ·{' '}
                                {order.paymentMethod === 'card' ? t.purchases.payCard : t.purchases.payCod}
                              </p>
                            </div>

                            <div className="space-y-1">
                              {order.trackingNumber && (
                                <p className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                                  {t.purchases.tracking.trackingNumberLabel}: {order.trackingNumber}
                                </p>
                              )}
                              <p className="text-[var(--color-text-secondary)]">
                                <span className="font-semibold text-[var(--color-text-primary)]">
                                  {t.purchases.tracking.estimatedDeliveryLabel}:{' '}
                                </span>
                                {estDelivery.available && estDelivery.formatted
                                  ? estDelivery.formatted
                                  : estDelivery.fallbackMessage}
                              </p>
                            </div>
                          </div>

                          {/* Transparent Order Invoice Breakdown */}
                          <div
                            data-testid={`order-history-invoice-${order.id}`}
                            className="rounded-[18px] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] p-3.5 text-xs space-y-1.5"
                          >
                            <p className="text-[10px] uppercase tracking-[0.12em] font-semibold text-[var(--color-text-muted)] pb-1 border-b border-[var(--color-border-subtle)]">
                              {t.purchases.tracking.invoiceSummaryTitle}
                            </p>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--color-text-secondary)]">
                                {t.purchases.subtotal}
                              </span>
                              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                                {t.common.currency}
                                {orderInvoice.subtotal}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--color-text-secondary)]">
                                {t.purchases.discounts}
                              </span>
                              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                                {orderInvoice.discount > 0
                                  ? `-${t.common.currency}${orderInvoice.discount}`
                                  : `${t.common.currency}0`}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--color-text-secondary)]">
                                {t.purchases.deliveryFee} (
                                {orderInvoice.deliveryMethod === 'express'
                                  ? t.purchases.expressDeliveryOption
                                  : t.purchases.standardDeliveryOption}
                                )
                              </span>
                              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                                {!orderInvoice.deliveryFeeDetermined
                                  ? t.purchases.deliveryFeePendingAddress
                                  : orderInvoice.deliveryFee === 0
                                  ? t.purchases.free
                                  : `${t.common.currency}${orderInvoice.deliveryFee}`}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--color-text-secondary)]">
                                {t.purchases.taxesAndFees}
                              </span>
                              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                                {t.common.currency}
                                {orderInvoice.taxAmount}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--color-border-subtle)]">
                              <span className="font-bold text-[var(--color-text-primary)]">
                                {t.purchases.total}
                              </span>
                              <span className="font-bold tabular-nums text-[var(--color-text-accent)]">
                                {t.common.currency}
                                {orderInvoice.finalTotal}
                              </span>
                            </div>
                          </div>

                          {/* Persisted Gift Wrapping & Personalized Note */}
                          {order.giftWrapping && (
                            <div
                              data-testid={`order-gift-details-${order.id}`}
                              className="rounded-[18px] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] px-3.5 py-2.5 flex items-start gap-2.5 text-xs"
                            >
                              <Gift className="w-4 h-4 text-[var(--color-text-accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
                              <div className="space-y-0.5">
                                <p className="font-semibold text-[var(--color-text-primary)]">
                                  {t.purchases.giftWrappingLabel}
                                </p>
                                {order.giftNote && (
                                  <p className="italic text-[var(--color-text-secondary)]">
                                    “{order.giftNote}”
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Itemized Order Pieces */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {order.items.map((item, idx) => (
                              <div
                                key={`${order.id}-detail-${idx}`}
                                className="flex items-center gap-3 rounded-[16px] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] p-2.5"
                              >
                                <div className="relative w-12 h-14 rounded-[12px] overflow-hidden shrink-0 bg-[var(--color-background-secondary)]">
                                  {item.customImageUrl ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={item.customImageUrl}
                                      alt={item.name[language]}
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <Image
                                      src={
                                        STORE_EDITORIAL_IMAGES[item.imageKey] ??
                                        PRODUCT_IMAGES.dress_silk_evening
                                      }
                                      alt={item.name[language]}
                                      fill
                                      sizes="48px"
                                      className="object-cover"
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1 text-xs">
                                  <p className="text-[10px] uppercase tracking-[0.08em] text-[var(--color-text-muted)] truncate">
                                    {item.storeName}
                                  </p>
                                  <p className="font-semibold text-[var(--color-text-primary)] truncate">
                                    {item.name[language]}
                                  </p>
                                  <p className="text-[var(--color-text-secondary)] mt-0.5 tabular-nums">
                                    {item.color} · {item.size} · ×{item.quantity} · {t.common.currency}
                                    {item.price * item.quantity}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top-Level Portal Overlay for Fly Into the Bin Animations */}
      <FlyToBinOverlay
        mounted={mounted}
        flights={binFlights}
        reducedMotion={prefersReducedMotion}
        getLiveTargetRect={getLiveBinRect}
        onArrive={handleBinArrive}
        onComplete={handleBinFlightComplete}
      />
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
              <AtelierProximityText>
                {isGuest ? t.auth.guestStatusTitle : user.name}
              </AtelierProximityText>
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

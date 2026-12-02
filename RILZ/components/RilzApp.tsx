'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { HERO_MASCOT_COOLDOWN_MS } from '@/lib/hero-editorial';
import type {
  AboutVideos,
  AccessoriesFilterState,
  AddToCartFlyMeta,
  AssistantConfig,
  CartItem,
  Language,
  MainView,
  Order,
  Product,
  Store,
  StoreOriginRect,
  ThemeMode,
  UserAccount,
  WomensFilterState,
  WomensSubTab,
} from '@/lib/types';
import { TRANSLATIONS } from '@/lib/i18n';
import { SEED_ORDERS, SEED_PRODUCTS, SEED_STORES } from '@/lib/seed-data';
import { PRODUCT_IMAGES } from '@/lib/media';
import { resolveFlyImageCandidate, type RectBox } from '@/lib/fly-to-cart';
import {
  canPerformProtectedAction,
  computeCartSummary,
  getDefaultViewForRole,
  getTextDirection,
} from '@/lib/catalog-logic';
import {
  DEFAULT_ASSISTANT_CONFIG,
  normalizeAssistantConfig,
} from '@/lib/assistant-engine';
import { TopNavBar } from './TopNavBar';
import { BottomNavBar } from './BottomNavBar';
import { HeroSection } from './HeroSection';
import { AtelierRailShowcase } from './AtelierRailShowcase';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import { WomensSection } from './WomensSection';
import { AccessoriesSection } from './AccessoriesSection';
import { CreateStoreSection, StorefrontModal, StoresSection } from './StoresAndBuilder';
import { AboutSection } from './AboutSection';
import { SettingsModal } from './SettingsModal';
import {
  AccountView,
  AuthModal,
  FavoritesView,
  PurchasesView,
} from './AccountAndShoppingViews';
import { AdminControlPanel, StoreOwnerDashboard } from './OwnerAndAdminDashboards';
import { PersistentAssistantController } from './PersistentAssistantController';
import { FlyToCartOverlay, type FlyToCartFlight } from './FlyToCartOverlay';

const STORAGE_KEY = 'rilz_platform_state_v1';

const DEFAULT_USER: UserAccount = {
  id: 'guest-host',
  name: 'Guest Host',
  email: '',
  role: 'guest',
  avatarInitials: 'G',
  googleConnected: false,
};

const DEFAULT_ASSISTANT: AssistantConfig = DEFAULT_ASSISTANT_CONFIG;

export function RilzApp() {
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [user, setUser] = useState<UserAccount>(DEFAULT_USER);
  const [activeView, setActiveView] = useState<MainView>('home');
  const [searchQuery, setSearchQuery] = useState('');

  const [stores, setStores] = useState<Store[]>(SEED_STORES);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);

  const [womensFilters, setWomensFilters] = useState<WomensFilterState>({
    subTab: 'all',
    season: 'all',
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });

  const [accessoriesFilters, setAccessoriesFilters] = useState<AccessoriesFilterState>({
    subTab: 'all',
    detailOption: 'all',
    color: 'all',
    specifyDetails: '',
  });

  const [assistantConfig, setAssistantConfig] = useState<AssistantConfig>(DEFAULT_ASSISTANT);
  const [aboutVideos, setAboutVideos] = useState<AboutVideos>({
    en: null,
    fr: null,
    ar: null,
  });

  // Modals & Drawers
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authBlockedNotice, setAuthBlockedNotice] = useState<string | undefined>(undefined);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [selectedStoreOrigin, setSelectedStoreOrigin] = useState<StoreOriginRect | null>(null);
  const storeTriggerElRef = useRef<HTMLElement | null>(null);

  // Fly-to-Cart overlay state & synchronized cart destination tracking
  const prefersReducedMotion = Boolean(useReducedMotion());
  const cartIconRef = useRef<HTMLSpanElement | null>(null);
  const [flights, setFlights] = useState<FlyToCartFlight[]>([]);
  const [pendingArrivalCount, setPendingArrivalCount] = useState(0);
  const [cartArriveTick, setCartArriveTick] = useState(0);
  const lastEventStampByKeyRef = useRef<Map<string, number>>(new Map());
  const lastClickAtByKeyRef = useRef<Map<string, number>>(new Map());
  const unsettledFlightsRef = useRef<Set<string>>(new Set());

  // Hero lookbook navigation coordination with persistent AI mascot
  const [heroInteractiveActive, setHeroInteractiveActive] = useState(false);
  const heroCooldownTimerRef = useRef<number | null>(null);

  const handleOpenStorefront = useCallback(
    (store: Store, originEl?: HTMLElement | null) => {
      const triggerEl =
        originEl ??
        (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      storeTriggerElRef.current = triggerEl;
      if (triggerEl) {
        const rect = triggerEl.getBoundingClientRect();
        setSelectedStoreOrigin(
          rect.width > 0 && rect.height > 0
            ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
            : null
        );
      } else {
        setSelectedStoreOrigin(null);
      }
      setSelectedStore(store);
    },
    []
  );

  const handleCloseStorefront = useCallback(() => {
    setSelectedStore(null);
    const restoreEl = storeTriggerElRef.current;
    storeTriggerElRef.current = null;
    if (restoreEl && restoreEl.isConnected) {
      window.requestAnimationFrame(() => {
        restoreEl.focus({ preventScroll: true });
      });
    }
  }, []);

  const handleHeroLookbookInteract = useCallback(() => {
    if (heroCooldownTimerRef.current !== null) {
      window.clearTimeout(heroCooldownTimerRef.current);
      heroCooldownTimerRef.current = null;
    }
    setHeroInteractiveActive(true);
    heroCooldownTimerRef.current = window.setTimeout(() => {
      heroCooldownTimerRef.current = null;
      setHeroInteractiveActive(false);
    }, HERO_MASCOT_COOLDOWN_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (heroCooldownTimerRef.current !== null) {
        window.clearTimeout(heroCooldownTimerRef.current);
      }
    };
  }, []);

  // Hydrate persisted state safely on mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.language) setLanguage(parsed.language);
          if (parsed.theme === 'dark' || parsed.theme === 'light') {
            setTheme(parsed.theme);
          } else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
            setTheme('dark');
          }
          if (parsed.user) setUser(parsed.user);
          if (parsed.assistantConfig) {
            setAssistantConfig(normalizeAssistantConfig(parsed.assistantConfig));
          }
          if (Array.isArray(parsed.favorites)) setFavorites(parsed.favorites);
          if (Array.isArray(parsed.cart)) setCart(parsed.cart);
          if (Array.isArray(parsed.orders)) setOrders(parsed.orders);
          if (Array.isArray(parsed.customStores) && parsed.customStores.length > 0) {
            setStores([...parsed.customStores, ...SEED_STORES]);
          }
          if (Array.isArray(parsed.customProducts) && parsed.customProducts.length > 0) {
            setProducts([...parsed.customProducts, ...SEED_PRODUCTS]);
          }
        } else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
          setTheme('dark');
        }
      } catch {
        // Ignore invalid local storage
      }
      setHydrated(true);
    });
  }, []);

  // Persist user preferences and state
  useEffect(() => {
    if (!hydrated) return;
    try {
      const customStores = stores.filter((s) => !SEED_STORES.some((seed) => seed.id === s.id));
      const customProducts = products.filter(
        (p) => !SEED_PRODUCTS.some((seed) => seed.id === p.id)
      );
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          language,
          theme,
          user,
          assistantConfig,
          favorites,
          cart,
          orders,
          customStores,
          customProducts,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, language, theme, user, assistantConfig, favorites, cart, orders, stores, products]);

  // Sync HTML dir, lang, and .dark class
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = getTextDirection(language);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [language, theme]);

  const t = TRANSLATIONS[language];
  const cartSummary = useMemo(() => computeCartSummary(cart, products), [cart, products]);
  const displayedCartCount = Math.max(0, cartSummary.totalCount - pendingArrivalCount);

  const getLiveTargetRect = useCallback((): RectBox | null => {
    const el = cartIconRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 && r.height <= 0) return null;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }, []);

  const handleFlightArrive = useCallback((flightId: string) => {
    if (!unsettledFlightsRef.current.has(flightId)) return;
    unsettledFlightsRef.current.delete(flightId);
    setPendingArrivalCount((c) => Math.max(0, c - 1));
    setCartArriveTick((tick) => tick + 1);
  }, []);

  const handleFlightComplete = useCallback((flightId: string) => {
    if (unsettledFlightsRef.current.has(flightId)) {
      unsettledFlightsRef.current.delete(flightId);
      setPendingArrivalCount((c) => Math.max(0, c - 1));
    }
    setFlights((prev) => prev.filter((f) => f.id !== flightId));
  }, []);

  const launchFlyToCart = useCallback(
    (productId: string, flyMeta?: AddToCartFlyMeta) => {
      // Never start an animation unless explicitly initiated by a user interaction
      if (!flyMeta?.userTriggered) {
        return;
      }

      if (prefersReducedMotion || typeof window === 'undefined') {
        setCartArriveTick((tick) => tick + 1);
        return;
      }

      if (flyMeta.productId && flyMeta.productId !== productId) {
        setCartArriveTick((tick) => tick + 1);
        return;
      }

      const sourceEl = flyMeta.sourceEl;
      const targetEl = cartIconRef.current;
      if (!sourceEl || !targetEl) {
        setCartArriveTick((tick) => tick + 1);
        return;
      }

      const sRect = sourceEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();
      if (sRect.width <= 0 || sRect.height <= 0 || tRect.width <= 0 || tRect.height <= 0) {
        setCartArriveTick((tick) => tick + 1);
        return;
      }

      const product = products.find((p) => p.id === productId);
      const catalogFallbackSrc = product
        ? product.customImageUrl || PRODUCT_IMAGES[product.imageKey].src
        : '';
      const fallbackSrc = flyMeta.fallbackSrc || flyMeta.image || catalogFallbackSrc;
      const imgEl = flyMeta.sourceImgEl;

      const resolved = resolveFlyImageCandidate({
        expectedProductId: productId,
        imgProductId: imgEl?.dataset?.flyProductId,
        currentSrc: imgEl?.currentSrc || flyMeta.imageSrc,
        srcAttr: imgEl?.getAttribute('src') ?? flyMeta.imageSrc,
        fallbackSrc,
        complete: imgEl?.complete ?? true,
        naturalWidth: imgEl?.naturalWidth ?? 1,
      });

      const finalSrc = resolved.matchesProduct ? resolved.imageSrc : fallbackSrc;
      if (!finalSrc) {
        setCartArriveTick((tick) => tick + 1);
        return;
      }

      const flightId = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      unsettledFlightsRef.current.add(flightId);
      setPendingArrivalCount((c) => c + 1);
      setFlights((prev) => [
        ...prev,
        {
          id: flightId,
          productId,
          imageSrc: finalSrc,
          fallbackSrc: resolved.fallbackSrc,
          isSourceLoaded: resolved.matchesProduct ? resolved.isLoaded : false,
          alt: flyMeta.alt || product?.name[language] || 'Garment',
          sourceRect: {
            left: sRect.left,
            top: sRect.top,
            width: sRect.width,
            height: sRect.height,
          },
          targetRect: {
            left: tRect.left,
            top: tRect.top,
            width: tRect.width,
            height: tRect.height,
          },
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          imageFit: flyMeta.imageFit ?? 'cover',
        },
      ]);
    },
    [prefersReducedMotion, products, language]
  );

  const promptAuth = (notice?: string) => {
    setAuthBlockedNotice(notice);
    setAuthModalOpen(true);
  };

  const handleToggleFavorite = (productId: string) => {
    if (!canPerformProtectedAction(user.role)) {
      promptAuth(t.auth.guestActionBlocked);
      return;
    }
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddToCart = (
    productId: string,
    color: string,
    size: string,
    meta?: AddToCartFlyMeta
  ) => {
    if (!canPerformProtectedAction(user.role)) {
      promptAuth(t.auth.guestActionBlocked);
      return;
    }

    // Prevent duplicate cart additions & duplicate animations from bubbling or accidental rapid double-clicks
    const dedupeKey = `${productId}:${color}:${size}`;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (meta?.eventTimeStamp !== undefined) {
      const prevStamp = lastEventStampByKeyRef.current.get(dedupeKey);
      if (prevStamp !== undefined && prevStamp === meta.eventTimeStamp) {
        return;
      }
      lastEventStampByKeyRef.current.set(dedupeKey, meta.eventTimeStamp);
    }
    const lastClickAt = lastClickAtByKeyRef.current.get(dedupeKey) ?? 0;
    if (now - lastClickAt < 180) {
      return;
    }
    lastClickAtByKeyRef.current.set(dedupeKey, now);

    setCart((prev) => {
      const existing = prev.find(
        (i) => i.productId === productId && i.selectedColor === color && i.selectedSize === size
      );
      if (existing) {
        return prev.map((i) =>
          i.productId === productId && i.selectedColor === color && i.selectedSize === size
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [
        ...prev,
        {
          productId,
          quantity: 1,
          selectedColor: color,
          selectedSize: size,
          ...(meta?.price !== undefined ? { price: meta.price } : {}),
          ...(meta?.image ? { image: meta.image } : {}),
        },
      ];
    });
    launchFlyToCart(productId, meta);
  };

  const handleQuickAdd = (product: Product, flyMeta?: AddToCartFlyMeta) => {
    handleAddToCart(
      product.id,
      product.colors[0] || 'Standard',
      product.sizes[0] || 'One Size',
      flyMeta
    );
  };

  const handleStoreQuickAdd = (
    product: Product,
    color: string,
    size: string,
    flyMeta?: AddToCartFlyMeta
  ) => {
    handleAddToCart(
      product.id,
      color || product.colors[0] || 'Standard',
      size || product.sizes[0] || 'One Size',
      flyMeta
    );
  };

  const handleUpdateQty = (
    productId: string,
    color: string,
    size: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId &&
          item.selectedColor === color &&
          item.selectedSize === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.selectedColor === color &&
            item.selectedSize === size
          )
      )
    );
  };

  const handlePlaceOrder = (address: string, paymentMethod: 'card' | 'cod') => {
    if (cart.length === 0) return;
    const orderItems = cart
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          storeName: prod.storeName,
          price: prod.price,
          quantity: item.quantity,
          color: item.selectedColor,
          size: item.selectedSize,
          imageKey: prod.imageKey,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `RLZ-${Math.floor(1100 + Math.random() * 8800)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'confirmed',
      total: cartSummary.total,
      items: orderItems,
      shippingAddress: address,
      paymentMethod,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    unsettledFlightsRef.current.clear();
    setPendingArrivalCount(0);
    setFlights([]);
  };

  const handleSelectAccount = (nextUser: UserAccount) => {
    setUser(nextUser);
    setAuthBlockedNotice(undefined);
    if (activeView === 'create-store' && nextUser.role !== 'admin') {
      return;
    }
    setActiveView(getDefaultViewForRole(nextUser.role));
  };

  const handlePublishStore = (newStore: Store, newProducts: Product[]) => {
    setStores((prev) => [newStore, ...prev]);
    setProducts((prev) => [...newProducts, ...prev]);
    setUser((prev) =>
      prev.role === 'store_owner' ? { ...prev, ownedStoreId: newStore.id } : prev
    );
  };

  const handleApproveStore = (storeId: string) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: 'published' } : s))
    );
  };

  const handleSelectWomensSubTab = (tab: WomensSubTab) => {
    setWomensFilters((prev) => ({ ...prev, subTab: tab }));
  };

  // Filtered home feed respects search query when entered
  const homeFeedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name.en} ${p.name.fr} ${p.name.ar} ${p.storeName} ${p.material.en}`
        .toLowerCase()
        .includes(q)
    );
  }, [products, searchQuery]);

  const ownerStore =
    stores.find((s) => s.id === user.ownedStoreId) ||
    stores.find((s) => s.ownerEmail === user.email) ||
    stores[0];

  const catalogSummary = useMemo(
    () =>
      products
        .slice(0, 8)
        .map((p) => `${p.name[language]} ($${p.price}, ${p.storeName})`)
        .join('; '),
    [products, language]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-text-primary)]">
      {/* Persistent Top Navigation Bar */}
      <TopNavBar
        t={t}
        language={language}
        activeView={activeView}
        onNavigate={setActiveView}
        womensSubTab={womensFilters.subTab}
        onSelectWomensSubTab={handleSelectWomensSubTab}
        role={user.role}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSettings={() => setSettingsOpen(true)}
        products={products}
        stores={stores}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onSelectStore={(s) => handleOpenStorefront(s)}
      />

      {/* Main Content Area with generous bottom padding for persistent bottom bar */}
      <main className="flex-1 mx-auto w-full max-w-[1380px] px-3 sm:px-6 pt-4 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {activeView === 'home' && (
              <div className="space-y-5">
                {/* Luxury Editorial Lookbook Hero */}
                <HeroSection
                  t={t}
                  assistantName={assistantConfig.name}
                  reducedMotion={prefersReducedMotion}
                  onExploreWomens={() => {
                    handleSelectWomensSubTab('all');
                    setActiveView('womens');
                  }}
                  onCreateStore={() => setActiveView('create-store')}
                  onOpenAssistant={() => setAssistantOpen(true)}
                  onLookbookInteract={handleHeroLookbookInteract}
                />

                {/* The Atelier Rail Hanging Garment Showcase */}
                <AtelierRailShowcase
                  t={t}
                  language={language}
                  products={products}
                  favorites={favorites}
                  canInteract={canPerformProtectedAction(user.role)}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToCart={handleAddToCart}
                  onOpenProductDetail={setSelectedProduct}
                />

                {/* Multi-Store Marketplace Product Feed */}
                <section className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-1">
                    <div>
                      <h2 className="font-display text-3xl font-semibold text-[var(--color-text-primary)]">
                        {t.home.marketplaceTitle}
                      </h2>
                      <p className="text-sm text-[var(--color-text-secondary)]">
                        {t.home.marketplaceSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView('stores')}
                      className="self-start sm:self-auto rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-ink-on-pink)] px-5 py-2 text-xs font-semibold transition-colors"
                    >
                      {t.home.viewAllStores}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-3">
                    {homeFeedProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        language={language}
                        t={t}
                        isFavorite={favorites.includes(product.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onQuickAdd={handleQuickAdd}
                        onOpenDetail={setSelectedProduct}
                      />
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeView === 'womens' && (
              <WomensSection
                t={t}
                language={language}
                products={products}
                filters={womensFilters}
                onChangeFilters={setWomensFilters}
                searchQuery={searchQuery}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onQuickAdd={handleQuickAdd}
                onOpenDetail={setSelectedProduct}
              />
            )}

            {activeView === 'accessories' && (
              <AccessoriesSection
                t={t}
                language={language}
                products={products}
                filters={accessoriesFilters}
                onChangeFilters={setAccessoriesFilters}
                searchQuery={searchQuery}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onQuickAdd={handleQuickAdd}
                onOpenDetail={setSelectedProduct}
              />
            )}

            {activeView === 'stores' && (
              <StoresSection
                t={t}
                language={language}
                stores={stores}
                products={products}
                onOpenStorefront={handleOpenStorefront}
              />
            )}

            {activeView === 'create-store' && (
              <CreateStoreSection
                t={t}
                language={language}
                role={user.role}
                ownerName={user.name}
                ownerEmail={user.email}
                existingStores={stores}
                reducedMotion={prefersReducedMotion}
                onPromptOwnerLogin={() => promptAuth()}
                onPublishStore={handlePublishStore}
                onOpenStorefront={handleOpenStorefront}
                onOpenMyStore={() => setActiveView('my-store')}
              />
            )}

            {activeView === 'about' && (
              <AboutSection
                t={t}
                language={language}
                videos={aboutVideos}
                onUploadVideo={(lang, url) =>
                  setAboutVideos((prev) => ({ ...prev, [lang]: url }))
                }
              />
            )}

            {activeView === 'my-store' && ownerStore && (
              <StoreOwnerDashboard
                t={t}
                language={language}
                store={ownerStore}
                products={products}
                orders={orders}
                onGoToCreateStore={() => setActiveView('create-store')}
                onOpenStorefront={handleOpenStorefront}
              />
            )}

            {activeView === 'admin-panel' && (
              <AdminControlPanel
                t={t}
                language={language}
                stores={stores}
                orders={orders}
                onApproveStore={handleApproveStore}
                onOpenStorefront={handleOpenStorefront}
              />
            )}

            {activeView === 'favorites' && (
              <FavoritesView
                t={t}
                language={language}
                products={products}
                favorites={favorites}
                onRemoveFavorite={handleToggleFavorite}
                onAddToCart={handleQuickAdd}
                onOpenDetail={setSelectedProduct}
                onBrowseWomens={() => {
                  handleSelectWomensSubTab('all');
                  setActiveView('womens');
                }}
              />
            )}

            {activeView === 'purchases' && (
              <PurchasesView
                t={t}
                language={language}
                products={products}
                cart={cart}
                orders={orders}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveCartItem}
                onPlaceOrder={handlePlaceOrder}
              />
            )}

            {activeView === 'account' && (
              <AccountView
                t={t}
                user={user}
                favoritesCount={favorites.length}
                ordersCount={orders.length}
                onOpenAuth={() => promptAuth()}
                onUpdateUser={setUser}
                onSignOutToGuest={() => handleSelectAccount(DEFAULT_USER)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Bottom Navigation Bar on ALL pages */}
      <BottomNavBar
        t={t}
        activeView={activeView}
        onNavigate={setActiveView}
        favoritesCount={favorites.length}
        cartCount={displayedCartCount}
        user={user}
        cartIconRef={cartIconRef}
        cartArriveTick={cartArriveTick}
      />

      {/* Top-Level Portal Overlay for Fly-to-Cart Bezier Animations */}
      <FlyToCartOverlay
        mounted={hydrated}
        flights={flights}
        getLiveTargetRect={getLiveTargetRect}
        onArrive={handleFlightArrive}
        onComplete={handleFlightComplete}
      />

      {/* Interactive Modals & Drawers */}
      <ProductDetailModal
        key={selectedProduct?.id ?? 'none'}
        product={selectedProduct}
        store={stores.find((s) => s.id === selectedProduct?.storeId)}
        language={language}
        t={t}
        isFavorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
        onOpenStore={(s) => handleOpenStorefront(s)}
      />

      <StorefrontModal
        store={selectedStore}
        products={products}
        orders={orders}
        language={language}
        t={t}
        favorites={favorites}
        reducedMotion={prefersReducedMotion}
        originRect={selectedStoreOrigin}
        onClose={handleCloseStorefront}
        onToggleFavorite={handleToggleFavorite}
        onQuickAdd={handleQuickAdd}
        onQuickAddVariant={handleStoreQuickAdd}
        onOpenDetail={(p) => setSelectedProduct(p)}
        onProductInteraction={handleHeroLookbookInteract}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        t={t}
        theme={theme}
        onChangeTheme={setTheme}
        language={language}
        onChangeLanguage={setLanguage}
        assistantConfig={assistantConfig}
        onChangeAssistant={setAssistantConfig}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthBlockedNotice(undefined);
        }}
        t={t}
        currentRole={user.role}
        blockedNotice={authBlockedNotice}
        onSelectAccount={handleSelectAccount}
      />

      <PersistentAssistantController
        config={assistantConfig}
        onChangeConfig={setAssistantConfig}
        language={language}
        isRtl={getTextDirection(language) === 'rtl'}
        activeView={activeView}
        catalogSummary={catalogSummary}
        t={t}
        chatOpen={assistantOpen}
        onSetChatOpen={setAssistantOpen}
        reducedMotion={prefersReducedMotion}
        hasExternalModalOpen={
          settingsOpen || authModalOpen || Boolean(selectedProduct) || Boolean(selectedStore)
        }
        heroInteractiveActive={heroInteractiveActive}
      />
    </div>
  );
}

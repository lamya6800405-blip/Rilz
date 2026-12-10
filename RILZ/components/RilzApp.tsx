'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { HERO_MASCOT_COOLDOWN_MS } from '@/lib/hero-editorial';
import type {
  AboutVideos,
  AccessoriesFilterState,
  AddToCartFlyMeta,
  AssistantConfig,
  CartItem,
  CustomerFitProfile,
  DeliveryMethod,
  Language,
  MainView,
  Order,
  Product,
  ProductPublishStatus,
  RestockSubscription,
  Store,
  StoreAtelierRailItem,
  StoreOriginRect,
  ThemeMode,
  UserAccount,
  WomensFilterState,
  WomensSubTab,
} from '@/lib/types';
import { TRANSLATIONS } from '@/lib/i18n';
import { SEED_ORDERS, SEED_PRODUCTS, SEED_STORES } from '@/lib/seed-data';
import {
  buildDefaultStoreRailItems,
  normalizeStoreRailItems,
  sanitizePersistedStoreRailMap,
} from '@/lib/store-rail';
import { PRODUCT_IMAGES } from '@/lib/media';
import { resolveFlyImageCandidate, type RectBox } from '@/lib/fly-to-cart';
import {
  canPerformProtectedAction,
  computeCartSummary,
  computeCheckoutInvoice,
  getDefaultViewForRole,
  getTextDirection,
  isProductPubliclyVisible,
} from '@/lib/catalog-logic';
import {
  DEFAULT_ASSISTANT_CONFIG,
  normalizeAssistantConfig,
} from '@/lib/assistant-engine';
import {
  hasDuplicateRestockSubscription,
  isVariantAvailable,
  pickInitialAvailableVariant,
  resolveVariantRecord,
  validateRestockEmail,
} from '@/lib/variant-availability';
import {
  canStartProductExpansion,
  type ExpansionPhase,
} from '@/lib/product-expansion';
import type { CapturedProductCardHandle } from '@/lib/capture-card-origin';
import type { RestockRegisterResult } from './LuxuryAvailabilityNotice';
import { TopNavBar } from './TopNavBar';
import { BottomNavBar } from './BottomNavBar';
import { HeroSection } from './HeroSection';
import { AtelierRailShowcase } from './AtelierRailShowcase';
import { HorizontalStoresStrip } from './HorizontalStoresStrip';
import { HomepageCategoryStoreRecommendations } from './HomepageCategoryStoreRecommendations';
import { ProductCard } from './ProductCard';
import { PersistentAssistantController } from './PersistentAssistantController';
import { FlyToCartOverlay, type FlyToCartFlight } from './FlyToCartOverlay';
import { FloatingOrderTrackButton } from './FloatingOrderTrackButton';
import { AtelierScrollTopCapsule } from './AtelierScrollTopCapsule';

const ProductDetailModal = dynamic(
  () => import('./ProductDetailModal').then((m) => m.ProductDetailModal),
  { ssr: false }
);
const WomensSection = dynamic(
  () => import('./WomensSection').then((m) => m.WomensSection),
  { ssr: false }
);
const AccessoriesSection = dynamic(
  () => import('./AccessoriesSection').then((m) => m.AccessoriesSection),
  { ssr: false }
);
const StoresSection = dynamic(
  () => import('./StoresAndBuilder').then((m) => m.StoresSection),
  { ssr: false }
);
const CreateStoreSection = dynamic(
  () => import('./StoresAndBuilder').then((m) => m.CreateStoreSection),
  { ssr: false }
);
const StorefrontModal = dynamic(
  () => import('./StorefrontModal').then((m) => m.StorefrontModal),
  { ssr: false }
);
const AboutSection = dynamic(
  () => import('./AboutSection').then((m) => m.AboutSection),
  { ssr: false }
);
const SettingsModal = dynamic(
  () => import('./SettingsModal').then((m) => m.SettingsModal),
  { ssr: false }
);
const AccountView = dynamic(
  () => import('./AccountAndShoppingViews').then((m) => m.AccountView),
  { ssr: false }
);
const AuthModal = dynamic(
  () => import('./AccountAndShoppingViews').then((m) => m.AuthModal),
  { ssr: false }
);
const FavoritesView = dynamic(
  () => import('./AccountAndShoppingViews').then((m) => m.FavoritesView),
  { ssr: false }
);
const PurchasesView = dynamic(
  () => import('./AccountAndShoppingViews').then((m) => m.PurchasesView),
  { ssr: false }
);
const AdminControlPanel = dynamic(
  () => import('./OwnerAndAdminDashboards').then((m) => m.AdminControlPanel),
  { ssr: false }
);
const StoreOwnerDashboard = dynamic(
  () => import('./OwnerAndAdminDashboards').then((m) => m.StoreOwnerDashboard),
  { ssr: false }
);
const OrderConfirmationModal = dynamic(
  () => import('./OrderConfirmationModal').then((m) => m.OrderConfirmationModal),
  { ssr: false }
);
const SmartOrderTrackingModal = dynamic(
  () => import('./SmartOrderTrackingModal').then((m) => m.SmartOrderTrackingModal),
  { ssr: false }
);
import {
  buildConfirmedOrder,
  buildStylingSessionSeed,
  canSubmitCheckoutOrder,
  type StylingSessionSeed,
} from '@/lib/order-confirmation';
import {
  applyOwnerOrderAction,
  canCustomerCompleteOrder,
  canCustomerConfirmArrival,
  completeCustomerOrder,
  confirmCustomerOrderArrival,
  ensureActiveOrderCountdownEtas,
  getEligibleActiveOrders,
  type OwnerOrderAction,
  type RectGeometry,
} from '@/lib/order-tracking';
import {
  buildPreCheckoutStylingSeed,
  saveBagItemToFavorites,
  updateCartItemQuantityBounded,
} from '@/lib/purchases-experience';
const RilzVideosView = dynamic(
  () => import('./RilzVideosView').then((m) => m.RilzVideosView),
  { ssr: false }
);
import {
  canUserAddRilzVideo,
  toggleIdInList,
  type RilzComment,
  type RilzVideoReel,
} from '@/lib/rilz-videos';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import {
  AtelierSectionHeader,
  AtelierStaggerGrid,
  AtelierStaggerItem,
} from './AtelierMotion';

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
  const [restockSubscriptions, setRestockSubscriptions] = useState<RestockSubscription[]>([]);
  const [customerFitProfile, setCustomerFitProfile] = useState<CustomerFitProfile | null>(null);
  const [sessionFitProfile, setSessionFitProfile] = useState<Partial<CustomerFitProfile> | null>(
    null
  );

  const [womensFilters, setWomensFilters] = useState<WomensFilterState>({
    subTab: 'all',
    season: 'all',
    hijabType: 'all',
    materialIds: [],
    color: 'all',
    size: 'all',
    material: 'all',
    style: 'all',
    length: 'all',
    maxPrice: 600,
  });

  const [accessoriesFilters, setAccessoriesFilters] = useState<AccessoriesFilterState>({
    subTab: 'all',
    season: 'all',
    shoeType: 'all',
    bagType: 'all',
    materialIds: [],
    soleMaterialId: 'all',
    size: 'all',
    maxPrice: 600,
    storeId: 'all',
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
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>([]);
  const [likedReelIds, setLikedReelIds] = useState<string[]>([]);
  const [savedReelIds, setSavedReelIds] = useState<string[]>([]);
  const [reelCommentsById, setReelCommentsById] = useState<Record<string, RilzComment[]>>({});
  const [customReels, setCustomReels] = useState<RilzVideoReel[]>([]);
  const [addRilzVideoOpen, setAddRilzVideoOpen] = useState(false);
  const [storeRailConfigs, setStoreRailConfigs] = useState<Record<string, StoreAtelierRailItem[]>>(
    {}
  );
  const [selectedOwnerStoreId, setSelectedOwnerStoreId] = useState<string | null>(null);

  // Modals & Drawers
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authBlockedNotice, setAuthBlockedNotice] = useState<string | undefined>(undefined);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProductVariant, setSelectedProductVariant] = useState<{
    color?: string;
    size?: string;
  } | null>(null);
  const [selectedProductOrigin, setSelectedProductOrigin] =
    useState<CapturedProductCardHandle | null>(null);
  const [productCloseSignal, setProductCloseSignal] = useState(0);
  const expansionPhaseRef = useRef<ExpansionPhase>('closed');
  const productHistoryActiveRef = useRef(false);
  const ignoreNextPopStateRef = useRef(false);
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

  // Luxury Post-Purchase Order Confirmation & Smart Tracking
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(null);
  const [smartTrackingOpen, setSmartTrackingOpen] = useState(false);
  const [smartTrackingOrderId, setSmartTrackingOrderId] = useState<string | null>(null);
  const [trackingOriginRect, setTrackingOriginRect] = useState<RectGeometry | null>(null);
  const [dismissedArrivalKeys, setDismissedArrivalKeys] = useState<string[]>([]);
  const bottomNavRef = useRef<HTMLElement | null>(null);
  const floatingTrackBtnRef = useRef<HTMLButtonElement | null>(null);
  const [stylingSeed, setStylingSeed] = useState<StylingSessionSeed | null>(null);
  const isSubmittingOrderRef = useRef(false);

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
          setOrders(
            ensureActiveOrderCountdownEtas(
              Array.isArray(parsed.orders) ? parsed.orders : SEED_ORDERS
            )
          );
          if (Array.isArray(parsed.restockSubscriptions)) {
            setRestockSubscriptions(parsed.restockSubscriptions);
          }
          if (parsed.customerFitProfile && parsed.customerFitProfile.consentSaved === true) {
            setCustomerFitProfile(parsed.customerFitProfile);
          }
          let loadedProducts = SEED_PRODUCTS;
          if (Array.isArray(parsed.customStores) && parsed.customStores.length > 0) {
            setStores([...parsed.customStores, ...SEED_STORES]);
          }
          if (Array.isArray(parsed.customProducts) && parsed.customProducts.length > 0) {
            loadedProducts = [...parsed.customProducts, ...SEED_PRODUCTS];
          }
          if (parsed.productOverrides && typeof parsed.productOverrides === 'object') {
            const overrides = parsed.productOverrides as Record<
              string,
              { price?: number; stock?: number; status?: ProductPublishStatus }
            >;
            loadedProducts = loadedProducts.map((p) => {
              const ov = overrides[p.id];
              if (!ov) return p;
              const nextPrice =
                typeof ov.price === 'number' && ov.price > 0 ? ov.price : p.price;
              const nextStock =
                typeof ov.stock === 'number' && ov.stock >= 0 ? ov.stock : p.stock;
              const nextStatus =
                ov.status === 'published' || ov.status === 'draft' ? ov.status : p.status;
              const nextVariants =
                typeof ov.stock === 'number' && p.variants
                  ? ov.stock === 0
                    ? p.variants.map((v) => ({ ...v, stock: 0 }))
                    : p.variants.every((v) => v.stock === 0)
                    ? p.variants.map((v, idx) => (idx === 0 ? { ...v, stock: ov.stock! } : v))
                    : p.variants
                  : p.variants;
              return {
                ...p,
                price: nextPrice,
                stock: nextStock,
                ...(nextStatus ? { status: nextStatus } : {}),
                ...(nextVariants ? { variants: nextVariants } : {}),
              };
            });
          }
          if (loadedProducts !== SEED_PRODUCTS) {
            setProducts(loadedProducts);
          }
          if (parsed.storeRailConfigs && typeof parsed.storeRailConfigs === 'object') {
            setStoreRailConfigs(
              sanitizePersistedStoreRailMap(parsed.storeRailConfigs, loadedProducts)
            );
          }
          if (Array.isArray(parsed.followedStoreIds)) setFollowedStoreIds(parsed.followedStoreIds);
          if (Array.isArray(parsed.likedReelIds)) setLikedReelIds(parsed.likedReelIds);
          if (Array.isArray(parsed.savedReelIds)) setSavedReelIds(parsed.savedReelIds);
          if (parsed.reelCommentsById && typeof parsed.reelCommentsById === 'object') {
            setReelCommentsById(parsed.reelCommentsById);
          }
          if (Array.isArray(parsed.customReels)) {
            setCustomReels(parsed.customReels);
          }
        } else {
          setOrders(ensureActiveOrderCountdownEtas(SEED_ORDERS));
          if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
            setTheme('dark');
          }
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
      const productOverrides: Record<
        string,
        { price?: number; stock?: number; status?: ProductPublishStatus }
      > = {};
      for (const p of products) {
        const seed = SEED_PRODUCTS.find((sp) => sp.id === p.id);
        if (
          seed &&
          (p.price !== seed.price || p.stock !== seed.stock || p.status !== seed.status)
        ) {
          productOverrides[p.id] = {
            price: p.price,
            stock: p.stock,
            ...(p.status ? { status: p.status } : {}),
          };
        }
      }
      const storableCustomReels = customReels.filter(
        (reel) => !reel.customVideoUrl?.startsWith('blob:')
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
          restockSubscriptions,
          ...(customerFitProfile?.consentSaved === true ? { customerFitProfile } : {}),
          customStores,
          customProducts,
          productOverrides,
          storeRailConfigs,
          followedStoreIds,
          likedReelIds,
          savedReelIds,
          reelCommentsById,
          customReels: storableCustomReels,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    language,
    theme,
    user,
    assistantConfig,
    favorites,
    cart,
    orders,
    restockSubscriptions,
    customerFitProfile,
    stores,
    products,
    storeRailConfigs,
    followedStoreIds,
    likedReelIds,
    savedReelIds,
    reelCommentsById,
    customReels,
  ]);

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
    const alreadySaved = favorites.includes(productId);
    const product = products.find((p) => p.id === productId);
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    if (product) {
      toast.success(
        alreadySaved
          ? `${t.productModal.saveFavorite} · ${product.name[language]}`
          : `${t.productModal.savedFavorite} · ${product.name[language]}`
      );
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      if (ignoreNextPopStateRef.current) {
        ignoreNextPopStateRef.current = false;
        return;
      }
      if (productHistoryActiveRef.current) {
        productHistoryActiveRef.current = false;
        setProductCloseSignal((tick) => tick + 1);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openProductModal = useCallback(
    (
      product: Product,
      color?: string,
      size?: string,
      originHandle?: CapturedProductCardHandle | null
    ) => {
      if (!canStartProductExpansion(expansionPhaseRef.current)) {
        return;
      }
      expansionPhaseRef.current = 'opening';
      if (typeof window !== 'undefined') {
        try {
          window.history.pushState(
            { ...(window.history.state ?? {}), rilzProductDetail: product.id },
            ''
          );
          productHistoryActiveRef.current = true;
        } catch {
          productHistoryActiveRef.current = false;
        }
      }
      setSelectedProductOrigin(originHandle ?? null);
      setSelectedProductVariant(color || size ? { color, size } : null);
      setSelectedProduct(product);
    },
    []
  );

  const switchProductInModal = useCallback(
    (nextProduct: Product, color?: string, size?: string) => {
      if (typeof window !== 'undefined' && productHistoryActiveRef.current) {
        try {
          window.history.replaceState(
            { ...(window.history.state ?? {}), rilzProductDetail: nextProduct.id },
            ''
          );
        } catch {
          // Ignore history replace errors
        }
      }
      setSelectedProductVariant(color || size ? { color, size } : null);
      setSelectedProduct(nextProduct);
    },
    []
  );

  const handleCloseProductModal = useCallback(
    (opts?: { immediate?: boolean; fromPopState?: boolean }) => {
      expansionPhaseRef.current = 'closed';
      setSelectedProduct(null);
      setSelectedProductVariant(null);
      setSelectedProductOrigin(null);
      if (!opts?.fromPopState && productHistoryActiveRef.current && typeof window !== 'undefined') {
        productHistoryActiveRef.current = false;
        ignoreNextPopStateRef.current = true;
        try {
          window.history.back();
        } catch {
          ignoreNextPopStateRef.current = false;
        }
      } else {
        productHistoryActiveRef.current = false;
      }
    },
    []
  );

  const handleRegisterRestock = useCallback(
    (payload: {
      productId: string;
      color: string;
      size: string;
      email: string;
    }): RestockRegisterResult => {
      const cleanEmail = payload.email.trim();
      if (!validateRestockEmail(cleanEmail)) {
        return { ok: false, error: t.productModal.availability.notifyInvalidEmail };
      }

      const activeUserId = user.role !== 'guest' ? user.id : undefined;
      if (
        hasDuplicateRestockSubscription(restockSubscriptions, {
          productId: payload.productId,
          color: payload.color,
          size: payload.size,
          email: cleanEmail,
          userId: activeUserId,
        })
      ) {
        return { ok: false, duplicate: true };
      }

      const nextRecord: RestockSubscription = {
        id: `restock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        productId: payload.productId,
        color: payload.color,
        size: payload.size,
        email: cleanEmail,
        userId: activeUserId,
        createdAt: new Date().toISOString(),
      };
      const nextSubscriptions = [nextRecord, ...restockSubscriptions];

      try {
        const rawExisting = window.localStorage.getItem(STORAGE_KEY);
        const existingObj = rawExisting ? JSON.parse(rawExisting) : {};
        const customStores = stores.filter((s) => !SEED_STORES.some((seed) => seed.id === s.id));
        const customProducts = products.filter(
          (p) => !SEED_PRODUCTS.some((seed) => seed.id === p.id)
        );
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            ...existingObj,
            language,
            theme,
            user,
            assistantConfig,
            favorites,
            cart,
            orders,
            restockSubscriptions: nextSubscriptions,
            customStores,
            customProducts,
            storeRailConfigs,
          })
        );
        const verifyRead = window.localStorage.getItem(STORAGE_KEY);
        if (!verifyRead) {
          return { ok: false, error: t.productModal.availability.notifyLocalNote };
        }
      } catch {
        return { ok: false, error: t.productModal.availability.notifyLocalNote };
      }

      setRestockSubscriptions(nextSubscriptions);
      return { ok: true };
    },
    [
      t.productModal.availability.notifyInvalidEmail,
      t.productModal.availability.notifyLocalNote,
      user,
      restockSubscriptions,
      stores,
      products,
      storeRailConfigs,
      language,
      theme,
      assistantConfig,
      favorites,
      cart,
      orders,
    ]
  );

  const handleAddToCart = (
    productId: string,
    color: string,
    size: string,
    meta?: AddToCartFlyMeta
  ) => {
    const product = products.find((p) => p.id === productId);
    if (!product || !isVariantAvailable(product, color, size, cart)) {
      if (product) {
        openProductModal(product, color, size);
      }
      return;
    }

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

    const resolvedVariant = resolveVariantRecord(product, color, size, cart);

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
          price: meta?.price ?? resolvedVariant.price,
          ...(meta?.image ? { image: meta.image } : {}),
        },
      ];
    });
    toast.success(`${product.name[language]} · ${t.productModal.addToBag}`);
    launchFlyToCart(productId, meta);
  };

  const handleQuickAdd = (product: Product, flyMeta?: AddToCartFlyMeta) => {
    const bestVariant = pickInitialAvailableVariant(product, undefined, undefined, cart);
    if (!isVariantAvailable(product, bestVariant.color, bestVariant.size, cart)) {
      openProductModal(product, bestVariant.color, bestVariant.size);
      return;
    }
    handleAddToCart(product.id, bestVariant.color, bestVariant.size, flyMeta);
  };

  const handleStoreQuickAdd = (
    product: Product,
    color: string,
    size: string,
    flyMeta?: AddToCartFlyMeta
  ) => {
    const targetColor = color || product.colors[0] || 'Standard';
    const targetSize = size || product.sizes[0] || 'One Size';
    if (!isVariantAvailable(product, targetColor, targetSize, cart)) {
      openProductModal(product, targetColor, targetSize);
      return;
    }
    handleAddToCart(product.id, targetColor, targetSize, flyMeta);
  };

  const handleUpdateQty = (
    productId: string,
    color: string,
    size: string,
    delta: number
  ) => {
    setCart((prev) =>
      updateCartItemQuantityBounded({
        cart: prev,
        products,
        productId,
        color,
        size,
        delta,
      })
    );
  };

  const handleRemoveCartItem = (
    productId: string,
    color: string,
    size: string
  ): boolean => {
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
    return true;
  };

  const handleSaveBagItemToFavorites = (item: CartItem): boolean => {
    const outcome = saveBagItemToFavorites({
      item,
      role: user.role,
      favorites,
      cart,
    });
    if (!outcome.allowed) {
      promptAuth(t.auth.guestActionBlocked);
      return false;
    }
    setFavorites(outcome.nextFavorites);
    setCart(outcome.nextCart);
    return true;
  };

  const handleAskMasaBeforeCheckout = () => {
    const seed = buildPreCheckoutStylingSeed({
      cart,
      catalogProducts: products,
      language,
      assistantName: assistantConfig.name,
      limit: 3,
    });
    if (seed) {
      setStylingSeed(seed);
    } else {
      setAssistantOpen(true);
    }
  };

  const handlePlaceOrder = (
    address: string,
    paymentMethod: 'card' | 'cod',
    options?: { giftWrapping?: boolean; giftNote?: string; deliveryMethod?: DeliveryMethod }
  ): Order | null => {
    if (
      !canSubmitCheckoutOrder({
        isSubmitting: isSubmittingOrderRef.current,
        cartLength: cart.length,
      })
    ) {
      return null;
    }

    isSubmittingOrderRef.current = true;
    try {
      const deliveryMethod: DeliveryMethod = options?.deliveryMethod ?? 'standard';
      const invoice = computeCheckoutInvoice({
        cart,
        products,
        address,
        deliveryMethod,
      });

      const newOrder = buildConfirmedOrder({
        cart,
        products,
        address,
        paymentMethod,
        total: invoice.finalTotal,
        subtotal: invoice.subtotal,
        discount: invoice.discount,
        deliveryFee: invoice.deliveryFee,
        deliveryMethod: invoice.deliveryMethod,
        deliveryFeeDetermined: invoice.deliveryFeeDetermined,
        taxAmount: invoice.taxAmount,
        giftWrapping: options?.giftWrapping,
        giftNote: options?.giftNote,
        customerId: user.id,
      });

      if (!newOrder) {
        return null;
      }

      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      unsettledFlightsRef.current.clear();
      setPendingArrivalCount(0);
      setFlights([]);
      setTrackedOrderId(newOrder.id);
      setSmartTrackingOrderId(newOrder.id);
      setConfirmedOrder(newOrder);
      return newOrder;
    } finally {
      window.setTimeout(() => {
        isSubmittingOrderRef.current = false;
      }, 400);
    }
  };

  const handleOwnerOrderAction = useCallback(
    (orderId: string, action: OwnerOrderAction) => {
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? applyOwnerOrderAction(ord, action) : ord))
      );
      toast.success(t.purchases.tracking.title);
    },
    [t.purchases.tracking.title]
  );

  const handleCustomerCompleteOrder = useCallback(
    (orderId: string) => {
      setOrders((prev) =>
        prev.map((ord) =>
          ord.id === orderId && canCustomerCompleteOrder(ord)
            ? completeCustomerOrder(ord)
            : ord
        )
      );
      toast.success(t.purchases.tracking.completeOrderSuccessToast);
    },
    [t.purchases.tracking.completeOrderSuccessToast]
  );

  const handleConfirmOrderArrival = useCallback(
    (orderId: string): boolean => {
      const target = orders.find((ord) => ord.id === orderId);
      if (!target || !canCustomerConfirmArrival(target)) {
        return false;
      }
      setOrders((prev) =>
        prev.map((ord) =>
          ord.id === orderId ? confirmCustomerOrderArrival(ord) : ord
        )
      );
      toast.success(t.purchases.tracking.completeOrderSuccessToast);
      return true;
    },
    [orders, t.purchases.tracking.completeOrderSuccessToast]
  );

  const handleDismissArrivalKey = useCallback((key: string) => {
    setDismissedArrivalKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  const eligibleActiveOrders = useMemo(
    () => getEligibleActiveOrders(orders, user),
    [orders, user]
  );
  const showFloatingTrackButton = eligibleActiveOrders.length > 0;
  const anyOrderInTransit = eligibleActiveOrders.some((o) => o.status === 'shipped');

  const modalTrackingOrders = useMemo(() => {
    if (!smartTrackingOrderId) return eligibleActiveOrders;
    const existsInActive = eligibleActiveOrders.some((o) => o.id === smartTrackingOrderId);
    if (existsInActive) return eligibleActiveOrders;
    const requestedOrder = orders.find((o) => o.id === smartTrackingOrderId);
    return requestedOrder ? [requestedOrder, ...eligibleActiveOrders] : eligibleActiveOrders;
  }, [eligibleActiveOrders, orders, smartTrackingOrderId]);

  const handleOpenSmartTracking = useCallback(
    (orderId?: string, originEl?: HTMLElement | null) => {
      const targetId = orderId ?? eligibleActiveOrders[0]?.id ?? null;
      if (!targetId) return;
      const sourceEl = originEl ?? floatingTrackBtnRef.current;
      if (sourceEl) {
        const rect = sourceEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setTrackingOriginRect({
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          });
        } else {
          setTrackingOriginRect(null);
        }
      } else {
        setTrackingOriginRect(null);
      }
      setSmartTrackingOrderId(targetId);
      setSmartTrackingOpen(true);
    },
    [eligibleActiveOrders]
  );

  const handleSelectAccount = (nextUser: UserAccount) => {
    setUser(nextUser);
    setAuthBlockedNotice(undefined);
    if (!canUserAddRilzVideo(nextUser.role)) {
      setAddRilzVideoOpen(false);
    }
    if (activeView === 'create-store' && nextUser.role !== 'admin') {
      return;
    }
    setActiveView(getDefaultViewForRole(nextUser.role));
  };

  const handleAddCustomReel = useCallback(
    (newReel: RilzVideoReel) => {
      if (!canUserAddRilzVideo(user.role)) return;
      setCustomReels((prev) => [newReel, ...prev]);
    },
    [user.role]
  );

  const handleOpenAddRilzVideo = useCallback(() => {
    if (!canUserAddRilzVideo(user.role)) return;
    setActiveView('rilz');
    setAddRilzVideoOpen(true);
  }, [user.role]);

  const handlePublishStore = (newStore: Store, newProducts: Product[]) => {
    setStores((prev) => [newStore, ...prev]);
    setProducts((prev) => [...newProducts, ...prev]);
    setStoreRailConfigs((prev) => ({
      ...prev,
      [newStore.id]: buildDefaultStoreRailItems(newStore.id, newProducts),
    }));
    setSelectedOwnerStoreId(newStore.id);
    setUser((prev) =>
      prev.role === 'store_owner' ? { ...prev, ownedStoreId: newStore.id } : prev
    );
    toast.success(`${newStore.name[language]} · ${t.adminDashboard.publishedBadge}`);
  };

  const handleSaveStoreRail = useCallback(
    (storeId: string, nextItems: StoreAtelierRailItem[]) => {
      const normalized = normalizeStoreRailItems(storeId, nextItems, products);
      setStoreRailConfigs((prev) => ({
        ...prev,
        [storeId]: normalized,
      }));
      toast.success(t.ownerDashboard.railSavedToast);
    },
    [products, t.ownerDashboard.railSavedToast]
  );

  const handleUpdateOwnerProduct = useCallback(
    (
      productId: string,
      updates: { price: number; stock: number; status?: ProductPublishStatus }
    ) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextVariants = p.variants
            ? updates.stock === 0
              ? p.variants.map((v) => ({ ...v, stock: 0 }))
              : p.variants.every((v) => v.stock === 0)
              ? p.variants.map((v, idx) => (idx === 0 ? { ...v, stock: updates.stock } : v))
              : p.variants
            : undefined;
          return {
            ...p,
            price: updates.price,
            stock: updates.stock,
            ...(updates.status ? { status: updates.status } : {}),
            ...(nextVariants ? { variants: nextVariants } : {}),
          };
        })
      );
    },
    []
  );

  const handleApproveStore = (storeId: string) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, status: 'published' } : s))
    );
  };

  const handleSelectWomensSubTab = (tab: WomensSubTab) => {
    setWomensFilters((prev) => ({ ...prev, subTab: tab }));
  };

  const handleNavigateRecommendedCategory = useCallback(
    (category: 'hijabs' | 'shoes' | 'bags') => {
      if (category === 'hijabs') {
        setWomensFilters((prev) => ({
          ...prev,
          subTab: 'hijabs',
          hijabType: 'all',
          materialIds: [],
        }));
        setActiveView('womens');
      } else {
        setAccessoriesFilters((prev) => ({
          ...prev,
          subTab: category,
          shoeType: 'all',
          bagType: 'all',
          materialIds: [],
          soleMaterialId: 'all',
          size: 'all',
        }));
        setActiveView('accessories');
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [prefersReducedMotion]
  );

  // Publicly visible catalog excludes owner-saved drafts
  const publicProducts = useMemo(
    () => products.filter(isProductPubliclyVisible),
    [products]
  );

  // Filtered home feed respects search query when entered
  const homeFeedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return publicProducts;
    return publicProducts.filter((p) =>
      `${p.name.en} ${p.name.fr} ${p.name.ar} ${p.storeName} ${p.material.en}`
        .toLowerCase()
        .includes(q)
    );
  }, [publicProducts, searchQuery]);

  const ownedStores = useMemo(() => {
    const matched = stores.filter(
      (s) =>
        s.id === user.ownedStoreId ||
        (Boolean(user.email) && s.ownerEmail === user.email) ||
        !SEED_STORES.some((seed) => seed.id === s.id)
    );
    return matched.length > 0 ? matched : stores.slice(0, 1);
  }, [stores, user.ownedStoreId, user.email]);

  const ownerStore =
    ownedStores.find((s) => s.id === selectedOwnerStoreId) ||
    ownedStores.find((s) => s.id === user.ownedStoreId) ||
    ownedStores[0] ||
    stores[0];

  const catalogSummary = useMemo(
    () =>
      publicProducts
        .slice(0, 8)
        .map((p) => `${p.name[language]} ($${p.price}, ${p.storeName})`)
        .join('; '),
    [publicProducts, language]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-text-primary)]">
      <Toaster theme={theme} position="top-center" />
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
        products={publicProducts}
        stores={stores}
        onSelectProduct={(p) => openProductModal(p)}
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
              <div className="space-y-7">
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
                  products={publicProducts}
                  favorites={favorites}
                  canInteract={canPerformProtectedAction(user.role)}
                  onToggleFavorite={handleToggleFavorite}
                  onAddToCart={handleAddToCart}
                  onOpenProductDetail={(p) => openProductModal(p)}
                />

                {/* Horizontal Stores Strip — Live Store Carousel & Fly-to-Center Preview */}
                <HorizontalStoresStrip
                  stores={stores}
                  products={publicProducts}
                  language={language}
                  t={t}
                  reducedMotion={prefersReducedMotion}
                  onOpenFullStorefront={handleOpenStorefront}
                  onSelectProduct={(p) => openProductModal(p)}
                />

                {/* Multi-Store Marketplace Product Feed */}
                <section className="space-y-5 pt-4 border-t border-[var(--color-border-subtle)]">
                  <AtelierSectionHeader
                    title={t.home.marketplaceTitle}
                    subtitle={t.home.marketplaceSubtitle}
                    className="px-1"
                    action={
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setActiveView('stores')}
                        className="h-9 px-5 text-xs font-semibold hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)]"
                      >
                        {t.home.viewAllStores}
                      </Button>
                    }
                  />

                  <AtelierStaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-1">
                    {homeFeedProducts.map((product, index) => (
                      <AtelierStaggerItem key={product.id} index={index}>
                        <ProductCard
                          product={product}
                          language={language}
                          t={t}
                          isFavorite={favorites.includes(product.id)}
                          onToggleFavorite={handleToggleFavorite}
                          onQuickAdd={handleQuickAdd}
                          onOpenDetail={(p, origin) =>
                            openProductModal(p, undefined, undefined, origin)
                          }
                          cardScope="home"
                        />
                      </AtelierStaggerItem>
                    ))}
                  </AtelierStaggerGrid>
                </section>

                {/* Featured Category Ateliers: Hijabs, Shoes & Bags Recommendations */}
                <HomepageCategoryStoreRecommendations
                  stores={stores}
                  products={publicProducts}
                  language={language}
                  t={t}
                  onOpenStorefront={handleOpenStorefront}
                  onNavigateCategory={handleNavigateRecommendedCategory}
                />
              </div>
            )}

            {activeView === 'womens' && (
              <WomensSection
                t={t}
                language={language}
                products={publicProducts}
                filters={womensFilters}
                onChangeFilters={setWomensFilters}
                searchQuery={searchQuery}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onQuickAdd={handleQuickAdd}
                onOpenDetail={(p, origin) =>
                  openProductModal(p, undefined, undefined, origin)
                }
              />
            )}

            {activeView === 'accessories' && (
              <AccessoriesSection
                t={t}
                language={language}
                products={publicProducts}
                stores={stores}
                filters={accessoriesFilters}
                onChangeFilters={setAccessoriesFilters}
                searchQuery={searchQuery}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                onQuickAdd={handleQuickAdd}
                onOpenDetail={(p, origin) =>
                  openProductModal(p, undefined, undefined, origin)
                }
              />
            )}

            {activeView === 'stores' && (
              <StoresSection
                t={t}
                language={language}
                stores={stores}
                products={publicProducts}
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
                ownedStores={ownedStores}
                onSelectOwnerStore={setSelectedOwnerStoreId}
                products={products}
                orders={orders}
                storeRailConfig={storeRailConfigs[ownerStore.id] ?? ownerStore.atelierRail}
                reducedMotion={prefersReducedMotion}
                onGoToCreateStore={() => setActiveView('create-store')}
                onOpenStorefront={handleOpenStorefront}
                onOpenAddRilzVideo={
                  canUserAddRilzVideo(user.role) ? handleOpenAddRilzVideo : undefined
                }
                onOwnerOrderAction={handleOwnerOrderAction}
                onSaveStoreRail={handleSaveStoreRail}
                onUpdateProductSpecs={handleUpdateOwnerProduct}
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
                products={publicProducts}
                favorites={favorites}
                onRemoveFavorite={handleToggleFavorite}
                onAddToCart={handleQuickAdd}
                onOpenDetail={(p, origin) =>
                  openProductModal(p, undefined, undefined, origin)
                }
                onBrowseWomens={() => {
                  handleSelectWomensSubTab('all');
                  setActiveView('womens');
                }}
              />
            )}

            {activeView === 'rilz' && (
              <RilzVideosView
                t={t}
                language={language}
                stores={stores}
                products={publicProducts}
                user={user}
                reducedMotion={prefersReducedMotion}
                customReels={customReels}
                ownerStore={ownerStore}
                followedStoreIds={followedStoreIds}
                likedReelIds={likedReelIds}
                savedReelIds={savedReelIds}
                commentsByReelId={reelCommentsById}
                addModalOpen={addRilzVideoOpen}
                onSetAddModalOpen={setAddRilzVideoOpen}
                onAddCustomReel={handleAddCustomReel}
                onToggleFollowStore={(storeId) =>
                  setFollowedStoreIds((prev) => toggleIdInList(prev, storeId))
                }
                onToggleLikeReel={(reelId) =>
                  setLikedReelIds((prev) => toggleIdInList(prev, reelId))
                }
                onToggleSaveReel={(reelId) =>
                  setSavedReelIds((prev) => toggleIdInList(prev, reelId))
                }
                onAddReelComment={(reelId, comment) =>
                  setReelCommentsById((prev) => ({
                    ...prev,
                    [reelId]: [comment, ...(prev[reelId] ?? [])],
                  }))
                }
                onOpenProduct={(p) => openProductModal(p)}
                onOpenStore={(s, originEl) => handleOpenStorefront(s, originEl)}
              />
            )}

            {activeView === 'purchases' && (
              <PurchasesView
                t={t}
                language={language}
                products={products}
                stores={stores}
                cart={cart}
                favorites={favorites}
                orders={orders}
                user={user}
                reducedMotion={prefersReducedMotion}
                trackedOrderId={trackedOrderId}
                onSelectTrackedOrder={setTrackedOrderId}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={handleRemoveCartItem}
                onSaveToFavorites={handleSaveBagItemToFavorites}
                onPlaceOrder={handlePlaceOrder}
                onCompleteOrder={handleCustomerCompleteOrder}
                onAskMasaBeforeCheckout={handleAskMasaBeforeCheckout}
                onBrowseCollections={() => {
                  handleSelectWomensSubTab('all');
                  setActiveView('womens');
                }}
                onOpenProductDetail={(p, c, s) => openProductModal(p, c, s)}
                onOpenSmartTracking={(orderId) =>
                  handleOpenSmartTracking(orderId, floatingTrackBtnRef.current)
                }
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
        hasFloatingTrackButton={showFloatingTrackButton}
        navRef={bottomNavRef}
      />

      {/* Signature Floating Order Tracking Location Pin CTA */}
      <FloatingOrderTrackButton
        visible={showFloatingTrackButton}
        activeOrderCount={eligibleActiveOrders.length}
        inTransit={anyOrderInTransit}
        isModalOpen={smartTrackingOpen}
        reducedMotion={prefersReducedMotion}
        isRtl={getTextDirection(language) === 'rtl'}
        t={t}
        navRef={bottomNavRef}
        buttonRef={floatingTrackBtnRef}
        onOpen={() => handleOpenSmartTracking(undefined, floatingTrackBtnRef.current)}
      />

      {/* Luxury Burgundy Atelier Scroll-to-Top Capsule */}
      <AtelierScrollTopCapsule
        language={language}
        activeView={activeView}
        label={t.bottomBar.scrollToTop}
        hasExternalModalOpen={
          settingsOpen ||
          authModalOpen ||
          Boolean(selectedProduct) ||
          Boolean(selectedStore) ||
          Boolean(confirmedOrder) ||
          Boolean(smartTrackingOpen)
        }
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
        key={selectedProduct ? 'active-product-detail' : 'idle-product-detail'}
        product={selectedProduct}
        store={stores.find((s) => s.id === selectedProduct?.storeId)}
        catalogProducts={products}
        cart={cart}
        language={language}
        t={t}
        isFavorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        user={user}
        restockSubscriptions={restockSubscriptions}
        reducedMotion={prefersReducedMotion}
        initialColor={selectedProductVariant?.color}
        initialSize={selectedProductVariant?.size}
        originHandle={selectedProductOrigin}
        externalCloseSignal={productCloseSignal}
        onPhaseChange={(phase) => {
          expansionPhaseRef.current = phase;
        }}
        onClose={handleCloseProductModal}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
        onOpenStore={(s) => handleOpenStorefront(s)}
        onRegisterRestock={handleRegisterRestock}
        onPromptSignIn={() => promptAuth()}
        onSwitchProduct={(nextProduct, color, size) =>
          switchProductInModal(nextProduct, color, size)
        }
        customerFitProfile={customerFitProfile}
        sessionFitProfile={sessionFitProfile}
        onSaveFitProfile={(nextProfile) => {
          if (nextProfile.consentSaved) {
            setCustomerFitProfile(nextProfile);
            setSessionFitProfile(nextProfile);
          } else {
            setCustomerFitProfile(null);
            setSessionFitProfile(nextProfile);
          }
        }}
        onUpdateSessionFitProfile={(nextProfile) => {
          setCustomerFitProfile(null);
          setSessionFitProfile(nextProfile);
        }}
        onClearFitProfile={() => {
          setCustomerFitProfile(null);
          setSessionFitProfile(null);
        }}
      />

      <StorefrontModal
        store={selectedStore}
        products={publicProducts}
        storeRailConfig={
          selectedStore
            ? (storeRailConfigs[selectedStore.id] ?? selectedStore.atelierRail)
            : undefined
        }
        orders={orders}
        cart={cart}
        language={language}
        t={t}
        favorites={favorites}
        reducedMotion={prefersReducedMotion}
        originRect={selectedStoreOrigin}
        hasProductModalOpen={Boolean(selectedProduct)}
        onClose={handleCloseStorefront}
        onToggleFavorite={handleToggleFavorite}
        onQuickAdd={handleQuickAdd}
        onQuickAddVariant={handleStoreQuickAdd}
        onOpenDetail={(p, initialColor, initialSize, origin) =>
          openProductModal(p, initialColor, initialSize, origin)
        }
        onProductInteraction={handleHeroLookbookInteract}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        t={t}
        theme={theme}
        onChangeTheme={(nextTheme) => {
          setTheme(nextTheme);
          toast.success(
            nextTheme === 'dark' ? t.settings.nightMode : t.settings.dayMode
          );
        }}
        language={language}
        onChangeLanguage={(nextLang) => {
          setLanguage(nextLang);
          toast.success(TRANSLATIONS[nextLang].settings.languageTitle);
        }}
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

      <OrderConfirmationModal
        order={confirmedOrder}
        language={language}
        t={t}
        reducedMotion={prefersReducedMotion}
        onTrackOrder={(orderId) => {
          setConfirmedOrder(null);
          setTrackedOrderId(orderId);
          handleOpenSmartTracking(orderId, floatingTrackBtnRef.current);
        }}
        onStylePiece={(order, item) => {
          const seed = buildStylingSessionSeed({
            orderId: order.id,
            purchasedItem: item,
            catalogProducts: products,
            language,
            assistantName: assistantConfig.name,
            limit: 3,
          });
          setConfirmedOrder(null);
          setStylingSeed(seed);
        }}
        onReturnToAtelier={() => {
          setConfirmedOrder(null);
          setActiveView('home');
          if (typeof window !== 'undefined') {
            window.scrollTo({
              top: 0,
              behavior: prefersReducedMotion ? 'auto' : 'smooth',
            });
          }
        }}
        onDismiss={() => setConfirmedOrder(null)}
      />

      <SmartOrderTrackingModal
        open={smartTrackingOpen}
        orders={modalTrackingOrders}
        selectedOrderId={smartTrackingOrderId}
        onSelectOrderId={setSmartTrackingOrderId}
        stores={stores}
        user={user}
        language={language}
        t={t}
        reducedMotion={prefersReducedMotion}
        anchorButtonRef={floatingTrackBtnRef}
        originRect={trackingOriginRect}
        dismissedArrivalKeys={dismissedArrivalKeys}
        onDismissArrivalKey={handleDismissArrivalKey}
        onCompleteOrder={handleCustomerCompleteOrder}
        onConfirmOrderArrival={handleConfirmOrderArrival}
        onClose={() => setSmartTrackingOpen(false)}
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
          settingsOpen ||
          authModalOpen ||
          Boolean(selectedProduct) ||
          Boolean(selectedStore) ||
          Boolean(confirmedOrder) ||
          Boolean(smartTrackingOpen)
        }
        heroInteractiveActive={heroInteractiveActive}
        stylingSeed={stylingSeed}
        onConsumeStylingSeed={() => setStylingSeed(null)}
        onSelectProduct={(p) => {
          setAssistantOpen(false);
          openProductModal(p);
        }}
      />
    </div>
  );
}

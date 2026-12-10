'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { ArrowLeft, Search, Settings, Store as StoreIcon, X } from 'lucide-react';
import type {
  MainView,
  Product,
  Store,
  UserRole,
  WomensSubTab,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { getTopNavItemsForRole, searchMarketplace } from '@/lib/catalog-logic';
import {
  buildPillLiftKeyframes,
  getActiveTopNavKey,
  resolvePillTransitionPlan,
  TOP_NAV_PILL_LIFT_TRANSITION,
  TOP_NAV_PILL_SPRING,
} from '@/lib/top-nav-pill';
import { HeaderScrollThread } from './HeaderScrollThread';

interface TopNavBarProps {
  t: Translations;
  language: 'en' | 'fr' | 'ar';
  activeView: MainView;
  onNavigate: (view: MainView) => void;
  womensSubTab: WomensSubTab;
  onSelectWomensSubTab: (tab: WomensSubTab) => void;
  role: UserRole;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSettings: () => void;
  products: Product[];
  stores: Store[];
  onSelectProduct: (product: Product) => void;
  onSelectStore: (store: Store) => void;
}

export function TopNavBar({
  t,
  language,
  activeView,
  onNavigate,
  womensSubTab,
  onSelectWomensSubTab,
  role,
  searchQuery,
  onSearchChange,
  onOpenSettings,
  products,
  stores,
  onSelectProduct,
  onSelectStore,
}: TopNavBarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const navItems = getTopNavItemsForRole(role);
  const inWomensMode = activeView === 'womens';
  const activeKey = getActiveTopNavKey(activeView, womensSubTab, navItems);

  const headerCapsuleRef = useRef<HTMLDivElement | null>(null);
  const navListRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const displayedKeyRef = useRef<string | null>(null);
  const layoutSignatureRef = useRef<string>('');
  const isAnimatingRef = useRef<boolean>(false);
  const animGenRef = useRef<number>(0);
  const activeAnimsRef = useRef<Array<{ stop: () => void }>>([]);

  const pillX = useMotionValue(0);
  const pillWidth = useMotionValue(0);
  const pillTop = useMotionValue(0);
  const pillHeight = useMotionValue(0);
  const pillOpacity = useMotionValue(0);
  const pillLiftY = useMotionValue(0);
  const pillLiftScale = useMotionValue(1);
  const pillShadow = useTransform(
    pillLiftScale,
    [1, 1.05],
    ['0 2px 8px rgba(38, 26, 30, 0.08)', '0 8px 18px rgba(38, 26, 30, 0.15)']
  );

  const setTabButtonRef = useCallback(
    (key: string) => (el: HTMLButtonElement | null) => {
      if (el) {
        tabButtonRefs.current[key] = el;
      } else {
        delete tabButtonRefs.current[key];
      }
    },
    []
  );

  const stopActiveAnimations = useCallback(() => {
    activeAnimsRef.current.forEach((ctrl) => ctrl.stop());
    activeAnimsRef.current = [];
  }, []);

  const syncPillImmediate = useCallback((key: string | null) => {
    animGenRef.current += 1;
    isAnimatingRef.current = false;
    stopActiveAnimations();

    if (!key) {
      pillOpacity.jump(0);
      pillLiftY.jump(0);
      pillLiftScale.jump(1);
      return;
    }
    const targetEl = tabButtonRefs.current[key];
    if (!targetEl) return;
    pillX.jump(targetEl.offsetLeft);
    pillWidth.jump(targetEl.offsetWidth);
    pillTop.jump(targetEl.offsetTop);
    pillHeight.jump(targetEl.offsetHeight);
    pillOpacity.jump(1);
    pillLiftY.jump(0);
    pillLiftScale.jump(1);
  }, [
    pillHeight,
    pillLiftScale,
    pillLiftY,
    pillOpacity,
    pillTop,
    pillWidth,
    pillX,
    stopActiveAnimations,
  ]);

  useLayoutEffect(() => {
    const layoutSignature = `${language}:${role}:${inWomensMode}`;
    const previousKey = displayedKeyRef.current;
    const previousSignature = layoutSignatureRef.current;

    if (
      previousKey === activeKey &&
      previousSignature === layoutSignature &&
      (!prefersReducedMotion || !isAnimatingRef.current)
    ) {
      return;
    }

    displayedKeyRef.current = activeKey;
    layoutSignatureRef.current = layoutSignature;

    if (!activeKey) {
      if (prefersReducedMotion) {
        syncPillImmediate(null);
      } else {
        animGenRef.current += 1;
        const gen = animGenRef.current;
        isAnimatingRef.current = false;
        stopActiveAnimations();
        const fadeOut = animate(pillOpacity, 0, { duration: 0.14 });
        activeAnimsRef.current = [fadeOut];
        void fadeOut.then(() => {
          if (animGenRef.current === gen) {
            activeAnimsRef.current = [];
          }
        });
      }
      return;
    }

    const targetEl = tabButtonRefs.current[activeKey];
    if (!targetEl) return;

    const { shouldAnimateSlide, shouldLift } = resolvePillTransitionPlan({
      previousKey,
      nextKey: activeKey,
      reducedMotion: prefersReducedMotion,
    });

    if (!shouldAnimateSlide) {
      syncPillImmediate(activeKey);
      if (previousKey && previousKey !== activeKey && typeof targetEl.scrollIntoView === 'function') {
        targetEl.scrollIntoView({
          behavior: 'auto',
          block: 'nearest',
          inline: 'nearest',
        });
      }
      return;
    }

    animGenRef.current += 1;
    const gen = animGenRef.current;
    isAnimatingRef.current = true;

    const anims = [
      animate(pillX, targetEl.offsetLeft, TOP_NAV_PILL_SPRING),
      animate(pillWidth, targetEl.offsetWidth, TOP_NAV_PILL_SPRING),
      animate(pillTop, targetEl.offsetTop, TOP_NAV_PILL_SPRING),
      animate(pillHeight, targetEl.offsetHeight, TOP_NAV_PILL_SPRING),
      animate(pillOpacity, 1, { duration: 0.14 }),
    ];

    if (shouldLift) {
      const liftKeyframes = buildPillLiftKeyframes(pillLiftY.get(), pillLiftScale.get());
      anims.push(
        animate(pillLiftY, liftKeyframes.y, TOP_NAV_PILL_LIFT_TRANSITION),
        animate(pillLiftScale, liftKeyframes.scale, TOP_NAV_PILL_LIFT_TRANSITION)
      );
    }

    activeAnimsRef.current = anims;

    if (typeof targetEl.scrollIntoView === 'function') {
      targetEl.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }

    void Promise.all(anims.map((ctrl) => Promise.resolve(ctrl))).then(() => {
      if (animGenRef.current === gen) {
        isAnimatingRef.current = false;
        activeAnimsRef.current = [];
      }
    });
  }, [
    activeKey,
    inWomensMode,
    language,
    role,
    prefersReducedMotion,
    pillHeight,
    pillLiftScale,
    pillLiftY,
    pillOpacity,
    pillTop,
    pillWidth,
    pillX,
    stopActiveAnimations,
    syncPillImmediate,
  ]);

  useEffect(() => {
    return () => {
      stopActiveAnimations();
    };
  }, [stopActiveAnimations]);

  useEffect(() => {
    const listEl = navListRef.current;
    if (!listEl) return;

    const realign = () => {
      if (isAnimatingRef.current) return;
      syncPillImmediate(displayedKeyRef.current);
    };

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(realign);
      observer.observe(listEl);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(realign).catch(() => {});
    }

    window.addEventListener('resize', realign);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', realign);
    };
  }, [syncPillImmediate]);

  const womensOptions: Array<{ id: WomensSubTab; label: string }> = [
    { id: 'all', label: t.womensNav.womens },
    { id: 'dresses', label: t.womensNav.dresses },
    { id: 'abayas', label: t.womensNav.abayas },
    { id: 'hijabs', label: t.womensNav.hijabs },
    { id: 'casual', label: t.womensNav.casual },
    { id: 'evening', label: t.womensNav.evening },
    { id: 'categories', label: t.womensNav.categories },
  ];

  const liveSearch = searchQuery.trim()
    ? searchMarketplace(products, stores, searchQuery)
    : { products: [], stores: [] };

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-[1380px] px-3 sm:px-6">
      <div
        ref={headerCapsuleRef}
        className="relative flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 rounded-[28px] lg:rounded-full bg-[var(--color-nav)] backdrop-blur-md border border-[var(--color-border)] px-3.5 sm:px-5 py-2 shadow-[var(--shadow-md)]"
      >
        <HeaderScrollThread
          containerRef={headerCapsuleRef}
          language={language}
          activeView={activeView}
          role={role}
        />
        {/* Brand Wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl font-bold tracking-tight text-[var(--color-text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] rounded-full px-1.5"
          >
            RILZ
          </button>

          {/* Passive invisible anchor reserving balanced space beside RILZ logo for the single global companion */}
          <span
            data-assistant-anchor="logo"
            aria-hidden="true"
            className="inline-block w-[46px] sm:w-[58px] h-[38px] shrink-0 pointer-events-none"
          />
        </div>

        {/* Navigation Links: switches to Women's Top Bar options when Women's is active */}
        <nav
          aria-label="Primary Navigation"
          className="flex items-center overflow-x-auto max-w-full py-1 -my-0.5 no-scrollbar"
        >
          <div
            ref={navListRef}
            className="relative flex items-center gap-1 w-max"
          >
            {/* Single continuous sliding & raised spring pill indicator */}
            <motion.span
              aria-hidden="true"
              data-testid="top-nav-active-pill"
              style={{
                left: 0,
                top: pillTop,
                width: pillWidth,
                height: pillHeight,
                x: pillX,
                opacity: pillOpacity,
                willChange: 'transform, width, opacity',
              }}
              className="pointer-events-none absolute z-[1]"
            >
              <motion.span
                style={{
                  y: pillLiftY,
                  scale: pillLiftScale,
                  boxShadow: pillShadow,
                  willChange: 'transform, box-shadow',
                }}
                className="block h-full w-full rounded-full bg-[var(--color-selected)] ring-1 ring-[var(--color-border)]/70"
              />
            </motion.span>

            {inWomensMode ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  aria-label={t.nav.backToMain}
                  className="relative z-[2] inline-flex items-center gap-1 rounded-full bg-[var(--color-button-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-button-secondary-text)] hover:bg-[var(--color-button-secondary-hover)] hover:text-[var(--color-ink-on-pink)] transition-colors whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  {t.nav.home}
                </button>
                {womensOptions.map((opt) => {
                  const key = `womens:${opt.id}`;
                  const isSelected = womensSubTab === opt.id;
                  return (
                    <button
                      key={opt.id}
                      ref={setTabButtonRef(key)}
                      type="button"
                      aria-current={isSelected ? 'page' : undefined}
                      onClick={() => onSelectWomensSubTab(opt.id)}
                      className={`relative z-[2] rounded-full px-2.5 xl:px-3 py-1.5 text-xs xl:text-[13px] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                        isSelected
                          ? 'text-[var(--color-ink-on-pink)]'
                          : 'text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                      }`}
                    >
                      <span className="inline-grid items-center justify-items-center">
                        <span
                          aria-hidden="true"
                          className="col-start-1 row-start-1 font-semibold invisible select-none"
                        >
                          {opt.label}
                        </span>
                        <span
                          className={`col-start-1 row-start-1 ${
                            isSelected ? 'font-semibold' : 'font-medium'
                          }`}
                        >
                          {opt.label}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </>
            ) : (
              navItems.map((item) => {
                const key = `main:${item.id}`;
                const isSelected = activeView === item.id;
                const label = t.nav[item.translationKey];
                return (
                  <button
                    key={item.id}
                    ref={setTabButtonRef(key)}
                    type="button"
                    data-guide-target={`nav-${item.id}`}
                    aria-current={isSelected ? 'page' : undefined}
                    onClick={() => {
                      if (item.id === 'womens') {
                        onSelectWomensSubTab('all');
                      }
                      onNavigate(item.id);
                    }}
                    className={`relative z-[2] rounded-full px-2.5 xl:px-3 py-1.5 text-xs xl:text-[13px] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                      isSelected
                        ? 'text-[var(--color-ink-on-pink)]'
                        : 'text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                    }`}
                  >
                    <span className="inline-grid items-center justify-items-center">
                      <span
                        aria-hidden="true"
                        className="col-start-1 row-start-1 font-semibold invisible select-none"
                      >
                        {label}
                      </span>
                      <span
                        className={`col-start-1 row-start-1 ${
                          isSelected ? 'font-semibold' : 'font-medium'
                        }`}
                      >
                        {label}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </nav>

        {/* Same-row Search Bar + Settings Button to the right */}
        <div className="relative flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <div className="relative flex-1 sm:w-52 lg:w-56">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              aria-label={t.nav.searchPlaceholder}
              className="w-full rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] ps-8 pe-7 py-1.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-2 focus:outline-[var(--color-focus-ring)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t.common.close}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Instant Search Results Dropdown */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute top-full mt-2 inset-x-0 min-w-[280px] rounded-[24px] bg-[var(--color-surface-elevated)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] p-3 z-50 max-h-80 overflow-y-auto">
                <p className="text-[11px] font-semibold text-[var(--color-text-muted)] px-2 pb-1.5">
                  {t.common.searchResultsFor} &ldquo;{searchQuery}&rdquo;
                </p>

                {liveSearch.stores.length === 0 && liveSearch.products.length === 0 ? (
                  <p className="text-xs text-[var(--color-text-muted)] px-2 py-2">
                    {t.common.noSearchResults}
                  </p>
                ) : (
                  <div className="space-y-1">
                    {liveSearch.stores.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onMouseDown={() => onSelectStore(s)}
                        className="w-full flex items-center gap-2 rounded-full px-3 py-1.5 text-start text-xs hover:bg-[var(--color-hover)] transition-colors"
                      >
                        <StoreIcon className="w-3.5 h-3.5 text-[var(--color-text-accent)] shrink-0" />
                        <span className="font-semibold text-[var(--color-text-primary)] truncate">
                          {s.name[language]}
                        </span>
                      </button>
                    ))}
                    {liveSearch.products.slice(0, 5).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onMouseDown={() => onSelectProduct(p)}
                        className="w-full flex items-center justify-between gap-2 rounded-full px-3 py-1.5 text-start text-xs hover:bg-[var(--color-hover)] transition-colors"
                      >
                        <span className="font-medium text-[var(--color-text-primary)] truncate">
                          {p.name[language]}
                        </span>
                        <span className="font-semibold tabular-nums text-[var(--color-text-secondary)] shrink-0">
                          ${p.price}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            data-guide-target="nav-settings"
            onClick={onOpenSettings}
            aria-label={t.nav.settings}
            title={t.nav.settings}
            className="group inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[var(--color-brand-secondary-soft)] hover:border-[var(--color-brand-secondary)]/75 active:scale-95 motion-reduce:active:scale-100 transition-[background-color,border-color,transform] duration-200 ease-out shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <Settings
              className="w-[17px] h-[17px] text-[var(--color-brand-secondary)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[24deg] motion-reduce:group-hover:rotate-0"
              strokeWidth={1.9}
              fill="none"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </header>
  );
}

'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react';
import { Heart, PlayCircle, ShoppingBag, User } from 'lucide-react';
import type { MainView, UserAccount } from '@/lib/types';
import type { Translations } from '@/lib/i18n';

interface BottomNavBarProps {
  t: Translations;
  activeView: MainView;
  onNavigate: (view: MainView) => void;
  favoritesCount: number;
  cartCount: number;
  user: UserAccount | null;
  cartIconRef?: React.RefObject<HTMLSpanElement | null>;
  cartArriveTick?: number;
  hasFloatingTrackButton?: boolean;
  navRef?: React.RefObject<HTMLElement | null>;
}

export function BottomNavBar({
  t,
  activeView,
  onNavigate,
  favoritesCount,
  cartCount,
  user,
  cartIconRef,
  cartArriveTick = 0,
  hasFloatingTrackButton = false,
  navRef,
}: BottomNavBarProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const cartIconControls = useAnimationControls();
  const badgeControls = useAnimationControls();

  useEffect(() => {
    if (cartArriveTick <= 0) return;

    if (prefersReducedMotion) {
      badgeControls.start({
        scale: [1, 1.12, 1],
        transition: { duration: 0.2 },
      });
      return;
    }

    cartIconControls.start({
      y: [0, -6, 1, 0],
      scale: [1, 1.24, 0.96, 1],
      transition: {
        duration: 0.44,
        times: [0, 0.35, 0.72, 1],
        ease: [0.22, 1, 0.36, 1],
      },
    });

    badgeControls.start({
      scale: [1, 1.32, 0.95, 1],
      transition: {
        duration: 0.38,
        times: [0, 0.35, 0.72, 1],
        ease: [0.22, 1, 0.36, 1],
      },
    });
  }, [cartArriveTick, prefersReducedMotion, cartIconControls, badgeControls]);

  const resolvedAccountLabel =
    user && user.role !== 'guest' && user.name.trim().length > 0
      ? user.name.trim()
      : t.bottomBar.account;

  const items: Array<{
    id: MainView;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    labelFirst?: boolean;
  }> = [
    {
      id: 'favorites',
      label: t.bottomBar.favorites,
      icon: (
        <Heart
          className="w-[19px] h-[19px] shrink-0 text-[var(--color-heart)]"
          fill="none"
          strokeWidth={2}
        />
      ),
      badge: favoritesCount > 0 ? favoritesCount : undefined,
    },
    {
      id: 'rilz',
      label: t.bottomBar.rilz,
      icon: (
        <PlayCircle
          data-testid="bottom-rilz-icon"
          className="w-[19px] h-[19px] shrink-0 text-[var(--color-rilz-outline)]"
          fill="none"
          strokeWidth={2}
        />
      ),
    },
    {
      id: 'purchases',
      label: t.bottomBar.purchases,
      icon: (
        <motion.span
          ref={cartIconRef}
          animate={cartIconControls}
          data-testid="bottom-cart-icon"
          className="inline-flex items-center justify-center origin-center shrink-0"
        >
          <ShoppingBag
            className="w-[19px] h-[19px] shrink-0 text-[var(--color-bag-outline)]"
            fill="none"
            strokeWidth={2}
          />
        </motion.span>
      ),
      badge: cartCount > 0 ? cartCount : undefined,
    },
    {
      id: 'account',
      label: resolvedAccountLabel,
      labelFirst: true,
      icon: (
        <User
          className="w-[19px] h-[19px] shrink-0 text-[var(--color-user-outline)]"
          fill="none"
          strokeWidth={2}
        />
      ),
    },
  ];

  const buttonTransitionClass = prefersReducedMotion
    ? 'transition-none'
    : 'transition-[padding,gap,background-color,box-shadow,border-color] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

  const labelTransitionClass = prefersReducedMotion
    ? 'transition-none'
    : 'transition-[max-width,opacity] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

  return (
    <nav
      ref={navRef}
      aria-label="Persistent Bottom Navigation"
      className={`fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 inline-flex items-center gap-1.5 sm:gap-3 rounded-full bg-[var(--color-nav)] backdrop-blur-md border border-[var(--color-border)] px-2 sm:px-2.5 py-1.5 sm:py-2 shadow-[var(--shadow-lg)] transition-[left,max-width] duration-300 ${
        hasFloatingTrackButton
          ? 'left-[calc(50%-28px)] rtl:left-[calc(50%+28px)] sm:left-1/2 sm:rtl:left-1/2 -translate-x-1/2 max-w-[calc(100vw-76px)] sm:max-w-[calc(100vw-160px)]'
          : 'left-1/2 -translate-x-1/2 max-w-[calc(100vw-24px)]'
      }`}
    >
      {items.map((item) => {
        const active = activeView === item.id;
        const isCartItem = item.id === 'purchases';
        const isAccountItem = item.id === 'account';

        const labelBlock = (
          <span
            aria-hidden={!active}
            className={`inline-flex items-center overflow-hidden whitespace-nowrap ${labelTransitionClass} ${
              active
                ? isAccountItem
                  ? 'max-w-[116px] sm:max-w-[144px] opacity-100'
                  : 'max-w-[136px] sm:max-w-[176px] opacity-100'
                : 'max-w-0 opacity-0 pointer-events-none'
            }`}
          >
            <span
              className={
                isAccountItem
                  ? 'block max-w-[116px] sm:max-w-[144px] whitespace-nowrap overflow-hidden text-ellipsis text-[13px] font-semibold leading-none text-[var(--color-text-primary)]'
                  : 'whitespace-nowrap text-[13px] font-semibold leading-none text-[var(--color-text-primary)]'
              }
            >
              {item.label}
            </span>
            {active && typeof item.badge === 'number' && (
              <span
                data-testid={isCartItem ? 'bottom-cart-badge' : undefined}
                className="ms-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] text-[10px] font-bold tabular-nums leading-none shrink-0"
              >
                {item.badge}
              </span>
            )}
          </span>
        );

        return (
          <button
            key={item.id}
            type="button"
            data-guide-target={`bottom-${item.id}`}
            onClick={() => onNavigate(item.id)}
            aria-label={item.label}
            aria-current={active ? 'page' : undefined}
            className={`relative inline-flex items-center justify-center h-11 min-w-[44px] rounded-full shrink-0 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tracking-button-border)] ${buttonTransitionClass} ${
              active
                ? 'px-3.5 sm:px-4 gap-2 bg-[var(--color-brand-secondary-soft)] border border-[var(--color-tracking-button-border)] shadow-xs'
                : 'px-[12px] sm:px-[12.5px] gap-0 bg-[var(--color-surface-muted)] hover:bg-[var(--color-hover)] border border-[var(--color-tracking-button-border)]/55'
            }`}
          >
            {item.labelFirst ? (
              <>
                {labelBlock}
                {item.icon}
              </>
            ) : (
              <>
                {item.icon}
                {labelBlock}
              </>
            )}

            {!active && isCartItem && (
              <AnimatePresence initial={false}>
                {typeof item.badge === 'number' && (
                  <motion.span
                    key="cart-badge"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, scale: 1 }
                    }
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    data-testid="bottom-cart-badge"
                    className="pointer-events-none absolute -top-1 -end-1 inline-flex items-center justify-center"
                  >
                    <motion.span
                      animate={badgeControls}
                      className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] text-[10px] font-bold tabular-nums leading-none shadow-xs"
                    >
                      {item.badge}
                    </motion.span>
                  </motion.span>
                )}
              </AnimatePresence>
            )}

            {!active && !isCartItem && typeof item.badge === 'number' && (
              <span className="pointer-events-none absolute -top-1 -end-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] text-[10px] font-bold tabular-nums leading-none shadow-xs">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}


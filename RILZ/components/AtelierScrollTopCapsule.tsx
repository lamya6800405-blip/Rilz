'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Language, MainView } from '@/lib/types';
import {
  getScrollToTopLabel,
  performSmoothScrollToTop,
  resolveScrollTopVisibility,
} from '@/lib/scroll-to-top';

interface AtelierScrollTopCapsuleProps {
  language: Language;
  activeView?: MainView;
  hasExternalModalOpen?: boolean;
  label?: string;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  showThreshold?: number;
  hideThreshold?: number;
  placementClassName?: string;
  testId?: string;
  gradientId?: string;
  fadeDurationSec?: number;
}

const DEFAULT_SCROLL_TOP_RIM_GRADIENT_ID = 'rilz-atelier-scroll-top-rim-gradient';
const DEFAULT_PLACEMENT_CLASS =
  'fixed z-40 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-[calc(1.125rem+env(safe-area-inset-bottom,0px))] right-[calc(0.75rem+env(safe-area-inset-right,0px))] sm:right-[calc(1.25rem+env(safe-area-inset-right,0px))]';

export function AtelierScrollTopCapsule({
  language,
  activeView,
  hasExternalModalOpen = false,
  label,
  scrollContainerRef,
  showThreshold,
  hideThreshold,
  placementClassName = DEFAULT_PLACEMENT_CLASS,
  testId = 'atelier-scroll-top-btn',
  gradientId = DEFAULT_SCROLL_TOP_RIM_GRADIENT_ID,
  fadeDurationSec = 0.24,
}: AtelierScrollTopCapsuleProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const rimGradientId = gradientId;
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const rafLockRef = useRef<number | null>(null);

  const accessibleLabel = label || getScrollToTopLabel(language);

  const syncVisibility = useCallback(() => {
    if (typeof window === 'undefined') return;
    const containerEl = scrollContainerRef?.current ?? null;
    if (scrollContainerRef && !containerEl) return;

    const currentScrollY = containerEl ? containerEl.scrollTop : window.scrollY;
    const nextVisible = resolveScrollTopVisibility({
      scrollY: currentScrollY,
      currentlyVisible: visibleRef.current,
      hasExternalModalOpen,
      showThreshold,
      hideThreshold,
    });
    if (nextVisible !== visibleRef.current) {
      visibleRef.current = nextVisible;
      setVisible(nextVisible);
    }
  }, [hasExternalModalOpen, hideThreshold, scrollContainerRef, showThreshold]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const containerEl = scrollContainerRef?.current ?? null;
    const scrollTarget: EventTarget = containerEl ?? window;

    const handleScrollOrResize = () => {
      if (rafLockRef.current !== null) return;
      rafLockRef.current = window.requestAnimationFrame(() => {
        rafLockRef.current = null;
        syncVisibility();
      });
    };

    const initTimer = window.requestAnimationFrame(() => {
      syncVisibility();
    });

    scrollTarget.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(initTimer);
      if (rafLockRef.current !== null) {
        window.cancelAnimationFrame(rafLockRef.current);
        rafLockRef.current = null;
      }
      scrollTarget.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [syncVisibility, activeView, scrollContainerRef]);

  const handleClick = useCallback(() => {
    performSmoothScrollToTop({
      reducedMotion: prefersReducedMotion,
      scrollContainer: scrollContainerRef?.current ?? null,
    });
  }, [prefersReducedMotion, scrollContainerRef]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={testId}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 10, scale: 0.94 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 8, scale: 0.96 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.14 }
              : { duration: fadeDurationSec, ease: [0.16, 1, 0.3, 1] }
          }
          className={placementClassName}
        >
          <button
            type="button"
            onClick={handleClick}
            data-testid={testId}
            aria-label={accessibleLabel}
            title={accessibleLabel}
            className="group relative inline-flex items-center justify-center min-w-[76px] min-h-[44px] sm:min-w-[82px] sm:min-h-[46px] p-1 cursor-pointer focus-visible:outline-none"
          >
            <span
              className={`relative inline-flex items-center justify-center w-[68px] h-[36px] sm:w-[74px] sm:h-[40px] rounded-full overflow-hidden border border-[#430E1E] dark:border-[rgba(232,213,192,0.3)] bg-[linear-gradient(155deg,#6A2137_0%,#5B1E2D_54%,#4A1223_100%)] shadow-[0_8px_18px_-4px_rgba(52,12,24,0.38),0_3px_8px_rgba(38,26,30,0.18)] dark:shadow-[0_10px_22px_-4px_rgba(0,0,0,0.52),0_3px_8px_rgba(0,0,0,0.3)] group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[var(--color-focus-ring)] ${
                prefersReducedMotion
                  ? 'transition-none'
                  : 'transition-[transform,box-shadow,filter] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[2px] group-hover:brightness-[1.08] group-hover:shadow-[0_12px_24px_-4px_rgba(52,12,24,0.44),0_5px_12px_rgba(38,26,30,0.22)] group-active:translate-y-[0.5px] group-active:scale-[0.965] group-active:shadow-[0_5px_12px_-3px_rgba(52,12,24,0.34)]'
              }`}
            >
              <svg
                viewBox="0 0 74 40"
                className="w-full h-full block pointer-events-none select-none"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id={rimGradientId}
                    x1="6"
                    y1="3"
                    x2="68"
                    y2="37"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#E8D5C0" stopOpacity="0.88" />
                    <stop offset="24%" stopColor="#9D5065" stopOpacity="0.52" />
                    <stop offset="56%" stopColor="#84354B" stopOpacity="0.44" />
                    <stop offset="82%" stopColor="#B4697B" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#E8D5C0" stopOpacity="0.84" />
                  </linearGradient>
                </defs>

                {/* Subtle couture surface sheen */}
                <ellipse
                  cx="28"
                  cy="11"
                  rx="22"
                  ry="8"
                  fill="#FFF7F0"
                  opacity="0.035"
                />

                {/* Refined inset double-line border in champagne-beige & muted burgundy */}
                <rect
                  x="3.1"
                  y="3.1"
                  width="67.8"
                  height="33.8"
                  rx="16.9"
                  stroke={`url(#${rimGradientId})`}
                  strokeWidth="0.95"
                />

                {/* Right blush-pink thread curve emerging behind the needle eye */}
                <path
                  d="M 37.0 29.2 C 40.8 28.8 44.5 25.4 45.9 20.1"
                  stroke="#E8B9C8"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />

                {/* Vertically upward-pointing sewing needle with pierced eye */}
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M 37 7.3 L 38.18 27.6 C 38.26 30.35 37.8 32.15 37 32.15 C 36.2 32.15 35.74 30.35 35.82 27.6 Z M 37 27.65 C 37.45 27.65 37.45 30.7 37 30.7 C 36.55 30.7 36.55 27.65 37 27.65 Z"
                  fill="#FAF4EC"
                />

                {/* Left blush-pink thread curve threading gracefully into the eye */}
                <path
                  d="M 29.5 33.4 C 31.8 30.5 34.4 29.6 37.0 29.2"
                  stroke="#E8B9C8"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

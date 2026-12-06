'use client';

import React, { useLayoutEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MapPin } from 'lucide-react';
import type { Translations } from '@/lib/i18n';
import { computeFloatingTrackButtonPosition } from '@/lib/order-tracking';

interface FloatingOrderTrackButtonProps {
  visible: boolean;
  activeOrderCount: number;
  inTransit: boolean;
  isModalOpen: boolean;
  reducedMotion: boolean;
  isRtl: boolean;
  t: Translations;
  navRef: React.RefObject<HTMLElement | null>;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
}

export function FloatingOrderTrackButton({
  visible,
  activeOrderCount,
  inTransit,
  isModalOpen,
  reducedMotion,
  isRtl,
  t,
  navRef,
  buttonRef,
  onOpen,
}: FloatingOrderTrackButtonProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!visible || typeof window === 'undefined') return;

    const applyPosition = () => {
      const navEl = navRef.current;
      const wrapperEl = wrapperRef.current;
      const btnEl = buttonRef.current;
      if (!navEl || !wrapperEl) return;

      const navRect = navEl.getBoundingClientRect();
      if (navRect.width <= 0 || navRect.height <= 0) return;

      const vw = window.innerWidth;
      const layout = computeFloatingTrackButtonPosition({
        navRect: {
          left: navRect.left,
          width: navRect.width,
          height: navRect.height,
        },
        viewportWidth: vw,
        isRtl,
        gap: vw < 640 ? 10 : 12,
        edgeMargin: 10,
      });

      wrapperEl.style.left = `${layout.left}px`;
      wrapperEl.style.right = 'auto';
      if (btnEl) {
        btnEl.style.width = `${layout.size}px`;
        btnEl.style.height = `${layout.size}px`;
      }
    };

    applyPosition();
    const rafId = window.requestAnimationFrame(applyPosition);
    let settleTimer: number | null = window.setTimeout(applyPosition, 360);

    const scheduleSettledPosition = () => {
      applyPosition();
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(applyPosition, 360);
    };

    const navEl = navRef.current;
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && navEl) {
      observer = new ResizeObserver(scheduleSettledPosition);
      observer.observe(navEl);
    }

    navEl?.addEventListener('transitionend', applyPosition);
    window.addEventListener('resize', scheduleSettledPosition);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      observer?.disconnect();
      navEl?.removeEventListener('transitionend', applyPosition);
      window.removeEventListener('resize', scheduleSettledPosition);
    };
  }, [visible, isRtl, navRef, buttonRef, activeOrderCount, isModalOpen]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={wrapperRef}
          key="rilz-floating-track-wrapper"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.78, y: 10 }}
          animate={
            isModalOpen
              ? { opacity: 0, scale: 1, y: 0 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.78, y: 8 }}
          transition={
            reducedMotion
              ? { duration: 0.14 }
              : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
          }
          className={`fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-[calc(50%+155px)] rtl:left-auto rtl:right-[calc(50%+155px)] z-40 ${
            isModalOpen ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <button
            ref={buttonRef}
            type="button"
            onClick={onOpen}
            tabIndex={isModalOpen ? -1 : 0}
            aria-hidden={isModalOpen}
            data-testid="floating-order-track-btn"
            aria-label={t.purchases.tracking.floatingButtonAria}
            title={t.purchases.tracking.floatingButtonTitle}
            aria-expanded={isModalOpen}
            className="group relative inline-flex items-center justify-center w-[58px] h-[58px] sm:w-[62px] sm:h-[62px] rounded-full bg-[var(--color-nav)] backdrop-blur-md border-[1.75px] border-[var(--color-tracking-button-border)] shadow-[0_10px_28px_rgba(38,26,30,0.14),0_0_0_1px_rgba(97,157,198,0.16)] hover:shadow-[0_14px_34px_rgba(38,26,30,0.18),0_0_0_3px_rgba(97,157,198,0.22)] hover:-translate-y-0.5 active:scale-95 transition-[transform,box-shadow,background-color] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-tracking-button-border)]"
          >
            {/* Subtle warm ivory inner halo */}
            <span
              aria-hidden="true"
              className="absolute inset-[3px] rounded-full border border-[rgba(112,38,61,0.12)] dark:border-[rgba(223,158,177,0.16)] pointer-events-none"
            />

            <MapPin
              className="w-[22px] h-[22px] text-[#70263D] dark:text-[#DF9EB1] transition-transform duration-200 group-hover:scale-105"
              strokeWidth={1.6}
              aria-hidden="true"
            />

            {/* Subtle active delivery pulse ONLY when genuinely in transit */}
            {inTransit && (
              <span
                aria-hidden="true"
                data-testid="floating-track-in-transit-dot"
                className="absolute bottom-2.5 end-2.5 flex h-2.5 w-2.5"
              >
                {!reducedMotion && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#70263D] dark:bg-[#E8B9C8] opacity-55" />
                )}
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#70263D] dark:bg-[#E8B9C8] ring-2 ring-[#FFFDF9] dark:ring-[#261A1E]" />
              </span>
            )}

            {/* Compact active count badge ONLY when 2+ active orders exist */}
            {activeOrderCount > 1 && (
              <span
                data-testid="floating-track-count-badge"
                className="pointer-events-none absolute -top-1 -end-1 inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-[#70263D] text-[#FAF4EC] text-[10px] font-bold tabular-nums leading-none shadow-xs border border-[#FFFDF9] dark:border-[#261A1E]"
              >
                {activeOrderCount}
              </span>
            )}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

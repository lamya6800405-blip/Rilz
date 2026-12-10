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
          top: navRect.top,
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
      if (layout.top !== null) {
        wrapperEl.style.top = `${layout.top}px`;
        wrapperEl.style.bottom = 'auto';
      }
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
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 8 }}
          transition={
            reducedMotion
              ? { duration: 0.14 }
              : { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
          }
          className="fixed bottom-[calc(1.375rem+env(safe-area-inset-bottom,0px))] left-[calc(50%+148px)] rtl:left-auto rtl:right-[calc(50%+148px)] z-40"
        >
          {/* Instant atomic handoff container (zero opacity transition) so close animation never vanishes/flickers */}
          <div
            style={{
              opacity: isModalOpen ? 0 : 1,
              visibility: isModalOpen ? 'hidden' : 'visible',
              pointerEvents: isModalOpen ? 'none' : 'auto',
            }}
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
              className="group relative inline-flex items-center justify-center w-[46px] h-[46px] sm:w-[48px] sm:h-[48px] rounded-full bg-[var(--color-surface-muted)] hover:bg-[var(--color-surface-muted)] active:bg-[var(--color-surface-muted)] focus:bg-[var(--color-surface-muted)] focus-visible:bg-[var(--color-surface-muted)] border-[1.75px] border-[var(--color-tracking-button-border)] shadow-[var(--shadow-sm)] active:scale-95 transition-[transform,box-shadow] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
            >
              <MapPin
                data-testid="floating-order-track-pin-icon"
                className="w-[19px] h-[19px] text-[var(--color-location-pin)] transition-transform duration-200 group-hover:scale-105"
                strokeWidth={2}
                aria-hidden="true"
              />

              {/* Subtle active delivery dot ONLY when genuinely in transit */}
              {inTransit && (
                <span
                  aria-hidden="true"
                  data-testid="floating-track-in-transit-dot"
                  className="absolute bottom-1.5 end-1.5 flex h-2 w-2"
                >
                  {!reducedMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-brand-accent)]/45 opacity-70" />
                  )}
                  <span
                    data-testid="floating-track-in-transit-dot-core"
                    className="relative inline-flex rounded-full h-2 w-2 box-border bg-[var(--color-brand-accent)] border-[1.5px] border-[var(--color-surface-muted)]"
                  />
                </span>
              )}

              {/* Compact active count badge ONLY when 2+ active orders exist */}
              {activeOrderCount > 1 && (
                <span
                  data-testid="floating-track-count-badge"
                  className="pointer-events-none absolute -top-1 -end-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] text-[10px] font-bold tabular-nums leading-none shadow-xs border border-[var(--color-surface)]"
                >
                  {activeOrderCount}
                </span>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

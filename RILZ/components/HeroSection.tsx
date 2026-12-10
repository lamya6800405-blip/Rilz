'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Store as StoreIcon,
} from 'lucide-react';
import heroLookFormal from '@/src/assets/images/hero_look_formal_rilz.jpg';
import heroLookEvening from '@/src/assets/images/hero_look_evening_1796140161044.jpg';
import heroLookCasual from '@/src/assets/images/hero_look_casual_1796140162672.jpg';
import heroLookHomewear from '@/src/assets/images/hero_look_homewear_1796140163288.jpg';
import heroLookModest from '@/src/assets/images/hero_look_modest_1796140163879.jpg';
import {
  formatHeroLookCounter,
  getHeroLookTransitionMs,
  stepHeroLookIndex,
  type HeroLookId,
} from '@/lib/hero-editorial';
import { ATELIER_EASE, ATELIER_SPRING } from '@/lib/atelier-motion';
import type { Translations } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { AtelierProximityText } from './AtelierProximityText';

interface HeroLookSlide {
  id: HeroLookId;
  image: StaticImageData;
  objectPosition: string;
}

const HERO_LOOK_SLIDES: readonly HeroLookSlide[] = [
  { id: 'formal', image: heroLookFormal, objectPosition: '50% 18%' },
  { id: 'evening', image: heroLookEvening, objectPosition: '50% 18%' },
  { id: 'casual', image: heroLookCasual, objectPosition: '50% 18%' },
  { id: 'homewear', image: heroLookHomewear, objectPosition: '50% 18%' },
  { id: 'modest', image: heroLookModest, objectPosition: '50% 18%' },
];

interface HeroSectionProps {
  t: Translations;
  assistantName: string;
  reducedMotion: boolean;
  onExploreWomens: () => void;
  onCreateStore: () => void;
  onOpenAssistant: () => void;
  onLookbookInteract?: () => void;
}

export function HeroSection({
  t,
  assistantName,
  reducedMotion,
  onExploreWomens,
  onCreateStore,
  onOpenAssistant,
  onLookbookInteract,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const transitionMs = getHeroLookTransitionMs(reducedMotion);
  const activeLook = HERO_LOOK_SLIDES[activeIndex];
  const nextIndex = stepHeroLookIndex(activeIndex, 1, HERO_LOOK_SLIDES.length);
  const prevIndex = stepHeroLookIndex(activeIndex, -1, HERO_LOOK_SLIDES.length);
  const lastStepTsRef = useRef<number>(0);

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      lastStepTsRef.current = performance.now();
      setActiveIndex((prev) => stepHeroLookIndex(prev, delta, HERO_LOOK_SLIDES.length));
      onLookbookInteract?.();
    },
    [onLookbookInteract]
  );

  const handleSelectSlide = useCallback(
    (index: number) => {
      lastStepTsRef.current = performance.now();
      setActiveIndex(index);
      onLookbookInteract?.();
    },
    [onLookbookInteract]
  );

  // Preload adjacent look images proactively on navigation changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const toPreload = [HERO_LOOK_SLIDES[nextIndex], HERO_LOOK_SLIDES[prevIndex]];
    for (const slide of toPreload) {
      const preloadImg = new window.Image();
      preloadImg.src = slide.image.src;
    }
  }, [nextIndex, prevIndex]);

  const handleRegionKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleStep(-1);
    }
  };

  return (
    <motion.section
      data-testid="hero-editorial-section"
      data-hero-look={activeLook.id}
      data-hero-index={activeIndex}
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: ATELIER_EASE }}
      className="relative overflow-hidden rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-sm)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,616px)] items-stretch">
        {/* Left Editorial Typography & Quiet Luxury Actions */}
        <div className="flex flex-col justify-between gap-7 px-6 py-7 sm:px-9 sm:py-9 lg:px-11 lg:py-10">
          <div className="space-y-4 max-w-xl">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.36, ease: ATELIER_EASE }}
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]"
            >
              {t.home.heroEyebrow}
            </motion.p>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.44, delay: reducedMotion ? 0 : 0.05, ease: ATELIER_EASE }}
              className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.015em] text-[var(--color-text-primary)] text-balance"
            >
              <AtelierProximityText>{t.home.heroTitle}</AtelierProximityText>
            </motion.h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.44, delay: reducedMotion ? 0 : 0.1, ease: ATELIER_EASE }}
              className="text-sm sm:text-[15px] text-[var(--color-text-secondary)] leading-relaxed max-w-md"
            >
              {t.home.heroSubtitle}
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.44, delay: reducedMotion ? 0 : 0.15, ease: ATELIER_EASE }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <Button
                type="button"
                variant="default"
                onClick={onExploreWomens}
                className="h-11 px-6 text-sm font-bold shadow-[var(--shadow-sm)] hover:-translate-y-0.5 transition-all"
              >
                <span>{t.home.exploreWomens}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={onCreateStore}
                className="h-11 px-5 text-sm font-semibold hover:-translate-y-0.5 transition-all"
              >
                <StoreIcon className="w-4 h-4" />
                <span>{t.home.openBoutique}</span>
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={onOpenAssistant}
                data-cursor="ai"
                className="h-10 px-3 text-xs font-semibold text-[var(--color-text-accent)] hover:text-[var(--color-text-primary)]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {t.home.heroAskLina} {assistantName}
                </span>
              </Button>
            </motion.div>
          </div>

          {/* Discreet Unboxed Editorial Look Label + Interactive Animated Slide Track */}
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-[var(--color-border-subtle)] pt-4 text-xs">
            <div className="flex items-center gap-2.5 min-w-0" aria-live="polite">
              <span className="font-semibold tabular-nums text-[var(--color-text-primary)] shrink-0">
                {formatHeroLookCounter(activeIndex, HERO_LOOK_SLIDES.length)}
              </span>
              <span aria-hidden="true" className="text-[var(--color-text-muted)] shrink-0">
                ·
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeLook.id}
                  data-testid="hero-look-label"
                  initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: reducedMotion ? 0 : 0.22, ease: ATELIER_EASE }}
                  className="font-medium text-[var(--color-text-secondary)] truncate"
                >
                  {t.home.heroLooks[activeLook.id]}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" role="tablist" aria-label={t.home.heroLookbookLabel}>
                {HERO_LOOK_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={t.home.heroLooks[slide.id]}
                      onClick={() => handleSelectSlide(idx)}
                      className="relative flex h-5 items-center px-0.5 cursor-pointer"
                    >
                      <span
                        className={`relative block h-1.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-7 bg-[var(--color-brand-accent)]'
                            : 'w-2 bg-[var(--color-border)] hover:bg-[var(--color-brand-secondary)]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="hidden sm:inline text-[11px] text-[var(--color-text-muted)]">
                {t.home.heroLookbookLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Right Editorial Lookbook Frame — Fixed Proportions, Original Colors, Subtle Fade + Depth */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={t.home.heroLookbookLabel}
          onKeyDown={handleRegionKeyDown}
          className="relative flex items-stretch justify-end bg-[var(--color-background-secondary)]"
        >
          <div
            data-testid="hero-lookbook-frame"
            data-cursor="ai"
            className="relative w-full aspect-[4/3] overflow-hidden select-none"
          >
            {HERO_LOOK_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              const isPrioritySlide =
                idx === 0 || isActive || idx === nextIndex || idx === prevIndex;

              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    opacity: isActive ? 1 : 0,
                    transform: reducedMotion
                      ? 'none'
                      : isActive
                      ? 'scale(1)'
                      : 'scale(1.035)',
                    zIndex: isActive ? 1 : 0,
                    transitionProperty: 'opacity, transform',
                    transitionDuration: `${transitionMs}ms, ${Math.max(transitionMs, 750)}ms`,
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'opacity, transform',
                  }}
                >
                  <Image
                    src={slide.image}
                    alt={`${t.home.heroLooks[slide.id]} — ${t.home.heroEyebrow}`}
                    fill
                    priority={isPrioritySlide}
                    loading="eager"
                    sizes="(min-width: 1280px) 616px, (min-width: 1024px) 560px, 100vw"
                    className="object-cover select-none"
                    style={{ objectPosition: slide.objectPosition }}
                    referrerPolicy="no-referrer"
                  />
                </div>
              );
            })}

            {/* Compact Burgundy Lookbook Arrows in Right Corner Inside Frame */}
            <div
              dir="ltr"
              className="absolute bottom-3.5 right-3.5 z-10 flex items-center gap-1.5"
            >
              <motion.button
                type="button"
                data-testid="hero-lookbook-prev"
                onClick={() => handleStep(-1)}
                aria-label={t.home.heroPrevLook}
                whileHover={reducedMotion ? undefined : { scale: 1.07 }}
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                transition={ATELIER_SPRING}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#70263D]/22 bg-[#FAF4EC]/90 text-[#70263D] transition-colors duration-200 hover:bg-[#EFE0CE] hover:border-[#70263D]/40 dark:bg-[#E8D5C0]/90 dark:hover:bg-[#E8B9C8]/92 dark:border-[#E8D5C0]/45 dark:text-[#70263D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70263D] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
              </motion.button>
              <motion.button
                type="button"
                data-testid="hero-lookbook-next"
                onClick={() => handleStep(1)}
                aria-label={t.home.heroNextLook}
                whileHover={reducedMotion ? undefined : { scale: 1.07 }}
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                transition={ATELIER_SPRING}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#70263D]/22 bg-[#FAF4EC]/90 text-[#70263D] transition-colors duration-200 hover:bg-[#EFE0CE] hover:border-[#70263D]/40 dark:bg-[#E8D5C0]/90 dark:hover:bg-[#E8B9C8]/92 dark:border-[#E8D5C0]/45 dark:text-[#70263D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70263D] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

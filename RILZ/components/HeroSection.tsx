'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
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
import type { Translations } from '@/lib/i18n';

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
    <section
      data-testid="hero-editorial-section"
      data-hero-look={activeLook.id}
      data-hero-index={activeIndex}
      className="relative overflow-hidden rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-sm)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,616px)] items-stretch">
        {/* Left Editorial Typography & Quiet Luxury Actions */}
        <div className="flex flex-col justify-between gap-7 px-6 py-7 sm:px-9 sm:py-9 lg:px-11 lg:py-10">
          <div className="space-y-4 max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
              {t.home.heroEyebrow}
            </p>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.015em] text-[var(--color-text-primary)] text-balance">
              {t.home.heroTitle}
            </h1>

            <p className="text-sm sm:text-[15px] text-[var(--color-text-secondary)] leading-relaxed max-w-md">
              {t.home.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onExploreWomens}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] active:bg-[var(--color-button-primary-active)] text-[var(--color-button-primary-text)] px-6 py-2.5 text-sm font-bold shadow-[var(--shadow-sm)] transition-colors cursor-pointer"
              >
                <span>{t.home.exploreWomens}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={onCreateStore}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-button-secondary-hover)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-ink-on-pink)] px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
              >
                <StoreIcon className="w-4 h-4" />
                <span>{t.home.openBoutique}</span>
              </button>

              <button
                type="button"
                onClick={onOpenAssistant}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-semibold text-[var(--color-text-accent)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {t.home.heroAskLina} {assistantName}
                </span>
              </button>
            </div>
          </div>

          {/* Discreet Unboxed Editorial Look Label (Zero Pills, Zero Photo Clutter) */}
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[var(--color-border-subtle)] pt-4 text-xs">
            <div className="flex items-center gap-2.5" aria-live="polite">
              <span className="font-semibold tabular-nums text-[var(--color-text-primary)]">
                {formatHeroLookCounter(activeIndex, HERO_LOOK_SLIDES.length)}
              </span>
              <span aria-hidden="true" className="text-[var(--color-text-muted)]">
                ·
              </span>
              <span
                data-testid="hero-look-label"
                className="font-medium text-[var(--color-text-secondary)]"
              >
                {t.home.heroLooks[activeLook.id]}
              </span>
            </div>

            <span className="text-[11px] text-[var(--color-text-muted)]">
              {t.home.heroLookbookLabel}
            </span>
          </div>
        </div>

        {/* Right Editorial Lookbook Frame — Fixed Proportions, Original Colors, Subtle Fade */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={t.home.heroLookbookLabel}
          onKeyDown={handleRegionKeyDown}
          className="relative flex items-stretch justify-end bg-[var(--color-background-secondary)]"
        >
          <div
            data-testid="hero-lookbook-frame"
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
                    zIndex: isActive ? 1 : 0,
                    transitionProperty: 'opacity',
                    transitionDuration: `${transitionMs}ms`,
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'opacity',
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
              <button
                type="button"
                data-testid="hero-lookbook-prev"
                onClick={() => handleStep(-1)}
                aria-label={t.home.heroPrevLook}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#70263D]/22 bg-[#FAF4EC]/90 text-[#70263D] transition-all duration-200 hover:bg-[#EFE0CE] hover:border-[#70263D]/40 active:scale-95 dark:bg-[#E8D5C0]/90 dark:hover:bg-[#E8B9C8]/92 dark:border-[#E8D5C0]/45 dark:text-[#70263D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70263D] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.9} />
              </button>
              <button
                type="button"
                data-testid="hero-lookbook-next"
                onClick={() => handleStep(1)}
                aria-label={t.home.heroNextLook}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#70263D]/22 bg-[#FAF4EC]/90 text-[#70263D] transition-all duration-200 hover:bg-[#EFE0CE] hover:border-[#70263D]/40 active:scale-95 dark:bg-[#E8D5C0]/90 dark:hover:bg-[#E8B9C8]/92 dark:border-[#E8D5C0]/45 dark:text-[#70263D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70263D] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

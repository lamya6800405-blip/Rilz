'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import type { AddToCartFlyMeta, Language, Product } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { AtelierProximityText } from './AtelierProximityText';
import {
  RAIL_GARMENTS,
  RAIL_SWATCHES,
  buildFeColorMatrixValues,
  buildRailRecolorCacheKey,
  clampRailSwingAngle,
  computeHoverTilt,
  createInitialRailDetailState,
  formatRailCounter,
  getNextRailIndex,
  getOrderedSwatchesForGarment,
  getRailSizeScale,
  hexToRgb,
  recolorImageDataPixels,
  resolveRailGarmentImage,
  type RailDetailSelectionState,
  type RailGarment,
  type RailSwatchId,
  type RailViewSide,
} from '@/lib/rail-data';

interface AtelierRailShowcaseProps {
  t: Translations;
  language: Language;
  products: Product[];
  favorites: string[];
  canInteract: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (
    productId: string,
    color: string,
    size: string,
    meta?: AddToCartFlyMeta
  ) => void;
  onOpenProductDetail: (product: Product) => void;
}

function ChampagneHangerSvg({
  hookWidth = 34,
  className = '',
}: {
  hookWidth?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 140 44"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ width: hookWidth > 40 ? '138px' : '118px', height: 'auto' }}
    >
      <defs>
        <linearGradient id="champagneHookGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EFE4CE" />
          <stop offset="50%" stopColor="#C8B490" />
          <stop offset="100%" stopColor="#9C8765" />
        </linearGradient>
      </defs>
      {/* Curved hanger hook resting over the metal rail */}
      <path
        d="M70 18 C70 11, 77 6, 77 10.5 C77 14, 70 14, 70 20 L70 25"
        stroke="url(#champagneHookGrad)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Contoured hanger shoulders */}
      <path
        d="M70 24 L14 40 C10 41, 12 43, 18 42 L122 42 C128 43, 130 41, 126 40 Z"
        stroke="url(#champagneHookGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(222, 214, 193, 0.14)"
      />
    </svg>
  );
}

interface RailHangerItemProps {
  garment: RailGarment;
  index: number;
  language: Language;
  currency: string;
  swingRotate: MotionValue<number>;
  isSelected: boolean;
  isAnySelected: boolean;
  prefersReducedMotion: boolean;
  isDraggingRef: React.MutableRefObject<boolean>;
  onSelect: (garment: RailGarment) => void;
}

function RailHangerItem({
  garment,
  index,
  language,
  currency,
  swingRotate,
  isSelected,
  isAnySelected,
  prefersReducedMotion,
  isDraggingRef,
  onSelect,
}: RailHangerItemProps) {
  const itemRef = useRef<HTMLButtonElement | null>(null);
  const hoverOffset = useMotionValue(0);
  const hoverLiftTarget = useMotionValue(0);

  const rawHoverTilt = useTransform(hoverOffset, (v) =>
    prefersReducedMotion ? 0 : computeHoverTilt(v, 4)
  );
  const hoverTilt = useSpring(rawHoverTilt, { stiffness: 210, damping: 20 });
  const hoverLift = useSpring(hoverLiftTarget, { stiffness: 260, damping: 22 });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse' || isAnySelected) return;
    const rect = itemRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    hoverOffset.set(nx);
    hoverLiftTarget.set(-6);
  };

  const handlePointerLeave = () => {
    hoverOffset.set(0);
    hoverLiftTarget.set(0);
  };

  const handleClick = () => {
    if (isDraggingRef.current || isAnySelected) return;
    onSelect(garment);
  };

  const frontSrc = resolveRailGarmentImage(garment, garment.defaultSwatch, 'front');

  return (
    <motion.div
      animate={
        isAnySelected && !isSelected
          ? { opacity: 0, y: prefersReducedMotion ? 0 : 24 }
          : { opacity: 1, y: 0 }
      }
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative shrink-0 w-[156px] sm:w-[200px] lg:w-[216px] flex flex-col items-center"
      style={{
        pointerEvents: isAnySelected ? 'none' : 'auto',
      }}
    >
      {/* Space holder when this garment has flown into the detail view */}
      {isSelected ? (
        <div
          aria-hidden="true"
          className="w-full aspect-[11/15] opacity-0 pointer-events-none"
        />
      ) : (
        <motion.button
          ref={itemRef}
          type="button"
          onClick={handleClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          aria-label={`${garment.name[language]} — ${currency}${garment.price}`}
          data-testid={`rail-garment-btn-${garment.slug}`}
          className="group relative w-full flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)] rounded-2xl pt-0 pb-3"
          style={{
            rotate: swingRotate,
            transformOrigin: 'top center',
            willChange: 'transform',
          }}
        >
          <motion.div
            style={{
              rotate: hoverTilt,
              y: hoverLift,
              transformOrigin: 'top center',
              willChange: 'transform',
            }}
            className="relative w-full flex flex-col items-center"
          >
            {/* Hanger Hook & Crossbar */}
            <div className="relative z-10 -mt-[12px] flex justify-center pointer-events-none">
              <ChampagneHangerSvg hookWidth={34} />
            </div>

            {/* Tiny Hanging Price Tag */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[18px] left-[61%] z-20 flex flex-col items-center origin-top rotate-[5deg] transition-transform duration-300 group-hover:rotate-[10deg]"
            >
              <span className="w-[1px] h-3.5 bg-[#B8A484]" />
              <span className="rounded-[4px] border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums tracking-tight text-[var(--color-text-accent)] shadow-xs">
                {currency}
                {garment.price}
              </span>
            </div>

            {/* Transparent-Background Garment PNG with Shared layoutId */}
            <motion.div
              layoutId={`rail-garment-${garment.id}`}
              transition={
                prefersReducedMotion
                  ? { duration: 0.15 }
                  : { type: 'spring', stiffness: 260, damping: 28 }
              }
              style={{ willChange: 'transform' }}
              className="relative -mt-2 w-[88%] aspect-[11/13.5] flex items-center justify-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={frontSrc}
                alt={garment.name[language]}
                width={440}
                height={540}
                decoding="async"
                draggable={false}
                className="w-full h-full object-contain object-center select-none pointer-events-none"
              />
            </motion.div>

            {/* Subtle index & hover title caption */}
            <div className="mt-1 px-2 text-center opacity-80 group-hover:opacity-100 transition-opacity duration-200">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[var(--color-text-muted)] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[var(--color-text-primary)] line-clamp-1">
                {garment.name[language]}
              </p>
            </div>
          </motion.div>
        </motion.button>
      )}
    </motion.div>
  );
}

export function AtelierRailShowcase({
  t,
  language,
  products,
  favorites,
  canInteract,
  onToggleFavorite,
  onAddToCart,
  onOpenProductDetail,
}: AtelierRailShowcaseProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  // Single source of truth for selected product & options (one state object per open product)
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailState, setDetailState] = useState<RailDetailSelectionState>(() =>
    createInitialRailDetailState(RAIL_GARMENTS[0])
  );
  const { selectedColor, selectedSize, selectedView } = detailState;

  const [sizeRequiredHint, setSizeRequiredHint] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [recolorCacheSnapshot, setRecolorCacheSnapshot] = useState<Map<string, string>>(() => {
    const initial = new Map<string, string>();
    for (const garment of RAIL_GARMENTS) {
      for (const view of ['front', 'back'] as const) {
        const key = buildRailRecolorCacheKey(garment.id, garment.defaultSwatch, view);
        initial.set(key, resolveRailGarmentImage(garment, garment.defaultSwatch, view));
      }
    }
    return initial;
  });
  const [taintedKeysSnapshot, setTaintedKeysSnapshot] = useState<Set<string>>(() => new Set());

  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const detailStageRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const dragClearTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  // Offscreen <canvas> recolor cache: Map<"${productId}-${colorId}-${view}", blobUrl | originalUrl>
  const recolorCacheRef = useRef<Map<string, string>>(new Map());
  const objectUrlsRef = useRef<string[]>([]);
  const baseImageDataRef = useRef<Map<string, ImageData>>(new Map());
  const baseImagePromiseRef = useRef<Map<string, Promise<ImageData | null>>>(new Map());
  const inFlightRecolorRef = useRef<Map<string, Promise<string | null>>>(new Map());
  const taintedBaseKeysRef = useRef<Set<string>>(new Set());

  const [dragConstraints, setDragConstraints] = useState({ left: -900, right: 0 });

  // High-frequency MotionValues for smooth 60fps rail drag, swing, garment size scale & size-row shake
  const railX = useMotionValue(0);
  const sizeRowX = useMotionValue(0);
  const sizeScaleTarget = useMotionValue(1);
  const garmentScale = useSpring(sizeScaleTarget, { stiffness: 160, damping: 18 });
  const railVelocity = useVelocity(railX);
  const rawSwing = useTransform(railVelocity, (v) =>
    prefersReducedMotion ? 0 : clampRailSwingAngle(v, 8)
  );
  const swingRotate = useSpring(rawSwing, { stiffness: 120, damping: 14 });

  const selectedIndex = useMemo(
    () => RAIL_GARMENTS.findIndex((g) => g.id === selectedId),
    [selectedId]
  );
  const selectedGarment = selectedIndex >= 0 ? RAIL_GARMENTS[selectedIndex] : null;

  // Keep garment scale spring synchronized with selectedSize
  useEffect(() => {
    const nextScale = getRailSizeScale(selectedSize);
    if (prefersReducedMotion) {
      sizeScaleTarget.set(nextScale);
      garmentScale.jump(nextScale);
    } else {
      sizeScaleTarget.set(nextScale);
    }
  }, [selectedSize, prefersReducedMotion, sizeScaleTarget, garmentScale]);

  const loadBaseImageData = useCallback(
    (garment: RailGarment, view: RailViewSide): Promise<ImageData | null> => {
      const baseKey = `${garment.id}-${view}`;
      const existing = baseImageDataRef.current.get(baseKey);
      if (existing) return Promise.resolve(existing);
      if (taintedBaseKeysRef.current.has(baseKey)) return Promise.resolve(null);

      const pending = baseImagePromiseRef.current.get(baseKey);
      if (pending) return pending;

      const src = resolveRailGarmentImage(garment, garment.defaultSwatch, view);
      const promise = new Promise<ImageData | null>((resolve) => {
        const img = new window.Image();
        img.crossOrigin = 'anonymous';
        img.decoding = 'async';
        img.onload = () => {
          try {
            const width = img.naturalWidth || img.width || 440;
            const height = img.naturalHeight || img.height || 540;
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) {
              resolve(null);
              return;
            }
            ctx.drawImage(img, 0, 0, width, height);
            const imageData = ctx.getImageData(0, 0, width, height);
            baseImageDataRef.current.set(baseKey, imageData);
            resolve(imageData);
          } catch {
            // Canvas tainted by CORS: fall back to SVG feColorMatrix filter
            taintedBaseKeysRef.current.add(baseKey);
            resolve(null);
          }
        };
        img.onerror = () => {
          resolve(null);
        };
        img.src = src;
      });

      baseImagePromiseRef.current.set(baseKey, promise);
      return promise;
    },
    []
  );

  const ensureRecoloredVariant = useCallback(
    (garment: RailGarment, colorId: RailSwatchId, view: RailViewSide): Promise<string | null> => {
      const cacheKey = buildRailRecolorCacheKey(garment.id, colorId, view);
      const cached = recolorCacheRef.current.get(cacheKey);
      if (cached) return Promise.resolve(cached);

      // First / default color for each product uses its ORIGINAL image (no recoloring)
      if (colorId === garment.defaultSwatch) {
        const origUrl = resolveRailGarmentImage(garment, garment.defaultSwatch, view);
        recolorCacheRef.current.set(cacheKey, origUrl);
        return Promise.resolve(origUrl);
      }

      const existingPromise = inFlightRecolorRef.current.get(cacheKey);
      if (existingPromise) return existingPromise;

      const swatch = RAIL_SWATCHES.find((s) => s.id === colorId);
      if (!swatch) return Promise.resolve(null);

      const job = (async () => {
        const baseData = await loadBaseImageData(garment, view);
        if (!baseData) return null;

        try {
          const workingPixels = new Uint8ClampedArray(baseData.data);
          recolorImageDataPixels(workingPixels, hexToRgb(swatch.hex));

          const canvas = document.createElement('canvas');
          canvas.width = baseData.width;
          canvas.height = baseData.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) return null;

          const outImageData = new ImageData(workingPixels, baseData.width, baseData.height);
          ctx.putImageData(outImageData, 0, 0);

          const blobUrl = await new Promise<string | null>((resolve) => {
            canvas.toBlob((blob) => {
              if (!blob) {
                resolve(null);
                return;
              }
              const url = URL.createObjectURL(blob);
              objectUrlsRef.current.push(url);
              resolve(url);
            }, 'image/png');
          });

          if (blobUrl) {
            recolorCacheRef.current.set(cacheKey, blobUrl);
            return blobUrl;
          }
          return null;
        } catch {
          taintedBaseKeysRef.current.add(`${garment.id}-${view}`);
          return null;
        } finally {
          inFlightRecolorRef.current.delete(cacheKey);
        }
      })();

      inFlightRecolorRef.current.set(cacheKey, job);
      return job;
    },
    [loadBaseImageData]
  );

  // Pre-generate original cache entries + idle-batch offscreen canvas recolors on mount
  useEffect(() => {
    let cancelled = false;
    const queue: Array<{ garment: RailGarment; colorId: RailSwatchId; view: RailViewSide }> = [];

    for (const garment of RAIL_GARMENTS) {
      for (const view of ['front', 'back'] as const) {
        const origKey = buildRailRecolorCacheKey(garment.id, garment.defaultSwatch, view);
        if (!recolorCacheRef.current.has(origKey)) {
          recolorCacheRef.current.set(
            origKey,
            resolveRailGarmentImage(garment, garment.defaultSwatch, view)
          );
        }
        for (const sw of RAIL_SWATCHES) {
          if (sw.id !== garment.defaultSwatch) {
            queue.push({ garment, colorId: sw.id, view });
          }
        }
      }
    }

    let cursor = 0;
    let idleHandle: number | null = null;
    let timeoutHandle: number | null = null;

    const scheduleNext = () => {
      if (cancelled || cursor >= queue.length) return;
      const win = window as Window & {
        requestIdleCallback?: (cb: (deadline: { timeRemaining: () => number }) => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleHandle = win.requestIdleCallback(processBatch, { timeout: 250 });
      } else {
        timeoutHandle = window.setTimeout(() => processBatch(), 16);
      }
    };

    const processBatch = async (deadline?: { timeRemaining: () => number }) => {
      if (cancelled) return;
      let processedInSlice = 0;
      const maxPerSlice = 2;

      while (
        !cancelled &&
        cursor < queue.length &&
        processedInSlice < maxPerSlice &&
        (!deadline || deadline.timeRemaining() > 6 || processedInSlice === 0)
      ) {
        const task = queue[cursor++];
        processedInSlice += 1;
        await ensureRecoloredVariant(task.garment, task.colorId, task.view);
      }

      if (!cancelled) {
        setRecolorCacheSnapshot(new Map(recolorCacheRef.current));
        if (taintedBaseKeysRef.current.size > 0) {
          setTaintedKeysSnapshot(new Set(taintedBaseKeysRef.current));
        }
        scheduleNext();
      }
    };

    scheduleNext();

    const createdUrls = objectUrlsRef.current;
    return () => {
      cancelled = true;
      const win = window as Window & {
        cancelIdleCallback?: (id: number) => void;
      };
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        window.clearTimeout(timeoutHandle);
      }
      for (const url of createdUrls) {
        URL.revokeObjectURL(url);
      }
      createdUrls.length = 0;
    };
  }, [ensureRecoloredVariant]);

  // Prioritize active selection immediately if its recolor hasn't finished in the idle queue yet
  useEffect(() => {
    if (!selectedGarment) return;
    let active = true;
    const key = buildRailRecolorCacheKey(selectedGarment.id, selectedColor, selectedView);
    if (!recolorCacheRef.current.has(key)) {
      ensureRecoloredVariant(selectedGarment, selectedColor, selectedView).then(() => {
        if (!active) return;
        setRecolorCacheSnapshot(new Map(recolorCacheRef.current));
        if (taintedBaseKeysRef.current.size > 0) {
          setTaintedKeysSnapshot(new Set(taintedBaseKeysRef.current));
        }
      });
    }
    return () => {
      active = false;
    };
  }, [selectedGarment, selectedColor, selectedView, ensureRecoloredVariant]);

  useEffect(() => {
    return () => {
      if (dragClearTimerRef.current) window.clearTimeout(dragClearTimerRef.current);
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Measure container & rail track bounds for crisp horizontal drag limits
  useEffect(() => {
    const measure = () => {
      const stageEl = stageRef.current;
      const trackEl = trackRef.current;
      if (!stageEl || !trackEl) return;
      const minX = Math.min(0, stageEl.clientWidth - trackEl.scrollWidth - 24);
      setDragConstraints({ left: minX, right: 0 });
      const currentX = railX.get();
      if (currentX < minX) {
        railX.set(minX);
      }
    };

    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (stageRef.current) observer?.observe(stageRef.current);
    if (trackRef.current) observer?.observe(trackRef.current);
    window.addEventListener('resize', measure);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [railX]);

  const applyGarmentDefaults = useCallback((garment: RailGarment) => {
    setDetailState(createInitialRailDetailState(garment));
    setSizeRequiredHint(false);
    setAddedFeedback(false);
    if (addedTimerRef.current) {
      window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = null;
    }
  }, []);

  const handleOpenGarment = useCallback(
    (garment: RailGarment) => {
      setSelectedId(garment.id);
      applyGarmentDefaults(garment);
    },
    [applyGarmentDefaults]
  );

  const handleCloseDetail = useCallback(() => {
    setSelectedId(null);
    setSizeRequiredHint(false);
    setAddedFeedback(false);
    if (addedTimerRef.current) {
      window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = null;
    }
  }, []);

  const handleStepGarment = useCallback(
    (direction: 'prev' | 'next') => {
      if (selectedIndex < 0) return;
      const nextIdx = getNextRailIndex(selectedIndex, direction, RAIL_GARMENTS.length);
      const nextGarment = RAIL_GARMENTS[nextIdx];
      setSelectedId(nextGarment.id);
      applyGarmentDefaults(nextGarment);
    },
    [selectedIndex, applyGarmentDefaults]
  );

  // Keyboard navigation in detail view: Esc closes, Left/Right switches garments
  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseDetail();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepGarment(language === 'ar' ? 'prev' : 'next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepGarment(language === 'ar' ? 'next' : 'prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, language, handleCloseDetail, handleStepGarment]);

  // Smooth horizontal wheel sliding over the rail
  const handleRailWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (selectedId) return;
    const isHorizontalGesture = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!isHorizontalGesture) return;
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const target = Math.max(
      dragConstraints.left,
      Math.min(dragConstraints.right, railX.get() - delta * 1.15)
    );
    animate(railX, target, {
      type: 'tween',
      duration: prefersReducedMotion ? 0.05 : 0.35,
      ease: [0.16, 1, 0.3, 1],
    });
  };

  const nudgeRail = (direction: 'left' | 'right') => {
    const step = direction === 'right' ? -240 : 240;
    const target = Math.max(
      dragConstraints.left,
      Math.min(dragConstraints.right, railX.get() + step)
    );
    animate(railX, target, {
      type: 'spring',
      stiffness: 180,
      damping: 26,
      mass: 0.9,
    });
  };

  const swatchLabels: Record<RailSwatchId, string> = {
    rose: t.home.fabricRoseSilk,
    champagne: t.home.fabricSandLinen,
    cerulean: t.home.fabricSummerSky,
    burgundy: t.home.fabricWinterWine,
    crimson: t.home.fabricCrimsonRed,
  };

  const linkedProduct = useMemo(() => {
    if (!selectedGarment) return null;
    return products.find((p) => p.id === selectedGarment.linkedProductId) ?? products[0] ?? null;
  }, [selectedGarment, products]);

  const orderedSwatches = useMemo(
    () => (selectedGarment ? getOrderedSwatchesForGarment(selectedGarment) : RAIL_SWATCHES),
    [selectedGarment]
  );

  const activeSwatchObj =
    RAIL_SWATCHES.find((s) => s.id === selectedColor) ?? RAIL_SWATCHES[0];

  const isDetailFavorite = linkedProduct ? favorites.includes(linkedProduct.id) : false;

  // Resolve current image from canvas recolor cache state, falling back instantly to original image
  const activeCacheKey = selectedGarment
    ? buildRailRecolorCacheKey(selectedGarment.id, selectedColor, selectedView)
    : '';
  const originalGarmentSrc = selectedGarment
    ? resolveRailGarmentImage(selectedGarment, selectedGarment.defaultSwatch, selectedView)
    : '';
  const cachedRecolorSrc = activeCacheKey
    ? recolorCacheSnapshot.get(activeCacheKey)
    : undefined;
  const detailDisplaySrc = cachedRecolorSrc ?? originalGarmentSrc;
  const isDefaultSwatch = selectedGarment
    ? selectedColor === selectedGarment.defaultSwatch
    : true;
  const isTaintedFallback = Boolean(
    selectedGarment &&
      !isDefaultSwatch &&
      !cachedRecolorSrc &&
      taintedKeysSnapshot.has(`${selectedGarment.id}-${selectedView}`)
  );

  const handleDetailAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!selectedGarment || !linkedProduct) return;

    if (!selectedSize) {
      setSizeRequiredHint(true);
      if (!prefersReducedMotion) {
        animate(sizeRowX, [0, -7, 7, -5, 5, -2, 0], {
          duration: 0.36,
          ease: 'easeInOut',
        });
      }
      return;
    }

    const activeVariantKey = `${selectedGarment.id}-${selectedColor}-${selectedView}`;
    const stageEl = detailStageRef.current;
    const activeImg = (stageEl?.querySelector(
      `img[data-rail-active-img="${activeVariantKey}"]`
    ) ?? stageEl?.querySelector('img')) as HTMLImageElement | null;
    const liveSrc =
      (activeImg && activeImg.complete && activeImg.naturalWidth > 0 && (activeImg.currentSrc || activeImg.src)) ||
      activeImg?.currentSrc ||
      detailDisplaySrc;

    onAddToCart(linkedProduct.id, activeSwatchObj.colorName, selectedSize, {
      productId: linkedProduct.id,
      price: selectedGarment.price,
      image: liveSrc,
      sourceEl: activeImg ?? stageEl,
      sourceImgEl: activeImg,
      imageSrc: liveSrc,
      fallbackSrc: originalGarmentSrc,
      imageFit: 'contain',
      alt: selectedGarment.name[language],
      userTriggered: true,
      eventTimeStamp: e.timeStamp,
    });

    if (canInteract) {
      setAddedFeedback(true);
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = window.setTimeout(() => {
        setAddedFeedback(false);
        addedTimerRef.current = null;
      }, 1200);
    }
  };

  return (
    <LayoutGroup id="atelier-rail">
      <section
        aria-label={t.home.railTitle}
        data-testid="atelier-rail-section"
        className="relative rounded-[32px] bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden shadow-[var(--shadow-sm)]"
      >
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-6 pt-5 pb-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-muted)]">
              {t.home.railEyebrow}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl lg:text-[34px] font-semibold leading-tight text-[var(--color-text-primary)]">
              <AtelierProximityText>{t.home.railTitle}</AtelierProximityText>
            </h2>
          </div>

          {/* Rail slide controls & hint (fades smoothly when detail view is open) */}
          <motion.div
            animate={{ opacity: selectedGarment ? 0 : 1 }}
            transition={{ duration: 0.2 }}
            className={`flex items-center gap-2 ${
              selectedGarment ? 'pointer-events-none' : ''
            }`}
          >
            <span className="hidden sm:inline-flex rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
              {t.home.railHint}
            </span>
            <div className="flex items-center gap-1.5" dir="ltr">
              <button
                type="button"
                onClick={() => nudgeRail('left')}
                aria-label="Slide rail left"
                data-testid="rail-nudge-left"
                className="w-8 h-8 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-ink-on-pink)] inline-flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => nudgeRail('right')}
                aria-label="Slide rail right"
                data-testid="rail-nudge-right"
                className="w-8 h-8 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] text-[var(--color-button-secondary-text)] hover:text-[var(--color-ink-on-pink)] inline-flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Hidden SVG Filters for CORS-tainted canvas fallback */}
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          className="absolute pointer-events-none opacity-0"
        >
          <defs>
            {RAIL_SWATCHES.map((sw) => (
              <filter key={sw.id} id={`rail-svg-recolor-${sw.id}`} colorInterpolationFilters="sRGB">
                <feColorMatrix type="matrix" values={buildFeColorMatrixValues(sw.hex)} />
              </filter>
            ))}
          </defs>
        </svg>

        {/* Stage Container holding both the Horizontal Rail & In-Place Detail View */}
        <div
          ref={stageRef}
          onWheel={handleRailWheel}
          className="relative w-full min-h-[430px] sm:min-h-[470px]"
        >
          {/* HORIZONTAL RAIL LAYER */}
          <div
            dir="ltr"
            aria-hidden={Boolean(selectedGarment)}
            className={`w-full pt-8 pb-4 transition-opacity duration-300 ${
              selectedGarment ? 'absolute inset-x-0 top-0 pointer-events-none' : 'relative'
            }`}
          >
            {/* Full-width Thin Champagne-Metal Rail + Subtle Shadow */}
            <motion.div
              animate={{ opacity: selectedGarment ? 0 : 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-4 sm:mx-6"
            >
              <div
                aria-hidden="true"
                className="h-[5px] w-full rounded-full bg-gradient-to-b from-[#EFE5D2] via-[#C9B796] to-[#9F8C6C] shadow-[0_5px_12px_rgba(36,25,28,0.14)]"
              />
              <span
                aria-hidden="true"
                className="absolute -left-1 -top-[4px] w-2 h-3.5 rounded-full bg-[#B5A383]"
              />
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-[4px] w-2 h-3.5 rounded-full bg-[#B5A383]"
              />
            </motion.div>

            {/* Draggable Track with Momentum & Inertia */}
            <motion.div
              ref={trackRef}
              drag={selectedGarment ? false : 'x'}
              dragConstraints={dragConstraints}
              dragElastic={0.08}
              dragTransition={{ power: 0.25, timeConstant: 260 }}
              onDragStart={() => {
                if (dragClearTimerRef.current) {
                  window.clearTimeout(dragClearTimerRef.current);
                }
                isDraggingRef.current = true;
              }}
              onDragEnd={() => {
                dragClearTimerRef.current = window.setTimeout(() => {
                  isDraggingRef.current = false;
                }, 90);
              }}
              style={{ x: railX, willChange: 'transform' }}
              data-testid="atelier-rail-track"
              className="flex items-start gap-3 sm:gap-5 lg:gap-6 px-5 sm:px-8 cursor-grab active:cursor-grabbing select-none touch-pan-y"
            >
              {RAIL_GARMENTS.map((garment, idx) => (
                <RailHangerItem
                  key={garment.id}
                  garment={garment}
                  index={idx}
                  language={language}
                  currency={t.common.currency}
                  swingRotate={swingRotate}
                  isSelected={selectedId === garment.id}
                  isAnySelected={Boolean(selectedId)}
                  prefersReducedMotion={prefersReducedMotion}
                  isDraggingRef={isDraggingRef}
                  onSelect={handleOpenGarment}
                />
              ))}
            </motion.div>
          </div>

          {/* IN-CONTAINER SHARED-ELEMENT DETAIL VIEW */}
          <AnimatePresence>
            {selectedGarment && (
              <motion.div
                key="atelier-rail-detail"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                data-testid="atelier-rail-detail"
                className="relative z-20 px-5 sm:px-6 pb-6 pt-2 flex items-center sm:min-h-[470px]"
              >
                <div className="w-full grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-4 sm:gap-6 md:gap-8 items-center">
                  {/* Left-center: Selected Garment Hanging from Single Hook (reserves space for XL 1.15x scale) */}
                  <div className="relative flex flex-col items-center justify-start pt-1 pb-2 min-h-[345px] sm:min-h-[410px]">
                    {/* Single Short Champagne Peg for the Hook */}
                    <div
                      aria-hidden="true"
                      className="w-24 h-[4px] rounded-full bg-gradient-to-b from-[#EFE5D2] via-[#C9B796] to-[#9F8C6C] shadow-[0_4px_10px_rgba(36,25,28,0.12)]"
                    />

                    {/* Hanger + Garment Container (hanger sits outside scale wrapper so hanger NEVER scales) */}
                    <div
                      key={selectedGarment.id}
                      className="relative -mt-[11px] flex flex-col items-center w-[166px] sm:w-[222px] lg:w-[242px]"
                    >
                      <div className="relative z-10 flex justify-center pointer-events-none">
                        <ChampagneHangerSvg hookWidth={46} />
                      </div>

                      {/* Reserved downward headroom for 1.15x XL garment scale */}
                      <div className="relative w-full pb-12 sm:pb-14">
                        {/* Shared-Element layoutId Wrapper (NEVER scaled by size, NEVER unmounted on color/view) */}
                        <motion.div
                          layoutId={`rail-garment-${selectedGarment.id}`}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.15 }
                              : { type: 'spring', stiffness: 260, damping: 28 }
                          }
                          style={{ willChange: 'transform' }}
                          className="relative -mt-2 w-full aspect-[11/13.5]"
                        >
                          {/* Inner Scale Wrapper anchored at top center so garment grows downward from hanger */}
                          <motion.div
                            ref={detailStageRef}
                            data-testid="rail-garment-scale-wrapper"
                            style={{
                              scale: garmentScale,
                              transformOrigin: 'top center',
                              willChange: 'transform',
                            }}
                            className="relative w-full h-full"
                          >
                            {/* Opacity-only 250ms crossfade between colors and front/back views */}
                            <AnimatePresence mode="popLayout" initial={false}>
                              <motion.div
                                key={`${selectedGarment.id}-${selectedColor}-${selectedView}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{
                                  duration: prefersReducedMotion ? 0.05 : 0.25,
                                  ease: 'easeOut',
                                }}
                                style={{ willChange: 'opacity' }}
                                className="absolute inset-0 w-full h-full"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={detailDisplaySrc}
                                  alt={`${selectedGarment.name[language]} (${selectedView})`}
                                  crossOrigin="anonymous"
                                  width={440}
                                  height={540}
                                  decoding="async"
                                  draggable={false}
                                  data-testid="rail-detail-garment-img"
                                  data-fly-product-id={linkedProduct?.id ?? selectedGarment.id}
                                  data-rail-active-img={`${selectedGarment.id}-${selectedColor}-${selectedView}`}
                                  style={
                                    isTaintedFallback
                                      ? { filter: `url(#rail-svg-recolor-${selectedColor})` }
                                      : undefined
                                  }
                                  className="w-full h-full object-contain object-center select-none pointer-events-none"
                                />
                              </motion.div>
                            </AnimatePresence>
                          </motion.div>
                        </motion.div>
                      </div>
                    </div>

                    {/* Floating Size Label anchored below reserved garment area */}
                    <div className="mt-1 flex justify-center">
                      <span
                        data-testid="rail-garment-size-badge"
                        className="inline-flex items-center rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3 py-1 text-[11px] font-semibold tracking-wide text-[var(--color-text-accent)] shadow-xs"
                      >
                        {t.home.railSizeBadge.replace('{size}', selectedSize)}
                      </span>
                    </div>
                  </div>

                  {/* Right Side: Minimal Product Controls */}
                  <motion.div
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                    transition={{
                      duration: 0.3,
                      delay: prefersReducedMotion ? 0 : 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex flex-col space-y-4 max-w-md mx-auto md:mx-0 w-full"
                  >
                    {/* Counter + Prev/Next + Close × */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          data-testid="rail-detail-counter"
                          className="text-xs font-semibold tracking-[0.2em] text-[var(--color-text-muted)] tabular-nums"
                        >
                          {formatRailCounter(selectedIndex, RAIL_GARMENTS.length)}
                        </span>
                        <div className="flex items-center gap-1" dir="ltr">
                          <button
                            type="button"
                            onClick={() => handleStepGarment('prev')}
                            aria-label="Previous garment"
                            data-testid="rail-detail-prev"
                            className="w-7 h-7 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] inline-flex items-center justify-center transition-colors"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStepGarment('next')}
                            aria-label="Next garment"
                            data-testid="rail-detail-next"
                            className="w-7 h-7 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)] text-[var(--color-text-primary)] inline-flex items-center justify-center transition-colors"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleCloseDetail}
                        data-testid="rail-detail-close"
                        className="rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] px-4 py-1.5 text-xs font-semibold text-[var(--color-button-secondary-text)] hover:text-[var(--color-ink-on-pink)] transition-colors"
                      >
                        {t.home.railClose}
                      </button>
                    </div>

                    {/* Serif Product Name & Price */}
                    <div>
                      <h3
                        data-testid="rail-detail-title"
                        className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-[var(--color-text-primary)]"
                      >
                        <AtelierProximityText>{selectedGarment.name[language]}</AtelierProximityText>
                      </h3>
                      <p
                        data-testid="rail-detail-price"
                        className="mt-1 text-lg font-semibold tabular-nums text-[var(--color-text-accent)]"
                      >
                        {t.common.currency}
                        {selectedGarment.price}
                      </p>
                    </div>

                    {/* Front / Back Toggle with Underline Indicator */}
                    <div className="flex items-center gap-6 border-b border-[var(--color-border)] pb-0.5">
                      {(['front', 'back'] as const).map((side) => {
                        const active = selectedView === side;
                        return (
                          <button
                            key={side}
                            type="button"
                            onClick={() =>
                              setDetailState((prev) => ({ ...prev, selectedView: side }))
                            }
                            aria-pressed={active}
                            data-testid={`rail-view-${side}`}
                            className={`relative pb-2 text-sm font-medium transition-colors ${
                              active
                                ? 'text-[var(--color-text-primary)]'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                            }`}
                          >
                            {side === 'front' ? t.home.railFront : t.home.railBack}
                            {active && (
                              <motion.span
                                layoutId="rail-side-underline"
                                transition={
                                  prefersReducedMotion
                                    ? { duration: 0.05 }
                                    : { type: 'spring', stiffness: 360, damping: 32 }
                                }
                                className="absolute inset-x-0 -bottom-[1px] h-[2px] rounded-full bg-[var(--color-text-accent)]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Color Swatch Dots (first dot = product original image) */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {orderedSwatches.map((sw) => {
                          const isSwActive = selectedColor === sw.id;
                          return (
                            <button
                              key={sw.id}
                              type="button"
                              onClick={() =>
                                setDetailState((prev) => ({ ...prev, selectedColor: sw.id }))
                              }
                              aria-label={swatchLabels[sw.id]}
                              aria-pressed={isSwActive}
                              title={swatchLabels[sw.id]}
                              data-testid={`rail-swatch-${sw.id}`}
                              className={`w-6 h-6 rounded-full border border-black/15 transition-transform ${
                                isSwActive
                                  ? 'ring-2 ring-offset-2 ring-offset-[var(--color-surface)] ring-[var(--color-text-accent)] scale-110'
                                  : 'hover:scale-105'
                              }`}
                              style={{ backgroundColor: sw.hex }}
                            />
                          );
                        })}
                      </div>
                      <span
                        data-testid="rail-selected-color-label"
                        className="text-xs font-medium text-[var(--color-text-secondary)]"
                      >
                        {swatchLabels[selectedColor]}
                      </span>
                    </div>

                    {/* Size Selector with Round Pills (XS, S, M, L, XL) + Confirmation Line */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--color-text-muted)]">
                        {t.home.railSize}
                      </span>
                      <motion.div
                        style={{ x: sizeRowX, willChange: 'transform' }}
                        data-testid="rail-size-row"
                        className="flex items-center gap-2"
                      >
                        {selectedGarment.sizes.map((sz) => {
                          const isSzActive = selectedSize === sz;
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => {
                                setDetailState((prev) => ({ ...prev, selectedSize: sz }));
                                setSizeRequiredHint(false);
                              }}
                              aria-pressed={isSzActive}
                              data-testid={`rail-size-${sz}`}
                              className={`w-10 h-10 rounded-full text-xs font-semibold transition-colors ${
                                isSzActive
                                  ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                                  : 'bg-[var(--color-background-secondary)] border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </motion.div>
                      <p
                        data-testid="rail-size-confirmation"
                        className={`min-h-[18px] text-xs font-medium transition-opacity duration-150 ${
                          selectedSize
                            ? 'opacity-100 text-[var(--color-text-secondary)]'
                            : sizeRequiredHint
                              ? 'opacity-100 text-[var(--color-text-accent)]'
                              : 'opacity-0'
                        }`}
                      >
                        {selectedSize
                          ? t.home.railSizeSelected.replace('{size}', selectedSize)
                          : sizeRequiredHint
                            ? t.home.railSelectSizePrompt
                            : '\u00A0'}
                      </p>
                    </div>

                    {/* Full-width Add to Cart Pill + Favorite Toggle */}
                    <div className="flex items-center gap-2.5 pt-0.5">
                      <button
                        type="button"
                        onClick={handleDetailAddToCart}
                        aria-disabled={!selectedSize}
                        data-testid="rail-add-to-cart"
                        className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] active:bg-[var(--color-button-primary-active)] text-[var(--color-button-primary-text)] py-3 px-6 text-sm font-semibold shadow-[var(--shadow-sm)] transition-all duration-200 ${
                          selectedSize ? 'opacity-100' : 'opacity-50 cursor-not-allowed'
                        }`}
                      >
                        {addedFeedback ? (
                          <>
                            <Check className="w-4 h-4" />
                            {t.home.railAddedToCart}
                          </>
                        ) : (
                          t.home.railAddToCart
                        )}
                      </button>

                      {linkedProduct && (
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(linkedProduct.id)}
                          aria-label={t.productModal.saveFavorite}
                          aria-pressed={isDetailFavorite}
                          data-testid="rail-favorite-btn"
                          className={`w-11 h-11 rounded-full border border-[var(--color-border)] inline-flex items-center justify-center transition-colors shrink-0 ${
                            isDetailFavorite
                              ? 'bg-[var(--color-selected)] text-[var(--color-heart)]'
                              : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] hover:bg-[var(--color-hover)]'
                          }`}
                        >
                          <Heart
                            className="w-4 h-4"
                            fill={isDetailFavorite ? 'currentColor' : 'none'}
                          />
                        </button>
                      )}
                    </div>

                    {/* Small "View in the shop" Link */}
                    {linkedProduct && (
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenProductDetail(linkedProduct)}
                          data-testid="rail-view-in-shop"
                          className="text-xs font-medium underline underline-offset-4 text-[var(--color-text-secondary)] hover:text-[var(--color-text-accent)] transition-colors"
                        >
                          {t.home.railViewInShop}
                        </button>
                      </div>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </LayoutGroup>
  );
}

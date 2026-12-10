'use client';

import React, { useEffect, useRef } from 'react';
import {
  PROXIMITY_ACTIVATION_DISTANCE_PX,
  PROXIMITY_FADE_TRANSITION,
  PROXIMITY_HIGHLIGHT_GRADIENT,
  PROXIMITY_RADIUS_PX,
  computeProximityTarget,
  stepProximityPosition,
} from '@/lib/proximity-heading';
import { cn } from '@/lib/utils';

interface ProximityEntry {
  container: HTMLSpanElement;
  overlay: HTMLSpanElement;
  x: number;
  y: number;
  wasActive: boolean;
}

const entries = new Set<ProximityEntry>();

let pointerX = -9999;
let pointerY = -9999;
let pointerInside = false;
let listenersAttached = false;
let rafId: number | null = null;
let lastFrameTime = 0;

function supportsHoverMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  const finePointer =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
    window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return finePointer && !reducedMotion;
}

function tickProximity(now: number) {
  rafId = null;

  if (!supportsHoverMotion()) {
    for (const entry of entries) {
      if (entry.wasActive) {
        entry.wasActive = false;
        entry.overlay.style.opacity = '0';
      }
    }
    return;
  }

  const dtSeconds = lastFrameTime > 0 ? (now - lastFrameTime) / 1000 : 0.016;
  lastFrameTime = now;

  const viewportHeight = window.innerHeight || 900;
  let needsAnotherFrame = false;

  for (const entry of entries) {
    const rect = entry.container.getBoundingClientRect();
    const outOfViewport =
      rect.width <= 0 ||
      rect.height <= 0 ||
      rect.bottom < -120 ||
      rect.top > viewportHeight + 120;

    if (!pointerInside || outOfViewport) {
      if (entry.wasActive) {
        entry.wasActive = false;
        entry.overlay.style.opacity = '0';
      }
      continue;
    }

    const target = computeProximityTarget(
      pointerX,
      pointerY,
      rect,
      PROXIMITY_ACTIVATION_DISTANCE_PX
    );

    if (target.active) {
      const isEntering = !entry.wasActive;
      const step = stepProximityPosition(
        entry.x,
        entry.y,
        target.localX,
        target.localY,
        dtSeconds,
        isEntering
      );

      entry.x = step.x;
      entry.y = step.y;
      entry.overlay.style.setProperty('--hl-x', `${entry.x.toFixed(1)}px`);
      entry.overlay.style.setProperty('--hl-y', `${entry.y.toFixed(1)}px`);

      if (isEntering) {
        entry.wasActive = true;
        entry.overlay.style.opacity = '1';
      }

      if (!step.settled) {
        needsAnotherFrame = true;
      }
    } else if (entry.wasActive) {
      entry.wasActive = false;
      entry.overlay.style.opacity = '0';
    }
  }

  if (needsAnotherFrame) {
    rafId = window.requestAnimationFrame(tickProximity);
  }
}

function scheduleProximityTick() {
  if (typeof window === 'undefined') return;
  if (rafId === null) {
    lastFrameTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    rafId = window.requestAnimationFrame(tickProximity);
  }
}

function handleDocumentPointerMove(e: PointerEvent | MouseEvent) {
  if ('pointerType' in e && e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
    return;
  }
  pointerX = e.clientX;
  pointerY = e.clientY;
  pointerInside = true;
  scheduleProximityTick();
}

function handleDocumentPointerLeave() {
  pointerInside = false;
  scheduleProximityTick();
}

function handleWindowMouseOut(e: MouseEvent) {
  if (!e.relatedTarget) {
    pointerInside = false;
    scheduleProximityTick();
  }
}

function handleScrollUpdate() {
  if (pointerInside) {
    scheduleProximityTick();
  }
}

function attachGlobalListeners() {
  if (listenersAttached || typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }
  listenersAttached = true;
  document.addEventListener('pointermove', handleDocumentPointerMove, { passive: true });
  document.addEventListener('mouseleave', handleDocumentPointerLeave);
  window.addEventListener('mouseout', handleWindowMouseOut);
  window.addEventListener('blur', handleDocumentPointerLeave);
  window.addEventListener('scroll', handleScrollUpdate, { passive: true, capture: true });
}

function detachGlobalListeners() {
  if (!listenersAttached || typeof document === 'undefined' || typeof window === 'undefined') {
    return;
  }
  listenersAttached = false;
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  document.removeEventListener('pointermove', handleDocumentPointerMove);
  document.removeEventListener('mouseleave', handleDocumentPointerLeave);
  window.removeEventListener('mouseout', handleWindowMouseOut);
  window.removeEventListener('blur', handleDocumentPointerLeave);
  window.removeEventListener('scroll', handleScrollUpdate, { capture: true });
}

interface AtelierProximityTextProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Renders localized cursor-proximity rose-pink radial highlighting on primary
 * editorial headings without affecting Arabic cursive shaping, typography layout,
 * or non-heading copy.
 */
export function AtelierProximityText({ children, className }: AtelierProximityTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const overlayRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const overlay = overlayRef.current;
    if (!container || !overlay) return;

    const entry: ProximityEntry = {
      container,
      overlay,
      x: -240,
      y: -240,
      wasActive: false,
    };

    entries.add(entry);
    attachGlobalListeners();
    if (pointerInside) {
      scheduleProximityTick();
    }

    return () => {
      entries.delete(entry);
      if (entries.size === 0) {
        detachGlobalListeners();
      }
    };
  }, []);

  return (
    <span
      ref={containerRef}
      data-proximity-heading="true"
      style={{
        textWrap: 'inherit',
        whiteSpace: 'inherit',
        overflow: 'inherit',
        textOverflow: 'inherit',
      }}
      className={cn('relative inline-block max-w-full align-baseline', className)}
    >
      <span
        className="relative"
        style={{
          textWrap: 'inherit',
          whiteSpace: 'inherit',
          overflow: 'inherit',
          textOverflow: 'inherit',
        }}
      >
        {children}
      </span>
      <span
        ref={overlayRef}
        aria-hidden="true"
        data-proximity-overlay="true"
        className="pointer-events-none select-none absolute inset-0"
        style={{
          textWrap: 'inherit',
          whiteSpace: 'inherit',
          overflow: 'inherit',
          textOverflow: 'inherit',
          color: 'transparent',
          WebkitTextFillColor: 'transparent',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          opacity: 0,
          transition: PROXIMITY_FADE_TRANSITION,
          backgroundImage: PROXIMITY_HIGHLIGHT_GRADIENT,
        }}
      >
        {children}
      </span>
    </span>
  );
}

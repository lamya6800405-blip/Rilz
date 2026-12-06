'use client';

import React, { useEffect, useRef } from 'react';
import {
  CURSOR_HOTSPOT_X,
  CURSOR_HOTSPOT_Y,
  CURSOR_LERP_FACTOR,
  classifyCursorTarget,
  formatCursorTranslate3d,
  lerpCursorPosition,
  type AtelierCursorState,
} from '@/lib/atelier-cursor';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

export function AtelierCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    try {
      window.sessionStorage.removeItem('rilz_chunk_reload_once_v1');
    } catch {
      // Ignore sessionStorage restrictions
    }

    const mediaQuery = window.matchMedia(FINE_POINTER_QUERY);
    let cleanupActiveListeners: (() => void) | null = null;

    const activate = () => {
      if (cleanupActiveListeners) return;
      const el = cursorRef.current;
      if (!el) return;

      const root = document.documentElement;
      root.classList.add('atelier-cursor-active');

      let targetX = -100;
      let targetY = -100;
      let currentX = -100;
      let currentY = -100;
      let hasMoved = false;
      let isInsideWindow = false;
      let isInputHidden = false;
      let isPointerDown = false;
      let currentState: AtelierCursorState = 'default';
      let rafId: number | null = null;

      const syncVisibilityAttr = () => {
        const visible = hasMoved && isInsideWindow && !isInputHidden;
        el.setAttribute('data-visible', visible ? 'true' : 'false');
        el.setAttribute('data-input-hidden', isInputHidden ? 'true' : 'false');
      };

      const applyStateAttr = (nextState: AtelierCursorState, nextInputHidden: boolean) => {
        if (currentState !== nextState) {
          currentState = nextState;
          el.setAttribute('data-state', nextState);
        }
        if (isInputHidden !== nextInputHidden) {
          isInputHidden = nextInputHidden;
          syncVisibilityAttr();
        }
      };

      const renderFrame = () => {
        rafId = null;
        currentX = lerpCursorPosition(currentX, targetX, CURSOR_LERP_FACTOR);
        currentY = lerpCursorPosition(currentY, targetY, CURSOR_LERP_FACTOR);
        el.style.transform = formatCursorTranslate3d(
          currentX,
          currentY,
          CURSOR_HOTSPOT_X,
          CURSOR_HOTSPOT_Y
        );

        if (
          Math.abs(targetX - currentX) >= 0.05 ||
          Math.abs(targetY - currentY) >= 0.05
        ) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      const scheduleFrame = () => {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      const inspectTarget = (eventTarget: EventTarget | null) => {
        // Keep the needle steady while actively dragging (e.g., Atelier Rail)
        if (isPointerDown) return;
        const targetEl = eventTarget instanceof Element ? eventTarget : null;
        const result = classifyCursorTarget(targetEl);
        applyStateAttr(result.state, result.hideForInput);
      };

      const handlePointerMove = (e: PointerEvent | MouseEvent) => {
        if ('pointerType' in e && e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
          return;
        }

        targetX = e.clientX;
        targetY = e.clientY;
        isInsideWindow = true;

        if (!hasMoved) {
          hasMoved = true;
          currentX = targetX;
          currentY = targetY;
          el.style.transform = formatCursorTranslate3d(
            currentX,
            currentY,
            CURSOR_HOTSPOT_X,
            CURSOR_HOTSPOT_Y
          );
          inspectTarget(e.target);
          syncVisibilityAttr();
          return;
        }

        inspectTarget(e.target);
        syncVisibilityAttr();
        scheduleFrame();
      };

      const handleMouseOver = (e: MouseEvent) => {
        inspectTarget(e.target);
      };

      const handlePointerDown = (e: PointerEvent | MouseEvent) => {
        if ('pointerType' in e && e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
          return;
        }
        isPointerDown = true;
        el.setAttribute('data-pressed', 'true');
        inspectTarget(e.target);
        isInputHidden = classifyCursorTarget(
          e.target instanceof Element ? e.target : null
        ).hideForInput;
        syncVisibilityAttr();
      };

      const handlePointerUp = (e: PointerEvent | MouseEvent) => {
        isPointerDown = false;
        el.setAttribute('data-pressed', 'false');
        const hit =
          typeof document.elementFromPoint === 'function'
            ? document.elementFromPoint(e.clientX, e.clientY)
            : e.target instanceof Element
              ? e.target
              : null;
        inspectTarget(hit);
      };

      const handleMouseLeaveDocument = () => {
        isInsideWindow = false;
        isPointerDown = false;
        el.setAttribute('data-pressed', 'false');
        syncVisibilityAttr();
      };

      const handleWindowMouseOut = (e: MouseEvent) => {
        if (!e.relatedTarget) {
          isInsideWindow = false;
          syncVisibilityAttr();
        }
      };

      const handleWindowBlur = () => {
        isInsideWindow = false;
        isPointerDown = false;
        el.setAttribute('data-pressed', 'false');
        syncVisibilityAttr();
      };

      const handleFocusIn = (e: FocusEvent) => {
        const targetEl = e.target instanceof Element ? e.target : null;
        const result = classifyCursorTarget(targetEl);
        if (result.hideForInput) {
          applyStateAttr('default', true);
        }
      };

      el.setAttribute('data-state', 'default');
      el.setAttribute('data-pressed', 'false');
      el.setAttribute('data-visible', 'false');
      el.setAttribute('data-input-hidden', 'false');

      document.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('mouseover', handleMouseOver, { passive: true });
      document.addEventListener('pointerdown', handlePointerDown, { passive: true });
      window.addEventListener('pointerup', handlePointerUp, { passive: true });
      window.addEventListener('pointercancel', handlePointerUp, { passive: true });
      document.addEventListener('mouseleave', handleMouseLeaveDocument);
      window.addEventListener('mouseout', handleWindowMouseOut);
      window.addEventListener('blur', handleWindowBlur);
      document.addEventListener('focusin', handleFocusIn);

      cleanupActiveListeners = () => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
        }
        document.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('mouseover', handleMouseOver);
        document.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);
        document.removeEventListener('mouseleave', handleMouseLeaveDocument);
        window.removeEventListener('mouseout', handleWindowMouseOut);
        window.removeEventListener('blur', handleWindowBlur);
        document.removeEventListener('focusin', handleFocusIn);
        root.classList.remove('atelier-cursor-active');
        el.setAttribute('data-visible', 'false');
        cleanupActiveListeners = null;
      };
    };

    const syncMedia = () => {
      if (mediaQuery.matches) {
        activate();
      } else if (cleanupActiveListeners) {
        cleanupActiveListeners();
      }
    };

    syncMedia();
    mediaQuery.addEventListener('change', syncMedia);

    return () => {
      mediaQuery.removeEventListener('change', syncMedia);
      if (cleanupActiveListeners) {
        cleanupActiveListeners();
      }
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      data-testid="atelier-cursor"
      data-state="default"
      data-pressed="false"
      data-visible="false"
      data-input-hidden="false"
      className="atelier-cursor"
    >
      <div className="atelier-cursor-inner">
        <svg
          width="46"
          height="46"
          viewBox="0 0 46 46"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="atelier-cursor-svg"
        >
          {/* Thread looping through the needle eye and trailing into loose strands (State D) */}
          <g className="atelier-cursor-thread">
            {/* Short gentle tail arch passing through & above-left of the eye */}
            <path
              d="M32.8 13.5C30.1 11.4 26.6 11.5 23.8 13.8"
              stroke="var(--cursor-thread-color)"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
            {/* Primary organic S-curve strand cascading down-right */}
            <path
              d="M32.6 13.3C35.7 14.3 36.8 18.7 36.1 23.4C35.4 27.6 38.4 31.3 42.9 31.8"
              stroke="var(--cursor-thread-color)"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
            {/* Secondary delicate curved loose strand */}
            <path
              d="M36.0 21.8C34.2 26.8 34.9 32.8 38.8 37.3"
              stroke="var(--cursor-thread-color)"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </g>

          {/* Slender diagonal sewing needle: tip at bottom-left (2, 44), hollow eye at top-right */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M2 44L29.6 13.7C32.3 10.8 35.1 9.0 36.5 10.3C37.8 11.6 35.9 14.5 33.1 17.2L2 44ZM30.6 15.6C32.0 13.7 33.7 12.0 34.9 11.6C34.5 12.8 32.8 14.5 31.0 15.9L30.6 15.6Z"
            fill="var(--cursor-needle-color)"
            stroke="var(--cursor-needle-rim)"
            strokeWidth="0.45"
            strokeLinejoin="round"
          />

          {/* Subtle polished metallic highlight along the shaft */}
          <path
            d="M6.4 39.2L29.1 14.9"
            stroke="var(--cursor-needle-highlight)"
            strokeWidth="0.72"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* AI state sparkles near the needle eye (State E) */}
          <g className="atelier-cursor-sparkles">
            <path
              className="atelier-cursor-sparkle atelier-cursor-sparkle-1"
              d="M28.5 1.2Q28.5 4.8 32.1 4.8Q28.5 4.8 28.5 8.4Q28.5 4.8 24.9 4.8Q28.5 4.8 28.5 1.2Z"
              fill="var(--cursor-sparkle-pink)"
              stroke="var(--cursor-thread-color)"
              strokeWidth="0.32"
              strokeOpacity="0.42"
            />
            <path
              className="atelier-cursor-sparkle atelier-cursor-sparkle-2"
              d="M23.6 5.8Q23.6 8.2 26.0 8.2Q23.6 8.2 23.6 10.6Q23.6 8.2 21.2 8.2Q23.6 8.2 23.6 5.8Z"
              fill="var(--cursor-sparkle-gold)"
              stroke="var(--cursor-needle-color)"
              strokeWidth="0.28"
              strokeOpacity="0.35"
            />
            <path
              className="atelier-cursor-sparkle atelier-cursor-sparkle-3"
              d="M33.8 3.7Q33.8 5.8 35.9 5.8Q33.8 5.8 33.8 7.9Q33.8 5.8 31.7 5.8Q33.8 5.8 33.8 3.7Z"
              fill="var(--cursor-sparkle-pink)"
              stroke="var(--cursor-thread-color)"
              strokeWidth="0.28"
              strokeOpacity="0.38"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Language, MainView, UserRole } from '@/lib/types';
import {
  buildRoundedPerimeterPath,
  computeDocumentScrollProgress,
  computeThreadDashState,
} from '@/lib/header-scroll-thread';

interface HeaderScrollThreadProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  language: Language;
  activeView: MainView;
  role: UserRole;
}

const HEADER_THREAD_GRADIENT_ID = 'rilz-header-scroll-thread-gradient';

export function HeaderScrollThread({
  containerRef,
  language,
  activeView,
  role,
}: HeaderScrollThreadProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const gradientId = HEADER_THREAD_GRADIENT_ID;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const totalLengthRef = useRef<number>(0);
  const scrollRafRef = useRef<number | null>(null);
  const measureRafRef = useRef<number | null>(null);

  const applyScrollProgress = useCallback(() => {
    const svgEl = svgRef.current;
    const pathEl = pathRef.current;
    if (!svgEl || !pathEl) return;

    const totalLength = totalLengthRef.current;
    if (totalLength <= 0) {
      svgEl.style.opacity = '0';
      svgEl.dataset.scrollProgress = '0';
      return;
    }

    const docEl = document.documentElement;
    const scrollTop = window.scrollY ?? docEl.scrollTop ?? 0;
    const progress = computeDocumentScrollProgress({
      scrollTop,
      scrollHeight: docEl.scrollHeight,
      clientHeight: docEl.clientHeight,
    });

    const dash = computeThreadDashState(progress, totalLength);
    pathEl.style.strokeDasharray = dash.dashArray;
    pathEl.style.strokeDashoffset = `${dash.dashOffset}`;
    svgEl.style.opacity = dash.visible ? (prefersReducedMotion ? '0.78' : '0.92') : '0';
    svgEl.dataset.scrollProgress = progress.toFixed(4);
  }, [prefersReducedMotion]);

  const measureAndUpdatePath = useCallback(() => {
    const containerEl = containerRef.current;
    const svgEl = svgRef.current;
    const pathEl = pathRef.current;
    if (!containerEl || !svgEl || !pathEl || typeof window === 'undefined') return;

    const cs = window.getComputedStyle(containerEl);
    const width = containerEl.offsetWidth;
    const height = containerEl.offsetHeight;
    const borderLeft = parseFloat(cs.borderLeftWidth) || 0;
    const borderTop = parseFloat(cs.borderTopWidth) || 0;
    const borderRadius = parseFloat(cs.borderTopLeftRadius) || 0;
    const direction =
      document.documentElement.dir === 'rtl' || cs.direction === 'rtl'
        ? 'rtl'
        : 'ltr';

    const geometry = buildRoundedPerimeterPath({
      width,
      height,
      borderRadius,
      inset: 0.5,
      direction,
    });

    if (!geometry.valid) {
      totalLengthRef.current = 0;
      svgEl.style.opacity = '0';
      svgEl.dataset.perimeterLength = '0';
      return;
    }

    svgEl.style.left = `${-borderLeft}px`;
    svgEl.style.top = `${-borderTop}px`;
    svgEl.style.width = `${geometry.viewBoxWidth}px`;
    svgEl.style.height = `${geometry.viewBoxHeight}px`;
    svgEl.setAttribute(
      'viewBox',
      `0 0 ${geometry.viewBoxWidth} ${geometry.viewBoxHeight}`
    );

    pathEl.setAttribute('d', geometry.pathD);

    let measuredLength = geometry.totalLength;
    try {
      if (typeof pathEl.getTotalLength === 'function') {
        const svgLen = pathEl.getTotalLength();
        if (Number.isFinite(svgLen) && svgLen > 0) {
          measuredLength = svgLen;
        }
      }
    } catch {
      // Fallback cleanly to exact analytic perimeter length
    }

    totalLengthRef.current = measuredLength;
    svgEl.dataset.perimeterLength = measuredLength.toFixed(2);
    svgEl.dataset.cornerRadius = geometry.radius.toFixed(2);
    svgEl.dataset.direction = direction;

    applyScrollProgress();
  }, [applyScrollProgress, containerRef]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const scheduleScrollSync = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        applyScrollProgress();
      });
    };

    const scheduleGeometrySync = () => {
      if (measureRafRef.current !== null) {
        window.cancelAnimationFrame(measureRafRef.current);
      }
      measureRafRef.current = window.requestAnimationFrame(() => {
        measureRafRef.current = null;
        measureAndUpdatePath();
      });
    };

    scheduleGeometrySync();

    let resizeObserver: ResizeObserver | null = null;
    const containerEl = containerRef.current;
    if (containerEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleGeometrySync);
      resizeObserver.observe(containerEl);
    }

    let documentObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      documentObserver = new ResizeObserver(scheduleScrollSync);
      documentObserver.observe(document.body);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(scheduleGeometrySync).catch(() => {});
    }

    window.addEventListener('scroll', scheduleScrollSync, { passive: true });
    window.addEventListener('resize', scheduleGeometrySync, { passive: true });

    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      if (measureRafRef.current !== null) {
        window.cancelAnimationFrame(measureRafRef.current);
        measureRafRef.current = null;
      }
      resizeObserver?.disconnect();
      documentObserver?.disconnect();
      window.removeEventListener('scroll', scheduleScrollSync);
      window.removeEventListener('resize', scheduleGeometrySync);
    };
  }, [
    applyScrollProgress,
    containerRef,
    measureAndUpdatePath,
    language,
    activeView,
    role,
  ]);

  return (
    <svg
      ref={svgRef}
      data-testid="header-scroll-thread"
      aria-hidden="true"
      fill="none"
      className={`pointer-events-none absolute z-[4] overflow-visible select-none [--rilz-thread-a:#A85B72] [--rilz-thread-b:#782C43] [--rilz-thread-c:#B96E84] dark:[--rilz-thread-a:#D898AA] dark:[--rilz-thread-b:#B86B82] dark:[--rilz-thread-c:#E4B6C4] ${
        prefersReducedMotion ? 'transition-none' : 'transition-opacity duration-200 ease-out'
      }`}
      style={{
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        opacity: 0,
      }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: 'var(--rilz-thread-a)' }} />
          <stop offset="35%" style={{ stopColor: 'var(--rilz-thread-b)' }} />
          <stop offset="68%" style={{ stopColor: 'var(--rilz-thread-c)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--rilz-thread-b)' }} />
        </linearGradient>
      </defs>
      <path
        ref={pathRef}
        data-testid="header-scroll-thread-path"
        stroke={`url(#${gradientId})`}
        strokeWidth={1.45}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

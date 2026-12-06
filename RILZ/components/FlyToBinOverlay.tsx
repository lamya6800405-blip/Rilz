'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { RectBox } from '@/lib/fly-to-cart';
import {
  FLY_TO_BIN_DURATION_MS,
  computeFlyToBinCurve,
  resolveFallbackBinTarget,
  sampleFlyToBinFrame,
} from '@/lib/fly-to-bin';

export interface FlyToBinFlight {
  id: string;
  variantKey: string;
  productId: string;
  selectedColor: string;
  selectedSize: string;
  imageSrc: string;
  fallbackSrc?: string;
  alt: string;
  sourceRect: RectBox;
  targetRect: RectBox;
  viewportWidth: number;
  viewportHeight: number;
  isRtl: boolean;
}

interface FlyToBinItemProps {
  flight: FlyToBinFlight;
  reducedMotion: boolean;
  getLiveTargetRect: () => RectBox | null;
  onArrive: (flight: FlyToBinFlight) => void;
  onComplete: (flight: FlyToBinFlight) => void;
}

function FlyToBinItem({
  flight,
  reducedMotion,
  getLiveTargetRect,
  onArrive,
  onComplete,
}: FlyToBinItemProps) {
  const cloneRef = useRef<HTMLDivElement | null>(null);
  const arrivedRef = useRef(false);
  const completedRef = useRef(false);

  const getLiveTargetRectRef = useRef(getLiveTargetRect);
  const onArriveRef = useRef(onArrive);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    getLiveTargetRectRef.current = getLiveTargetRect;
    onArriveRef.current = onArrive;
    onCompleteRef.current = onComplete;
  }, [getLiveTargetRect, onArrive, onComplete]);

  const [activeSrc, setActiveSrc] = useState(flight.imageSrc);

  useEffect(() => {
    const el = cloneRef.current;
    if (!el) return;

    const finish = () => {
      if (!arrivedRef.current) {
        arrivedRef.current = true;
        onArriveRef.current(flight);
      }
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current(flight);
      }
    };

    if (reducedMotion) {
      el.style.transform = `translate3d(${flight.sourceRect.left.toFixed(2)}px, ${flight.sourceRect.top.toFixed(2)}px, 0) scale(0.96)`;
      el.style.opacity = '0';
      const quickTimer = window.setTimeout(finish, 170);
      return () => window.clearTimeout(quickTimer);
    }

    let rafId = 0;
    const startTime = performance.now();
    const { sourceRect, targetRect, viewportWidth, viewportHeight, isRtl } = flight;
    const halfW = sourceRect.width / 2;
    const halfH = sourceRect.height / 2;

    const applyFrame = (progress: number) => {
      const liveTarget =
        getLiveTargetRectRef.current() ??
        targetRect ??
        resolveFallbackBinTarget(viewportWidth, viewportHeight, isRtl);

      const curve = computeFlyToBinCurve(
        sourceRect,
        liveTarget,
        viewportWidth,
        viewportHeight
      );
      const frame = sampleFlyToBinFrame(curve, progress);

      const tx = frame.x - halfW;
      const ty = frame.y - halfH;

      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${frame.scale.toFixed(4)}) rotate(${frame.rotateDeg.toFixed(2)}deg)`;
      el.style.opacity = frame.opacity.toFixed(3);
      el.style.boxShadow = `0 18px 38px rgba(112, 38, 61, ${(frame.shadowOpacity * 0.9).toFixed(3)}), 0 6px 16px rgba(38, 26, 30, ${(frame.shadowOpacity * 0.45).toFixed(3)})`;

      if (frame.hasArrived && !arrivedRef.current) {
        arrivedRef.current = true;
        onArriveRef.current(flight);
      }

      return progress < 1;
    };

    applyFrame(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / FLY_TO_BIN_DURATION_MS));
      const shouldContinue = applyFrame(progress);

      if (shouldContinue) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    const safetyTimer = window.setTimeout(finish, FLY_TO_BIN_DURATION_MS + 180);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
    };
  }, [flight, reducedMotion]);

  return (
    <div
      ref={cloneRef}
      data-testid="fly-to-bin-clone"
      data-fly-bin-product-id={flight.productId}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: `${flight.sourceRect.width}px`,
        height: `${flight.sourceRect.height}px`,
        transformOrigin: 'center center',
        borderRadius: '18px',
        overflow: 'hidden',
        backgroundColor: '#FFFBF6',
        border: '1.5px solid rgba(112, 38, 61, 0.35)',
        willChange: 'transform, opacity',
        pointerEvents: 'none',
        transition: reducedMotion ? 'opacity 160ms ease, transform 160ms ease' : undefined,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={activeSrc}
        alt={flight.alt}
        loading="eager"
        decoding="sync"
        draggable={false}
        onError={() => {
          if (flight.fallbackSrc && activeSrc !== flight.fallbackSrc) {
            setActiveSrc(flight.fallbackSrc);
          }
        }}
        className="w-full h-full object-cover object-center select-none pointer-events-none"
      />
    </div>
  );
}

interface FlyToBinOverlayProps {
  mounted: boolean;
  flights: FlyToBinFlight[];
  reducedMotion: boolean;
  getLiveTargetRect: () => RectBox | null;
  onArrive: (flight: FlyToBinFlight) => void;
  onComplete: (flight: FlyToBinFlight) => void;
}

export function FlyToBinOverlay({
  mounted,
  flights,
  reducedMotion,
  getLiveTargetRect,
  onArrive,
  onComplete,
}: FlyToBinOverlayProps) {
  if (!mounted || typeof document === 'undefined' || flights.length === 0) {
    return null;
  }

  return createPortal(
    <div
      aria-hidden="true"
      data-testid="fly-to-bin-overlay"
      className="fixed inset-0 z-[120] pointer-events-none overflow-hidden"
    >
      {flights.map((flight) => (
        <FlyToBinItem
          key={flight.id}
          flight={flight}
          reducedMotion={reducedMotion}
          getLiveTargetRect={getLiveTargetRect}
          onArrive={onArrive}
          onComplete={onComplete}
        />
      ))}
    </div>,
    document.body
  );
}

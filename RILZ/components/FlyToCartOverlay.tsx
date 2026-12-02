'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FLY_TOTAL_DURATION_MS,
  computeDynamicFlyCurve,
  sampleFlyToCartFrame,
  type RectBox,
} from '@/lib/fly-to-cart';

export interface FlyToCartFlight {
  id: string;
  productId: string;
  imageSrc: string;
  fallbackSrc?: string;
  isSourceLoaded: boolean;
  alt: string;
  sourceRect: RectBox;
  targetRect: RectBox;
  viewportWidth: number;
  viewportHeight: number;
  imageFit: 'cover' | 'contain';
}

interface FlyToCartItemProps {
  flight: FlyToCartFlight;
  getLiveTargetRect: () => RectBox | null;
  onArrive: (flightId: string) => void;
  onComplete: (flightId: string) => void;
}

function FlyToCartItem({
  flight,
  getLiveTargetRect,
  onArrive,
  onComplete,
}: FlyToCartItemProps) {
  const cloneRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const arrivedRef = useRef(false);
  const completedRef = useRef(false);

  // Keep latest callbacks in refs so parent re-renders never restart an active flight
  const getLiveTargetRectRef = useRef(getLiveTargetRect);
  const onArriveRef = useRef(onArrive);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    getLiveTargetRectRef.current = getLiveTargetRect;
    onArriveRef.current = onArrive;
    onCompleteRef.current = onComplete;
  }, [getLiveTargetRect, onArrive, onComplete]);

  const [activeSrc, setActiveSrc] = useState<string>(flight.imageSrc);
  const [imgReady, setImgReady] = useState<boolean>(flight.isSourceLoaded);

  useEffect(() => {
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      setImgReady(true);
    }
  }, [activeSrc]);

  useEffect(() => {
    const el = cloneRef.current;
    if (!el) return;

    let rafId = 0;
    const startTime = performance.now();
    const { sourceRect, targetRect, viewportWidth, viewportHeight } = flight;
    const halfW = sourceRect.width / 2;
    const halfH = sourceRect.height / 2;

    const applyFrame = (progress: number) => {
      const liveTarget = getLiveTargetRectRef.current() ?? targetRect;
      const curve = computeDynamicFlyCurve(
        sourceRect,
        liveTarget,
        viewportWidth,
        viewportHeight
      );
      const frame = sampleFlyToCartFrame(curve, progress);

      const tx = frame.x - halfW;
      const ty = frame.y - halfH;

      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${frame.scale.toFixed(4)}) rotate(${frame.rotateDeg.toFixed(2)}deg)`;
      el.style.opacity = frame.opacity.toFixed(3);
      el.style.boxShadow = `0 18px 42px rgba(38, 26, 30, ${frame.shadowOpacity.toFixed(3)}), 0 4px 14px rgba(232, 185, 200, ${(frame.shadowOpacity * 0.65).toFixed(3)})`;

      if (frame.hasArrived && !arrivedRef.current) {
        arrivedRef.current = true;
        onArriveRef.current(flight.id);
      }

      return progress < 1;
    };

    // Paint initial frame synchronously before first animation tick
    applyFrame(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / FLY_TOTAL_DURATION_MS));
      const shouldContinue = applyFrame(progress);

      if (shouldContinue) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!completedRef.current) {
        completedRef.current = true;
        if (!arrivedRef.current) {
          arrivedRef.current = true;
          onArriveRef.current(flight.id);
        }
        onCompleteRef.current(flight.id);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [flight]);

  const isContain = flight.imageFit === 'contain';

  return (
    <div
      ref={cloneRef}
      data-testid="fly-to-cart-clone"
      data-fly-product-id={flight.productId}
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: `${flight.sourceRect.width}px`,
        height: `${flight.sourceRect.height}px`,
        transformOrigin: 'center center',
        borderRadius: '9999px',
        overflow: 'hidden',
        clipPath: 'inset(0 round 9999px)',
        WebkitClipPath: 'inset(0 round 9999px)',
        background: isContain
          ? 'radial-gradient(circle at 50% 42%, rgba(255, 251, 246, 0.94), rgba(242, 229, 214, 0.86))'
          : '#FFFBF6',
        border: '1.5px solid rgba(232, 185, 200, 0.72)',
        willChange: 'transform, opacity',
        pointerEvents: 'none',
      }}
    >
      {/* Graceful capsule shimmer while a lazy-loaded source image finishes decoding */}
      {!imgReady && (
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F2E5D6] via-[#FFFBF6] to-[#E8B9C8]/40 animate-pulse"
        />
      )}
      <div className={isContain ? 'relative z-10 w-full h-full p-3.5 flex items-center justify-center' : 'relative z-10 w-full h-full'}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={activeSrc}
          alt={flight.alt}
          loading="eager"
          decoding="sync"
          draggable={false}
          onLoad={() => setImgReady(true)}
          onError={() => {
            if (flight.fallbackSrc && activeSrc !== flight.fallbackSrc) {
              setActiveSrc(flight.fallbackSrc);
            } else {
              setImgReady(true);
            }
          }}
          className={`w-full h-full select-none pointer-events-none transition-opacity duration-150 ${
            isContain ? 'object-contain object-center' : 'object-cover object-center'
          } ${imgReady ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>
    </div>
  );
}

interface FlyToCartOverlayProps {
  mounted: boolean;
  flights: FlyToCartFlight[];
  getLiveTargetRect: () => RectBox | null;
  onArrive: (flightId: string) => void;
  onComplete: (flightId: string) => void;
}

export function FlyToCartOverlay({
  mounted,
  flights,
  getLiveTargetRect,
  onArrive,
  onComplete,
}: FlyToCartOverlayProps) {
  if (!mounted || typeof document === 'undefined' || flights.length === 0) {
    return null;
  }

  return createPortal(
    <div
      aria-hidden="true"
      data-testid="fly-to-cart-overlay"
      className="fixed inset-0 z-[120] pointer-events-none overflow-hidden"
    >
      {flights.map((flight) => (
        <FlyToCartItem
          key={flight.id}
          flight={flight}
          getLiveTargetRect={getLiveTargetRect}
          onArrive={onArrive}
          onComplete={onComplete}
        />
      ))}
    </div>,
    document.body
  );
}

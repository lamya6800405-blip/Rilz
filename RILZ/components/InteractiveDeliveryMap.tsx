'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronRight,
  Home,
  Info,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
} from 'lucide-react';
import type { Language } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { projectMapPoints, type OrderTrackingSnapshot } from '@/lib/order-tracking';

interface InteractiveDeliveryMapProps {
  snapshot: OrderTrackingSnapshot;
  language: Language;
  t: Translations;
  reducedMotion: boolean;
}

const MAP_WIDTH = 680;
const MAP_HEIGHT = 280;

export function InteractiveDeliveryMap({
  snapshot,
  language,
  t,
  reducedMotion,
}: InteractiveDeliveryMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeMarker, setActiveMarker] = useState<'store' | 'home' | 'courier' | null>(null);

  const projected = useMemo(() => {
    if (!snapshot.mapRouteReady || !snapshot.storeOrigin || !snapshot.customerDestination?.coords) {
      return null;
    }
    return projectMapPoints({
      origin: snapshot.storeOrigin.coords,
      destination: snapshot.customerDestination.coords,
      courier: snapshot.courierLocation,
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
      pad: 108,
    });
  }, [
    snapshot.mapRouteReady,
    snapshot.storeOrigin,
    snapshot.customerDestination,
    snapshot.courierLocation,
  ]);

  const routeMetrics = useMemo(() => {
    if (!projected) return null;
    const dx = projected.destinationPoint.x - projected.originPoint.x;
    const dy = projected.destinationPoint.y - projected.originPoint.y;
    const distance = Math.hypot(dx, dy);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    return { dx, dy, distance, angleDeg };
  }, [projected]);

  const handleZoomIn = () => setZoom((z) => Math.min(1.85, Math.round((z + 0.25) * 100) / 100));
  const handleZoomOut = () => setZoom((z) => Math.max(0.9, Math.round((z - 0.25) * 100) / 100));
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveMarker(null);
  };

  // Smooth drop-then-bounce marker animation running ONLY when panel is open, visible & !reducedMotion
  const buildDropBounceAnimate = () =>
    snapshot.shouldAnimateMarkers
      ? {
          y: [0, -13, 0, -4, 0],
        }
      : { y: 0 };

  const buildDropBounceTransition = (delaySeconds: number) =>
    snapshot.shouldAnimateMarkers
      ? {
          duration: 1.05,
          times: [0, 0.26, 0.56, 0.78, 1],
          ease: [0.22, 1, 0.36, 1] as const,
          repeat: Infinity,
          repeatDelay: 5.1,
          delay: delaySeconds,
        }
      : { duration: 0.15 };

  if (!snapshot.mapRouteReady || !projected || !routeMetrics) {
    return (
      <div
        data-testid="tracking-map-fallback"
        className="relative rounded-[24px] border-[1.75px] border-[var(--color-tracking-map-border)] bg-gradient-to-br from-[#EFE0CE] via-[#E8D5C0] to-[#E2CBB2] dark:from-[#2C2025] dark:via-[#34262C] dark:to-[#271C21] p-5 sm:p-6 overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#70263D] dark:text-[#E8B9C8]">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>{t.purchases.tracking.mapTitle}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#261A1E] dark:text-[#F4EAE3]">
              {snapshot.mapUnavailableReason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF9]/90 dark:bg-[#261A1E]/85 border border-[#70263D]/25 px-3 py-1.5 text-xs font-medium text-[#261A1E] dark:text-[#F4EAE3]">
              <Store className="w-3.5 h-3.5 text-[#70263D] dark:text-[#E8B9C8]" strokeWidth={1.6} />
              <span>{snapshot.storeName}</span>
            </div>
            {snapshot.canViewDestination && (
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF9]/90 dark:bg-[#261A1E]/85 border border-[#70263D]/25 px-3 py-1.5 text-xs font-medium text-[#261A1E] dark:text-[#F4EAE3]">
                <Home className="w-3.5 h-3.5 text-[#70263D] dark:text-[#E8B9C8]" strokeWidth={1.6} />
                <span className="max-w-[200px] truncate">{snapshot.order.shippingAddress}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="interactive-delivery-map"
      className="relative rounded-[24px] border-[1.75px] border-[var(--color-tracking-map-border)] bg-[#E8D5C0] dark:bg-[#2E2227] overflow-hidden shadow-[var(--shadow-sm)] select-none"
    >
      {/* Top Bar Inside Map: Title + Zoom Controls */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-4 py-2.5 bg-[#F4E6D6]/90 dark:bg-[#241A1E]/88 backdrop-blur-xs border-b border-[#70263D]/15 dark:border-[#DF9EB1]/15">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#70263D] dark:text-[#E8B9C8] shrink-0" strokeWidth={1.6} />
          <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#574248] dark:text-[#D5C3BA] truncate">
            {t.purchases.tracking.mapTitle}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0" dir="ltr">
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label={t.purchases.tracking.zoomOutAria}
            data-testid="map-zoom-out"
            className="w-7 h-7 rounded-full bg-[#FFFDF9] dark:bg-[#35272D] border border-[#70263D]/20 text-[#261A1E] dark:text-[#F4EAE3] hover:border-[#70263D]/50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label={t.purchases.tracking.zoomInAria}
            data-testid="map-zoom-in"
            className="w-7 h-7 rounded-full bg-[#FFFDF9] dark:bg-[#35272D] border border-[#70263D]/20 text-[#261A1E] dark:text-[#F4EAE3] hover:border-[#70263D]/50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label={t.purchases.tracking.resetViewAria}
            data-testid="map-reset-view"
            className="w-7 h-7 rounded-full bg-[#FFFDF9] dark:bg-[#35272D] border border-[#70263D]/20 text-[#70263D] dark:text-[#E8B9C8] hover:border-[#70263D]/50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Interactive Cartographic Viewport */}
      <div
        dir="ltr"
        className="relative w-full h-[240px] sm:h-[275px] overflow-hidden cursor-grab active:cursor-grabbing"
        style={{
          backgroundImage:
            'radial-gradient(circle at 22% 28%, rgba(255,253,249,0.34), transparent 54%), radial-gradient(circle at 78% 74%, rgba(232,185,200,0.22), transparent 48%)',
        }}
      >
        {/* Pan & Zoom Stage */}
        <motion.div
          drag={!reducedMotion}
          dragConstraints={{ left: -90, right: 90, top: -55, bottom: 55 }}
          dragElastic={0.12}
          animate={{ scale: zoom, x: pan.x, y: pan.y }}
          transition={reducedMotion ? { duration: 0.05 } : { type: 'spring', stiffness: 240, damping: 26 }}
          onDragEnd={(_, info) => {
            setPan((prev) => ({
              x: Math.max(-90, Math.min(90, prev.x + info.offset.x * 0.25)),
              y: Math.max(-55, Math.min(55, prev.y + info.offset.y * 0.25)),
            }));
          }}
          className="relative w-full h-full"
        >
          {/* Subtle Warm Beige Cartography Avenue Grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-45 dark:opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(112,38,61,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(112,38,61,0.12) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-4 rounded-[18px] border border-dashed border-[#70263D]/18 dark:border-[#E8B9C8]/18 pointer-events-none"
          />

          {/* Normalized Coordinate Container */}
          <div className="relative w-full h-full">
            {/* Muted Pink Route Track & Directional Route Arrows */}
            <div
              aria-hidden="true"
              style={{
                left: `${(projected.originPoint.x / MAP_WIDTH) * 100}%`,
                top: `${(projected.originPoint.y / MAP_HEIGHT) * 100}%`,
                width: `${(routeMetrics.distance / MAP_WIDTH) * 100}%`,
                transform: `rotate(${routeMetrics.angleDeg}deg)`,
                transformOrigin: '0 50%',
              }}
              className="absolute h-[3px] -mt-[1.5px] rounded-full bg-[#E8B9C8] dark:bg-[#DDA3B6]/80 shadow-[0_0_0_1px_rgba(112,38,61,0.14)] flex items-center justify-evenly pointer-events-none"
            >
              {[0, 1, 2, 3].map((idx) => (
                <ChevronRight
                  key={idx}
                  className="w-3.5 h-3.5 text-[#70263D]/70 dark:text-[#FFFDF9]/85 shrink-0"
                  strokeWidth={2}
                />
              ))}
            </div>

            {/* STORE ORIGIN MARKER (Drop & Gentle Bounce every ~6s) */}
            <div
              style={{
                left: `${(projected.originPoint.x / MAP_WIDTH) * 100}%`,
                top: `${(projected.originPoint.y / MAP_HEIGHT) * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
            >
              <motion.button
                type="button"
                data-testid="map-store-marker"
                onClick={() => setActiveMarker((m) => (m === 'store' ? null : 'store'))}
                animate={buildDropBounceAnimate()}
                transition={buildDropBounceTransition(0)}
                aria-label={`${t.purchases.tracking.storeMarkerLabel}: ${snapshot.storeName}`}
                className="relative group flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#70263D]"
              >
                <span className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#FFFDF9] dark:bg-[#261A1E] border-[1.75px] border-[#70263D] dark:border-[#E8B9C8] shadow-[0_8px_18px_rgba(38,26,30,0.18)]">
                  <Store
                    className="w-4 h-4 text-[#70263D] dark:text-[#E8B9C8]"
                    strokeWidth={1.6}
                  />
                  <span className="absolute -bottom-1 -end-1 w-4 h-4 rounded-full bg-[#E8B9C8] border border-[#70263D] flex items-center justify-center">
                    <ShoppingBag className="w-2.5 h-2.5 text-[#70263D]" strokeWidth={1.75} />
                  </span>
                </span>
                <span className="absolute top-full mt-1.5 px-2.5 py-0.5 rounded-full bg-[#FFFDF9]/95 dark:bg-[#261A1E]/95 border border-[#70263D]/25 text-[10px] font-semibold text-[#261A1E] dark:text-[#F4EAE3] whitespace-nowrap shadow-xs">
                  {snapshot.storeOrigin?.city ?? snapshot.storeName}
                </span>
              </motion.button>
            </div>

            {/* CUSTOMER HOME DESTINATION MARKER (Drop & Gentle Bounce, slight phase offset) */}
            <div
              style={{
                left: `${(projected.destinationPoint.x / MAP_WIDTH) * 100}%`,
                top: `${(projected.destinationPoint.y / MAP_HEIGHT) * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
            >
              <motion.button
                type="button"
                data-testid="map-home-marker"
                onClick={() => setActiveMarker((m) => (m === 'home' ? null : 'home'))}
                animate={buildDropBounceAnimate()}
                transition={buildDropBounceTransition(0.75)}
                aria-label={`${t.purchases.tracking.homeMarkerLabel}: ${snapshot.customerDestination?.address ?? ''}`}
                className="relative group flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#70263D]"
              >
                <span
                  className={`relative inline-flex items-center justify-center w-11 h-11 rounded-full border-[1.75px] shadow-[0_8px_18px_rgba(38,26,30,0.18)] ${
                    snapshot.isDelivered
                      ? 'bg-[#70263D] border-[#FFFDF9] text-[#FFFDF9]'
                      : 'bg-[#FFFDF9] dark:bg-[#261A1E] border-[#70263D] dark:border-[#E8B9C8] text-[#70263D] dark:text-[#E8B9C8]'
                  }`}
                >
                  <Home className="w-4 h-4" strokeWidth={1.6} />
                </span>
                <span className="absolute top-full mt-1.5 px-2.5 py-0.5 rounded-full bg-[#FFFDF9]/95 dark:bg-[#261A1E]/95 border border-[#70263D]/25 text-[10px] font-semibold text-[#261A1E] dark:text-[#F4EAE3] whitespace-nowrap max-w-[165px] truncate shadow-xs">
                  {snapshot.customerDestination?.label}
                </span>
              </motion.button>
            </div>

            {/* LIVE COURIER RILZ TROLLEY MARKER (Rendered STRICTLY when real courier telemetry exists) */}
            {snapshot.courierLocation && projected.courierPoint && (
              <motion.button
                type="button"
                data-testid="map-courier-marker"
                onClick={() => setActiveMarker((m) => (m === 'courier' ? null : 'courier'))}
                initial={false}
                animate={{
                  left: `${(projected.courierPoint.x / MAP_WIDTH) * 100}%`,
                  top: `${(projected.courierPoint.y / MAP_HEIGHT) * 100}%`,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0.1 }
                    : { type: 'spring', stiffness: 160, damping: 22 }
                }
                aria-label={t.purchases.tracking.courierMarkerLabel}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer"
              >
                <span className="relative inline-flex items-center justify-center px-2.5 py-1.5 rounded-full bg-[#E8B9C8] border-[1.5px] border-[#70263D] shadow-[0_8px_18px_rgba(112,38,61,0.28)] text-[#261A1E]">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#70263D]" strokeWidth={1.75} />
                  <span className="ms-1 text-[9px] font-bold tracking-[0.14em] text-[#70263D]">
                    RILZ
                  </span>
                </span>
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Marker Inspection Card (on marker click) */}
        {activeMarker && (
          <div
            dir={language === 'ar' ? 'rtl' : 'ltr'}
            data-testid="map-marker-popover"
            className="absolute top-3 start-3 z-30 max-w-[260px] rounded-[16px] bg-[#FFFDF9]/96 dark:bg-[#261A1E]/96 border border-[#70263D]/30 px-3 py-2 shadow-[var(--shadow-md)] text-xs"
          >
            {activeMarker === 'store' && (
              <div>
                <p className="font-semibold text-[#70263D] dark:text-[#E8B9C8]">
                  {snapshot.storeName}
                </p>
                <p className="text-[11px] text-[#574248] dark:text-[#D5C3BA] mt-0.5">
                  {snapshot.storeOrigin?.label}
                </p>
              </div>
            )}
            {activeMarker === 'home' && (
              <div>
                <p className="font-semibold text-[#70263D] dark:text-[#E8B9C8]">
                  {t.purchases.tracking.homeMarkerLabel}
                </p>
                <p className="text-[11px] text-[#574248] dark:text-[#D5C3BA] mt-0.5">
                  {snapshot.customerDestination?.address}
                </p>
              </div>
            )}
            {activeMarker === 'courier' && snapshot.courierLocation && (
              <div>
                <p className="font-semibold text-[#70263D] dark:text-[#E8B9C8]">
                  {t.purchases.tracking.courierMarkerLabel}
                </p>
                <p className="text-[11px] text-[#574248] dark:text-[#D5C3BA] mt-0.5">
                  {snapshot.courierLocation.note?.[language] ?? snapshot.courierLocation.updatedAt}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Honest Live Courier Notice when telemetry is genuinely unavailable during transit */}
      {snapshot.liveCourierUnavailable && (
        <div
          data-testid="map-live-location-unavailable"
          className="px-4 py-2.5 bg-[#FAF4EC]/95 dark:bg-[#241A1E]/95 border-t border-[#70263D]/15 flex items-center gap-2 text-xs text-[#574248] dark:text-[#D5C3BA]"
        >
          <Info className="w-3.5 h-3.5 text-[#70263D] dark:text-[#E8B9C8] shrink-0" strokeWidth={1.6} />
          <span>{t.purchases.tracking.liveLocationUnavailable}</span>
        </div>
      )}
    </div>
  );
}

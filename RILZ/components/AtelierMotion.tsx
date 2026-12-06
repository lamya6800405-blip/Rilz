'use client';

import React, { useCallback, useSyncExternalStore } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import {
  ATELIER_EASE,
  ATELIER_SPRING,
  ATELIER_VIEWPORT,
  computePointerTilt,
  getAtelierRevealMotion,
  getStaggerChildDelay,
} from '@/lib/atelier-motion';
import { cn } from '@/lib/utils';

export function AtelierScrollProgress() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        'fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left pointer-events-none bg-gradient-to-r from-[var(--color-brand-secondary)] via-[var(--color-brand-accent)] to-[var(--color-brand-secondary)]',
        prefersReducedMotion && 'opacity-0'
      )}
      style={prefersReducedMotion ? undefined : { scaleX }}
    />
  );
}

export function AtelierReveal({
  children,
  className,
  delayIndex = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayIndex?: number;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const cfg = getAtelierRevealMotion(prefersReducedMotion, delayIndex);

  return (
    <motion.div
      initial={cfg.initial}
      whileInView={cfg.visible}
      viewport={ATELIER_VIEWPORT}
      transition={cfg.transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AtelierSectionHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div className={cn('mb-6 space-y-3', className)}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={ATELIER_VIEWPORT}
          transition={{ duration: prefersReducedMotion ? 0 : 0.42, ease: ATELIER_EASE }}
          className="space-y-1"
        >
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-[var(--color-text-muted)] max-w-2xl">
              {subtitle}
            </p>
          )}
        </motion.div>
        {action && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ATELIER_VIEWPORT}
            transition={{ duration: prefersReducedMotion ? 0 : 0.36, delay: 0.08, ease: ATELIER_EASE }}
          >
            {action}
          </motion.div>
        )}
      </div>

      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0.4 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={ATELIER_VIEWPORT}
        transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: ATELIER_EASE }}
        className="h-px w-full origin-left rtl:origin-right bg-gradient-to-r from-[var(--color-brand-accent)]/35 via-[var(--color-brand-secondary)]/55 to-transparent"
      />
    </div>
  );
}

export function AtelierStaggerGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function AtelierStaggerItem({
  children,
  index = 0,
  className,
}: {
  children: React.ReactNode;
  index?: number;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const delay = prefersReducedMotion ? 0 : getStaggerChildDelay(index, 0.045, 7);

  return (
    <motion.div
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.42,
        delay,
        ease: ATELIER_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const subscribeFinePointer = (cb: () => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(pointer: fine)');
  mq.addEventListener?.('change', cb);
  return () => mq.removeEventListener?.('change', cb);
};

const getFinePointerSnapshot = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(pointer: fine)').matches;

const getFinePointerServerSnapshot = () => false;

export function AtelierInteractiveCard({
  children,
  className,
  enableTilt = true,
}: {
  children: React.ReactNode;
  className?: string;
  enableTilt?: boolean;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowOpacity = useMotionValue(0);

  const springRotateX = useSpring(rotateX, ATELIER_SPRING);
  const springRotateY = useSpring(rotateY, ATELIER_SPRING);
  const springGlowOpacity = useSpring(glowOpacity, { stiffness: 260, damping: 28 });

  const sheenBackground = useMotionTemplate`radial-gradient(280px circle at ${glowX}% ${glowY}%, rgba(232, 185, 200, 0.2), rgba(112, 38, 61, 0.06) 45%, transparent 75%)`;

  const interactiveActive = enableTilt && finePointer && !prefersReducedMotion;

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!interactiveActive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const res = computePointerTilt(e.clientX, e.clientY, rect, false, 2.4);
      rotateX.set(res.rotateX);
      rotateY.set(res.rotateY);
      glowX.set(res.glowX);
      glowY.set(res.glowY);
      glowOpacity.set(1);
    },
    [glowOpacity, glowX, glowY, interactiveActive, rotateX, rotateY]
  );

  const handlePointerLeave = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
    glowOpacity.set(0);
  }, [glowOpacity, rotateX, rotateY]);

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        interactiveActive
          ? {
              transformPerspective: 960,
              rotateX: springRotateX,
              rotateY: springRotateY,
            }
          : undefined
      }
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={ATELIER_SPRING}
      className={cn('relative', className)}
    >
      {interactiveActive && (
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBackground, opacity: springGlowOpacity }}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
        />
      )}
      {children}
    </motion.div>
  );
}

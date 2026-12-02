'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Compass, X } from 'lucide-react';
import type { GuidanceStep, Language } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { computeGuidanceLayout, type ViewportRect } from '@/lib/assistant-engine';

interface VisualGuidanceOverlayProps {
  active: boolean;
  step: GuidanceStep | null;
  stepIndex: number;
  totalSteps: number;
  targetRect: ViewportRect | null;
  language: Language;
  isRtl: boolean;
  companionBaseSize: number;
  t: Translations;
  assistantName: string;
  reducedMotion: boolean;
  onNextStep: () => void;
  onExit: () => void;
}

export function VisualGuidanceOverlay({
  active,
  step,
  stepIndex,
  totalSteps,
  targetRect,
  language,
  isRtl,
  companionBaseSize,
  t,
  assistantName,
  reducedMotion,
  onNextStep,
  onExit,
}: VisualGuidanceOverlayProps) {
  if (!active || !step) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const { tooltipLeft, tooltipTop, tooltipWidth } = computeGuidanceLayout({
    viewportWidth: vw,
    viewportHeight: vh,
    isRtl,
    companionBaseSize,
    targetRect,
  });

  const messageText =
    targetRect && targetRect.width > 0
      ? step.instruction[language]
      : step.unavailableReason?.[language] || step.instruction[language];

  return (
    <div
      data-testid="visual-guidance-overlay"
      className="fixed inset-0 z-[45] pointer-events-none"
      aria-live="polite"
    >
      {/* Spotlight Ring around Real Target Element */}
      {targetRect && targetRect.width > 0 && (
        <motion.div
          key={`spotlight-${step.id}`}
          initial={reducedMotion ? { opacity: 0.9 } : { opacity: 0.9, scale: 0.98 }}
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { opacity: 1, scale: [1, 1.03, 1] }
          }
          transition={{
            duration: 1.5,
            repeat: reducedMotion ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          style={{
            left: Math.max(4, targetRect.left - 5),
            top: Math.max(4, targetRect.top - 5),
            width: targetRect.width + 10,
            height: targetRect.height + 10,
          }}
          className="fixed rounded-[22px] border-[2.5px] border-[var(--color-brand-secondary)] shadow-[0_0_0_5px_rgba(232,185,200,0.36),0_12px_28px_rgba(33,23,27,0.22)] pointer-events-none"
        />
      )}

      {/* Interactive Contextual Guidance Bubble */}
      <motion.div
        key={`tooltip-${step.id}`}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22 }}
        style={{
          left: tooltipLeft,
          top: tooltipTop,
          width: tooltipWidth,
        }}
        role="status"
        className="fixed pointer-events-auto rounded-[24px] bg-[var(--color-modal)] border-2 border-[var(--color-brand-secondary)] shadow-[var(--shadow-lg)] p-4 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-secondary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-text-primary)]">
            <Compass className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
            {assistantName} · {t.assistant.stepLabel} {stepIndex + 1} {t.assistant.ofLabel}{' '}
            {totalSteps}
          </span>
          <button
            type="button"
            onClick={onExit}
            aria-label={t.assistant.exitGuide}
            className="rounded-full p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-hover)] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-xs sm:text-sm font-medium leading-relaxed text-[var(--color-text-primary)]">
          {messageText}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] text-[var(--color-text-muted)] truncate">
            {t.assistant.waitingForAction}
          </span>
          <button
            type="button"
            onClick={onNextStep}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-3 py-1 text-[11px] font-semibold transition-colors shrink-0"
          >
            <span>{t.assistant.nextStep}</span>
            <ArrowRight className="w-3 h-3 rtl:rotate-180" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

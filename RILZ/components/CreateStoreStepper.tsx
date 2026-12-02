'use client';

import React from 'react';
import { Check, Eye, Shirt, Store as StoreIcon } from 'lucide-react';
import type { CreateStoreStep } from '@/lib/create-store';
import type { Translations } from '@/lib/i18n';

interface CreateStoreStepperProps {
  t: Translations;
  currentStep: CreateStoreStep;
  step1Complete: boolean;
  step2HasItems: boolean;
  onSelectStep: (step: CreateStoreStep) => void;
}

export function CreateStoreStepper({
  t,
  currentStep,
  step1Complete,
  step2HasItems,
  onSelectStep,
}: CreateStoreStepperProps) {
  const steps: Array<{
    step: CreateStoreStep;
    numberLabel: string;
    title: string;
    Icon: typeof StoreIcon;
    completed: boolean;
  }> = [
    {
      step: 1,
      numberLabel: '01',
      title: t.createStore.stepIdentityShort,
      Icon: StoreIcon,
      completed: currentStep > 1 && step1Complete,
    },
    {
      step: 2,
      numberLabel: '02',
      title: t.createStore.stepMerchandiseShort,
      Icon: Shirt,
      completed: currentStep > 2 && step2HasItems,
    },
    {
      step: 3,
      numberLabel: '03',
      title: t.createStore.stepPreviewShort,
      Icon: Eye,
      completed: false,
    },
  ];

  return (
    <nav aria-label={t.createStore.title} className="w-full">
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {steps.map(({ step, numberLabel, title, Icon, completed }) => {
          const isActive = currentStep === step;
          return (
            <li key={step}>
              <button
                type="button"
                onClick={() => onSelectStep(step)}
                aria-current={isActive ? 'step' : undefined}
                className={`w-full flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-start transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)] ${
                  isActive
                    ? 'bg-[var(--color-surface-elevated)] border-[var(--color-brand-accent)] shadow-[var(--shadow-sm)]'
                    : completed
                    ? 'bg-[var(--color-surface)] border-[var(--color-success)]/45 hover:bg-[var(--color-hover)]'
                    : 'bg-[var(--color-surface)]/75 border-[var(--color-border)] hover:bg-[var(--color-surface)]'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 border transition-colors ${
                    isActive
                      ? 'bg-[var(--color-button-primary)] text-[var(--color-button-primary-text)] border-transparent'
                      : completed
                      ? 'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border-[var(--color-success)]/40'
                      : 'bg-[var(--color-brand-secondary-soft)] text-[var(--color-text-accent)] border-[var(--color-brand-secondary)]/45'
                  }`}
                >
                  {completed ? (
                    <Check className="w-5 h-5" strokeWidth={1.5} />
                  ) : (
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums ${
                      isActive
                        ? 'text-[var(--color-text-accent)]'
                        : completed
                        ? 'text-[var(--color-success-text)]'
                        : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {t.createStore.stepLabel} {numberLabel}
                  </p>
                  <p
                    className={`text-sm font-semibold truncate ${
                      isActive || completed
                        ? 'text-[var(--color-text-primary)]'
                        : 'text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {title}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

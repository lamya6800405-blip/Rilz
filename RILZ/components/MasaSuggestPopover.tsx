'use client';

import React, { useState } from 'react';
import { Check, Copy, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import type { Language } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import type { MasaSuggestField } from '@/app/api/masa-suggest/route';

interface MasaSuggestPopoverProps {
  t: Translations;
  language: Language;
  field: MasaSuggestField;
  context: {
    storeName?: string;
    tagline?: string;
    department?: string;
    category?: string;
    season?: string;
    color?: string;
    productName?: string;
    currentText?: string;
  };
  onApplySuggestion: (value: string) => void;
}

export function MasaSuggestPopover({
  t,
  language,
  field,
  context,
  onApplySuggestion,
}: MasaSuggestPopoverProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const fetchSuggestions = async () => {
    setOpen(true);
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/masa-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          field,
          language,
          context,
        }),
      });
      const data = (await res.json()) as { suggestions?: string[]; error?: string };
      if (!res.ok || !Array.isArray(data.suggestions) || data.suggestions.length === 0) {
        setSuggestions([]);
        setErrorMsg(data.error || 'masa suggestions are unavailable right now.');
        return;
      }
      setSuggestions(data.suggestions);
    } catch {
      setSuggestions([]);
      setErrorMsg('Unable to reach masa right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      window.setTimeout(() => setCopiedIndex((curr) => (curr === idx ? null : curr)), 1500);
    } catch {
      // Clipboard blocked in iframe; silently skip
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={open ? () => setOpen(false) : fetchSuggestions}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-secondary-soft)] hover:bg-[var(--color-selected)] text-[var(--color-text-accent)] hover:text-[var(--color-ink-on-pink)] border border-[var(--color-brand-secondary)]/55 px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
      >
        <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
        <span>{t.createStore.masaAskBtn}</span>
      </button>

      {open && (
        <div
          role="region"
          aria-label={t.createStore.masaTitle}
          className="rounded-2xl bg-[var(--color-surface-elevated)] border border-[var(--color-border)] p-3.5 shadow-[var(--shadow-sm)] space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-accent)]">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t.createStore.masaTitle}</span>
            </span>
            <div className="flex items-center gap-1">
              {!loading && (
                <button
                  type="button"
                  onClick={fetchSuggestions}
                  aria-label={t.createStore.masaRetry}
                  className="rounded-full p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.createStore.masaClose}
                className="rounded-full p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-2 text-xs text-[var(--color-text-secondary)]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--color-text-accent)]" strokeWidth={1.5} />
              <span>{t.createStore.masaLoading}</span>
            </div>
          ) : errorMsg ? (
            <div className="rounded-xl bg-[var(--color-error-bg)] border border-[var(--color-error)]/25 px-3 py-2.5 text-xs text-[var(--color-error-text)] flex flex-wrap items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={fetchSuggestions}
                className="font-semibold underline hover:no-underline whitespace-nowrap"
              >
                {t.createStore.masaRetry}
              </button>
            </div>
          ) : (
            <>
              <p className="text-[11px] text-[var(--color-text-muted)]">
                {t.createStore.masaApplyHint}
              </p>
              <div className="space-y-1.5">
                {suggestions.map((item, idx) => (
                  <div
                    key={`${idx}-${item}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[var(--color-background-secondary)] border border-[var(--color-border-subtle)] px-3 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onApplySuggestion(item);
                        setOpen(false);
                      }}
                      className="flex-1 text-start text-xs font-medium text-[var(--color-text-primary)] hover:text-[var(--color-text-accent)] transition-colors leading-relaxed"
                    >
                      {item}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(item, idx)}
                      aria-label="Copy suggestion"
                      className="rounded-full p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface)] transition-colors shrink-0"
                    >
                      {copiedIndex === idx ? (
                        <Check className="w-3.5 h-3.5 text-[var(--color-success)]" strokeWidth={1.5} />
                      ) : (
                        <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { Compass, Minimize2, Send, Sparkles, X } from 'lucide-react';
import type { AssistantConfig, GuidanceFlowId, Language, Product } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { PRODUCT_IMAGES } from '@/lib/media';
import type { StylingRecommendationItem } from '@/lib/order-confirmation';
import { AtelierProximityText } from './AtelierProximityText';

export interface CompanionChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  guidanceFlowId?: GuidanceFlowId | null;
  recommendations?: StylingRecommendationItem[];
}

interface AssistantChatPanelProps {
  open: boolean;
  config: AssistantConfig;
  language: Language;
  t: Translations;
  messages: CompanionChatMessage[];
  loading: boolean;
  reducedMotion: boolean;
  onSendMessage: (text: string) => void;
  onStartGuidance: (flowId: GuidanceFlowId) => void;
  onSelectProduct?: (product: Product) => void;
  onTypingChange: (typing: boolean) => void;
  onMinimize: () => void;
  onClose: () => void;
}

export function AssistantChatPanel({
  open,
  config,
  language,
  t,
  messages,
  loading,
  reducedMotion,
  onSendMessage,
  onStartGuidance,
  onSelectProduct,
  onTypingChange,
  onMinimize,
  onClose,
}: AssistantChatPanelProps) {
  const [input, setInput] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [open, messages.length, loading, reducedMotion]);

  useEffect(() => {
    if (!open) return;
    const tId = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 220);
    return () => window.clearTimeout(tId);
  }, [open]);

  const isWaveActive =
    open && !reducedMotion && (inputFocused || input.trim().length > 0 || loading);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    onSendMessage(trimmed);
    setInput('');
    onTypingChange(false);
  };

  const guideChips: Array<{ id: GuidanceFlowId; label: string }> = [
    { id: 'create-store', label: t.assistant.guideChipCreateStore },
    { id: 'filter-womens', label: t.assistant.guideChipFilterWomens },
    { id: 'favorites-and-cart', label: t.assistant.guideChipFavorites },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Soft backdrop dimming without feeling heavy */}
          <motion.div
            key="companion-chat-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[var(--color-overlay)]"
            aria-hidden="true"
          />

          {/* Centered RILZ AI Stylist Panel (companion floats smoothly above top center) */}
          <motion.section
            key="companion-chat-panel"
            role="dialog"
            aria-modal="true"
            aria-label={config.name}
            data-testid="assistant-chat-panel"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 18 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: 14 }
            }
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-1/2 -translate-x-1/2 top-[18vh] sm:top-[20vh] z-40 w-[min(540px,calc(100vw-24px))] max-h-[70vh] flex flex-col rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] overflow-hidden"
          >
            {/* Header with generous breathing room for the centered character floating on top */}
            <div className="flex items-center justify-between gap-3 px-5 pt-6 pb-3.5 bg-[var(--color-background-secondary)] border-b border-[var(--color-border)]">
              <div className="min-w-0">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
                  <AtelierProximityText>{config.name}</AtelierProximityText>
                  <Sparkles className="w-4 h-4 text-[var(--color-text-accent)] shrink-0" />
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)] truncate">
                  {t.assistant.peekingLabel} · {t.brandTagline}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onMinimize}
                  title={t.assistant.minimizeAssistant}
                  aria-label={t.assistant.minimizeAssistant}
                  className="rounded-full p-2 bg-[var(--color-button-secondary)] text-[var(--color-button-secondary-text)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.assistant.closeAssistant}
                  className="rounded-full p-2 bg-[var(--color-button-secondary)] text-[var(--color-button-secondary-text)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Conversation Feed */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
              <div className="rounded-[22px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-4 py-3 text-sm leading-relaxed text-[var(--color-text-primary)]">
                {t.assistant.greetingPrefix} <strong>{config.name}</strong>,{' '}
                {t.assistant.greetingBody}
              </div>

              {/* Interactive Visual Guide Quick Launchers */}
              <div className="flex flex-wrap gap-1.5">
                {guideChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => onStartGuidance(chip.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-secondary-soft)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] border border-[var(--color-brand-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] transition-colors"
                  >
                    <Compass className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Quick Conversation Starters */}
              <div className="flex flex-wrap gap-1.5">
                {t.assistant.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt)}
                    className="rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] px-3 py-1.5 text-xs font-medium text-[var(--color-button-secondary-text)] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`space-y-2 ${m.sender === 'user' ? 'ms-8' : 'me-8'}`}
                >
                  <div
                    className={`rounded-[22px] px-4 py-2.5 text-sm leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.recommendations && m.recommendations.length > 0 && (
                    <div
                      data-testid="assistant-styling-recommendations"
                      className="space-y-2 pt-1"
                    >
                      {m.recommendations.map((rec) => (
                        <button
                          key={rec.product.id}
                          type="button"
                          onClick={() => onSelectProduct?.(rec.product)}
                          data-testid={`assistant-styling-rec-${rec.product.id}`}
                          className="w-full flex items-center gap-3 rounded-[18px] bg-[var(--color-surface)] hover:bg-[var(--color-hover)] border border-[var(--color-border)] p-2.5 text-start transition-colors cursor-pointer"
                        >
                          <div className="relative w-12 h-14 rounded-[12px] overflow-hidden shrink-0 bg-[var(--color-background-secondary)]">
                            {rec.product.customImageUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={rec.product.customImageUrl}
                                alt={rec.product.name[language]}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <Image
                                src={PRODUCT_IMAGES[rec.product.imageKey]}
                                alt={rec.product.name[language]}
                                fill
                                sizes="48px"
                                className="object-cover"
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] uppercase tracking-[0.08em] text-[var(--color-text-muted)] truncate">
                              {rec.product.storeName}
                            </p>
                            <p className="font-display text-sm font-semibold text-[var(--color-text-primary)] truncate">
                              {rec.product.name[language]}
                            </p>
                            <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                              {rec.reason[language]}
                            </p>
                          </div>
                          <span className="text-xs font-bold tabular-nums text-[var(--color-text-accent)] shrink-0">
                            {t.common.currency}
                            {rec.product.price}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {m.guidanceFlowId && (
                    <button
                      type="button"
                      onClick={() => onStartGuidance(m.guidanceFlowId!)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button-secondary)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] px-3 py-1 text-xs font-semibold text-[var(--color-button-secondary-text)] transition-colors"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>
                        {language === 'fr'
                          ? 'Relancer le guide visuel'
                          : language === 'ar'
                          ? 'إعادة تشغيل الإرشاد'
                          : 'Replay Visual Guide'}
                      </span>
                    </button>
                  )}
                </div>
              ))}

              {loading && (
                <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-background-secondary)] border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                  <span>
                    {language === 'fr'
                      ? `${config.name} réfléchit...`
                      : language === 'ar'
                      ? `${config.name} تفكر...`
                      : `${config.name} is thinking...`}
                  </span>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Capsule Input with Soft Multi-Tone AI Color Wave */}
            <form
              onSubmit={handleSubmit}
              className="p-3.5 border-t border-[var(--color-border)] bg-[var(--color-modal)]"
            >
              <div
                data-testid="ai-wave-input-shell"
                data-wave-active={isWaveActive ? 'true' : 'false'}
                className={`relative rounded-full p-[2px] transition-opacity duration-300 ${
                  isWaveActive
                    ? 'rilz-ai-wave-ring rilz-ai-wave-active shadow-[0_0_16px_rgba(232,185,200,0.34)]'
                    : 'bg-[var(--color-border)]'
                }`}
              >
                <div className="flex items-center gap-2 rounded-full bg-[var(--color-input-bg)] px-2 py-1.5">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInput(val);
                      onTypingChange(val.trim().length > 0);
                    }}
                    placeholder={t.assistant.placeholder}
                    aria-label={t.assistant.placeholder}
                    className="flex-1 bg-transparent px-3 py-1.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    aria-label={t.assistant.send}
                    className="rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] p-2.5 transition-colors disabled:opacity-45 shrink-0"
                  >
                    <Send className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </form>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, Upload } from 'lucide-react';
import type { AboutVideos, Language } from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import {
  AtelierInteractiveCard,
  AtelierReveal,
  AtelierStaggerGrid,
  AtelierStaggerItem,
} from './AtelierMotion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AtelierProximityText } from './AtelierProximityText';

interface AboutSectionProps {
  t: Translations;
  language: Language;
  videos: AboutVideos;
  onUploadVideo: (lang: Language, url: string) => void;
}

export function AboutSection({
  t,
  language,
  videos,
  onUploadVideo,
}: AboutSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const activeCustomVideoUrl = videos[language];

  // Synthesize an editorial showcase motion reel on canvas when no custom MP4 is uploaded yet
  useEffect(() => {
    if (activeCustomVideoUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let phase = 0;

    const headline =
      language === 'fr'
        ? 'RILZ · Maison de Mode & Studio IA'
        : language === 'ar'
        ? 'RILZ · دار الأزياء والذكاء الاصطناعي'
        : 'RILZ · Women\'s Couture & AI Atelier';

    const subtitle =
      language === 'fr'
        ? 'Film de présentation en français'
        : language === 'ar'
        ? 'العرض التعريفي باللغة العربية'
        : 'Official English Brand Showcase';

    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#FAF4EC');
      grad.addColorStop(0.55, '#E8B9C8');
      grad.addColorStop(1, '#E8D5C0');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft floating editorial capsules
      for (let i = 0; i < 4; i++) {
        const cx = w * (0.2 + i * 0.2) + Math.sin(phase + i) * 18;
        const cy = h * 0.5 + Math.cos(phase * 0.8 + i * 1.4) * 16;
        ctx.beginPath();
        ctx.roundRect(cx - 56, cy - 82, 112, 164, 56);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 251, 246, 0.58)' : 'rgba(112, 38, 61, 0.08)';
        ctx.fill();
      }

      ctx.fillStyle = '#261A1E';
      ctx.font = '600 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(headline, w / 2, h / 2 - 8);

      ctx.fillStyle = '#574248';
      ctx.font = '500 18px sans-serif';
      ctx.fillText(subtitle, w / 2, h / 2 + 28);

      if (isPlaying && !prefersReducedMotion) {
        phase += 0.025;
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();
    return () => cancelAnimationFrame(rafId);
  }, [activeCustomVideoUrl, isPlaying, language]);

  const handleFileChange = (lang: Language, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    onUploadVideo(lang, objectUrl);
  };

  const langLabels: Record<Language, string> = {
    en: 'English',
    fr: 'Français',
    ar: 'العربية',
  };

  return (
    <section className="space-y-6">
      <AtelierReveal>
        <div className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-10 shadow-[var(--shadow-sm)] space-y-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-accent)]">
              {t.about.eyebrow}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[var(--color-text-primary)] leading-tight">
              <AtelierProximityText>{t.about.title}</AtelierProximityText>
            </h1>
            <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
              {t.about.lead}
            </p>
          </div>

          <AtelierStaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {t.about.pillars.map((pillar, index) => (
              <AtelierStaggerItem key={pillar.title} index={index}>
                <AtelierInteractiveCard className="rounded-[26px] h-full">
                  <Card className="h-full gap-2 rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 shadow-none">
                    <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">
                      {pillar.title}
                    </h2>
                    <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                      {pillar.desc}
                    </p>
                  </Card>
                </AtelierInteractiveCard>
              </AtelierStaggerItem>
            ))}
          </AtelierStaggerGrid>
        </div>
      </AtelierReveal>

      {/* Language-Synced About Us Video Section */}
      <AtelierReveal delayIndex={1}>
        <div className="rounded-[34px] bg-[var(--color-surface)] border border-[var(--color-border)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
                <Film className="w-6 h-6 text-[var(--color-text-accent)] shrink-0" />
                <AtelierProximityText>{t.about.videoTitle}</AtelierProximityText>
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                {t.about.videoSubtitle}
              </p>
            </div>
            <span className="self-start rounded-full bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] px-4 py-1.5 text-xs font-semibold whitespace-nowrap">
              {t.about.activeVideoLang} {langLabels[language]}
            </span>
          </div>

          {/* Active Video Stage */}
          <div className="relative aspect-video w-full rounded-[28px] overflow-hidden border border-[var(--color-border)] bg-[var(--color-background-secondary)]">
            {activeCustomVideoUrl ? (
              <video
                key={activeCustomVideoUrl}
                src={activeCustomVideoUrl}
                controls
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <canvas
                  ref={canvasRef}
                  width={960}
                  height={540}
                  className="w-full h-full object-cover"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="absolute bottom-4 start-4 h-9 px-4 text-xs font-semibold shadow-[var(--shadow-md)] bg-[var(--color-surface)]/95 hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)]"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? t.about.pauseShowcase : t.about.playShowcase}
                </Button>
              </>
            )}
          </div>

          {/* Upload 3 Language Videos (EN, FR, AR) */}
          <div className="rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 sm:p-5 space-y-3">
            <p className="text-xs font-semibold text-[var(--color-text-secondary)]">
              {t.about.uploadHint}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['en', 'fr', 'ar'] as Language[]).map((langCode) => {
                const hasCustom = Boolean(videos[langCode]);
                return (
                  <label
                    key={langCode}
                    className={`flex items-center justify-between gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold cursor-pointer transition-all hover:-translate-y-0.5 ${
                      language === langCode
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] border-transparent shadow-xs'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border-[var(--color-border)] hover:bg-[var(--color-brand-primary-soft)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Upload className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {langLabels[langCode]} ·{' '}
                        {hasCustom ? t.about.uploadedCustom : t.about.uploadLabel}
                      </span>
                    </span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleFileChange(langCode, e)}
                      className="sr-only"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </AtelierReveal>
    </section>
  );
}

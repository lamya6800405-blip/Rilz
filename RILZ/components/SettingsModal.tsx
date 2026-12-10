'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Globe, Moon, Sparkles, Sun } from 'lucide-react';
import type {
  AssistantAccessory,
  AssistantConfig,
  AssistantHairStyle,
  AssistantHeight,
  AssistantOutfit,
  AssistantPersonality,
  Language,
  ThemeMode,
} from '@/lib/types';
import type { Translations } from '@/lib/i18n';
import { AssistantCharacter } from './AssistantCharacter';
import { AtelierProximityText } from './AtelierProximityText';
import { ATELIER_SPRING } from '@/lib/atelier-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  t: Translations;
  theme: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  assistantConfig: AssistantConfig;
  onChangeAssistant: (next: AssistantConfig) => void;
}

const SKIN_TONES = [
  { label: 'Porcelain', hex: '#FCE0D0' },
  { label: 'Warm Peach', hex: '#F5D0B5' },
  { label: 'Honey Olive', hex: '#DBA67D' },
  { label: 'Caramel', hex: '#B97C52' },
  { label: 'Rich Espresso', hex: '#7C4B32' },
];

const EYE_COLORS = [
  { label: 'Amber', hex: '#5A3825' },
  { label: 'Emerald', hex: '#2F6E56' },
  { label: 'Sapphire', hex: '#2B5B84' },
  { label: 'Obsidian', hex: '#1E1A1D' },
];

const HAIR_COLORS = [
  { label: 'Espresso', hex: '#3D262B' },
  { label: 'Chestnut', hex: '#6A3E2E' },
  { label: 'Honey Blonde', hex: '#C69C6D' },
  { label: 'Rose Copper', hex: '#8E4348' },
  { label: 'Obsidian Black', hex: '#1D171A' },
];

const OUTFIT_COLORS = ['#E8B9C8', '#70263D', '#E8D5C0', '#619DC6', '#558467'];

export function SettingsModal({
  open,
  onClose,
  t,
  theme,
  onChangeTheme,
  language,
  onChangeLanguage,
  assistantConfig,
  onChangeAssistant,
}: SettingsModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const languages: Array<{ code: Language; label: string }> = [
    { code: 'ar', label: 'العربية' },
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
  ];

  const heights: Array<{ id: AssistantHeight; label: string }> = [
    { id: 'petite', label: t.settings.heightPetite },
    { id: 'medium', label: t.settings.heightMedium },
    { id: 'tall', label: t.settings.heightTall },
  ];

  const outfits: Array<{ id: AssistantOutfit; label: string }> = [
    { id: 'evening_gown', label: t.settings.outfitEvening },
    { id: 'chic_abaya', label: t.settings.outfitAbaya },
    { id: 'parisian_blazer', label: t.settings.outfitBlazer },
    { id: 'casual_silk', label: t.settings.outfitCasual },
  ];

  const hairStyles: Array<{ id: AssistantHairStyle; label: string }> = [
    { id: 'flowing', label: t.settings.hairFlowing },
    { id: 'bob', label: t.settings.hairBob },
    { id: 'updo', label: t.settings.hairUpdo },
    { id: 'silk_hijab', label: t.settings.hairHijab },
  ];

  const accessories: Array<{ id: AssistantAccessory; label: string }> = [
    { id: 'none', label: t.settings.accessoryNone },
    { id: 'pearl_clip', label: t.settings.accessoryPearl },
    { id: 'beret', label: t.settings.accessoryBeret },
    { id: 'gold_hoops', label: t.settings.accessoryHoops },
    { id: 'glasses', label: t.settings.accessoryGlasses },
  ];

  const personalities: Array<{ id: AssistantPersonality; label: string }> = [
    { id: 'graceful', label: t.settings.personalityGraceful },
    { id: 'playful', label: t.settings.personalityPlayful },
    { id: 'editorial', label: t.settings.personalityEditorial },
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        closeLabel={t.common.close}
        aria-label={t.settings.title}
        className="w-full max-w-2xl sm:max-w-2xl rounded-[32px] bg-[var(--color-modal)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader className="pe-10 text-start">
          <DialogTitle className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-text-primary)]">
            <AtelierProximityText>{t.settings.title}</AtelierProximityText>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
            {t.settings.subtitle}
          </DialogDescription>
        </DialogHeader>

        {/* Language & Day/Night Mode Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-[24px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 space-y-2.5">
            <p className="text-xs font-semibold flex items-center gap-1.5 text-[var(--color-text-primary)]">
              <Globe className="w-4 h-4 text-[var(--color-text-accent)]" />
              {t.settings.languageTitle}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {languages.map((lang) => (
                <motion.button
                  key={lang.code}
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={ATELIER_SPRING}
                  onClick={() => onChangeLanguage(lang.code)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    language === lang.code
                      ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                  }`}
                >
                  {lang.label}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[var(--color-text-primary)]">
              {t.settings.appearanceTitle}
            </p>
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={ATELIER_SPRING}
                onClick={() => onChangeTheme('light')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                    : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                {t.settings.dayMode}
              </motion.button>
              <motion.button
                type="button"
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                transition={ATELIER_SPRING}
                onClick={() => onChangeTheme('dark')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] shadow-xs'
                    : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                {t.settings.nightMode}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Modular AI Companion Customization Studio */}
        <div className="rounded-[26px] bg-[var(--color-background-secondary)] border border-[var(--color-border)] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[var(--color-text-accent)]" />
                {t.settings.assistantTitle}
              </h3>
              <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                {t.settings.assistantDesc}
              </p>
            </div>
            <div
              data-testid="settings-assistant-preview"
              className="self-start sm:self-auto rounded-[24px] bg-[var(--color-surface)] border border-[var(--color-border)] px-4 py-2 flex items-center gap-3 shrink-0 shadow-[var(--shadow-sm)]"
            >
              <AssistantCharacter
                config={assistantConfig}
                expression="happy"
                size={60}
                renderMode="2d"
              />
              <span className="text-xs font-semibold text-[var(--color-text-primary)]">{assistantConfig.name}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label htmlFor="assistant-name-input" className="block text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">
                {t.settings.assistantName}
              </label>
              <Input
                id="assistant-name-input"
                type="text"
                value={assistantConfig.name}
                onChange={(e) =>
                  onChangeAssistant({ ...assistantConfig, name: e.target.value })
                }
                className="h-9 text-sm"
              />
            </div>

            {/* Height */}
            <div>
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.height}</p>
              <div className="flex gap-1.5">
                {heights.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onChangeAssistant({ ...assistantConfig, height: h.id })}
                    className={`flex-1 rounded-full py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      assistantConfig.height === h.id
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin Tone */}
            <div>
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.skinTone}</p>
              <div className="flex flex-wrap gap-2">
                {SKIN_TONES.map((tone) => (
                  <motion.button
                    key={tone.hex}
                    type="button"
                    aria-label={tone.label}
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.12 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={ATELIER_SPRING}
                    onClick={() =>
                      onChangeAssistant({ ...assistantConfig, skinTone: tone.hex })
                    }
                    className={`w-7 h-7 rounded-full border-2 transition-shadow cursor-pointer ${
                      assistantConfig.skinTone === tone.hex
                        ? 'border-[var(--color-text-accent)] ring-2 ring-[var(--color-focus-ring)]/30 scale-110'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: tone.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Eye Color */}
            <div>
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.eyeColor}</p>
              <div className="flex flex-wrap gap-2">
                {EYE_COLORS.map((eye) => (
                  <motion.button
                    key={eye.hex}
                    type="button"
                    aria-label={eye.label}
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.12 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={ATELIER_SPRING}
                    onClick={() =>
                      onChangeAssistant({ ...assistantConfig, eyeColor: eye.hex })
                    }
                    className={`w-7 h-7 rounded-full border-2 transition-shadow cursor-pointer ${
                      assistantConfig.eyeColor === eye.hex
                        ? 'border-[var(--color-text-accent)] ring-2 ring-[var(--color-focus-ring)]/30 scale-110'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: eye.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Hairstyle & Drape */}
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.hairStyle}</p>
              <div className="flex flex-wrap gap-1.5">
                {hairStyles.map((hs) => (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => onChangeAssistant({ ...assistantConfig, hairStyle: hs.id })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      assistantConfig.hairStyle === hs.id
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                    }`}
                  >
                    {hs.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Hair Color */}
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.hairColor}</p>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map((hc) => (
                  <motion.button
                    key={hc.hex}
                    type="button"
                    aria-label={hc.label}
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.12 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={ATELIER_SPRING}
                    onClick={() =>
                      onChangeAssistant({ ...assistantConfig, hairColor: hc.hex })
                    }
                    className={`w-7 h-7 rounded-full border-2 transition-shadow cursor-pointer ${
                      assistantConfig.hairColor === hc.hex
                        ? 'border-[var(--color-text-accent)] ring-2 ring-[var(--color-focus-ring)]/30 scale-110'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: hc.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Clothing Style */}
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.clothing}</p>
              <div className="flex flex-wrap gap-1.5">
                {outfits.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => onChangeAssistant({ ...assistantConfig, outfit: o.id })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      assistantConfig.outfit === o.id
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Outfit Color */}
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.clothingColor}</p>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_COLORS.map((hex) => (
                  <motion.button
                    key={hex}
                    type="button"
                    aria-label={hex}
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.12 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                    transition={ATELIER_SPRING}
                    onClick={() =>
                      onChangeAssistant({ ...assistantConfig, outfitColor: hex })
                    }
                    className={`w-7 h-7 rounded-full border-2 transition-shadow cursor-pointer ${
                      assistantConfig.outfitColor === hex
                        ? 'border-[var(--color-text-accent)] ring-2 ring-[var(--color-focus-ring)]/30 scale-110'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {/* Accessory */}
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.accessory}</p>
              <div className="flex flex-wrap gap-1.5">
                {accessories.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onChangeAssistant({ ...assistantConfig, accessory: acc.id })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      assistantConfig.accessory === acc.id
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                    }`}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Personality Style */}
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold mb-1.5 text-[var(--color-text-primary)]">{t.settings.personality}</p>
              <div className="flex flex-wrap gap-1.5">
                {personalities.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChangeAssistant({ ...assistantConfig, personality: p.id })}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      assistantConfig.personality === p.id
                        ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Behavior & Motion Toggles via shadcn Switch */}
            <div className="sm:col-span-2 pt-3 border-t border-[var(--color-border)] space-y-3 text-[var(--color-text-primary)]">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="switch-mouse-tracking" className="text-xs font-medium cursor-pointer">
                  {t.settings.mouseTrackingToggle}
                </label>
                <Switch
                  id="switch-mouse-tracking"
                  checked={assistantConfig.enableMouseTracking}
                  onCheckedChange={(checked) =>
                    onChangeAssistant({
                      ...assistantConfig,
                      enableMouseTracking: Boolean(checked),
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="switch-idle-behavior" className="text-xs font-medium cursor-pointer">
                  {t.settings.idleBehaviorToggle}
                </label>
                <Switch
                  id="switch-idle-behavior"
                  checked={assistantConfig.enableIdleBehavior}
                  onCheckedChange={(checked) =>
                    onChangeAssistant({
                      ...assistantConfig,
                      enableIdleBehavior: Boolean(checked),
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="switch-companion-minimized" className="text-xs font-medium cursor-pointer">
                  {t.settings.companionVisibilityToggle}
                </label>
                <Switch
                  id="switch-companion-minimized"
                  checked={assistantConfig.minimized}
                  onCheckedChange={(checked) =>
                    onChangeAssistant({
                      ...assistantConfig,
                      minimized: Boolean(checked),
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="button"
            variant="default"
            onClick={onClose}
            className="h-10 px-6 text-sm font-semibold shadow-[var(--shadow-sm)]"
          >
            {t.settings.saveClose}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Ruler,
  Send,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BodyMeasureUnit,
  CustomerFitProfile,
  HeightUnit,
  Language,
  PreferredFit,
  Product,
  Store,
  WeightUnit,
} from '@/lib/types';
import { AtelierProximityText } from './AtelierProximityText';
import type { Translations } from '@/lib/i18n';
import {
  REFERENCE_BRAND_OPTIONS,
  STANDARD_USUAL_SIZES,
  answerFitQuestion,
  cmToFtIn,
  cmToIn,
  ftInToCm,
  hasSavedFitMeasurements,
  inToCm,
  kgToLb,
  lbToKg,
  parseNumericField,
  validateCustomerMeasurements,
  type SmartFitRecommendation,
} from '@/lib/smart-fit';

interface SmartFitAdvisorPanelProps {
  open: boolean;
  product: Product;
  store?: Store;
  selectedColor: string;
  selectedSize: string;
  language: Language;
  t: Translations;
  reducedMotion?: boolean;
  savedProfile: CustomerFitProfile | null;
  sessionProfile: Partial<CustomerFitProfile> | null;
  recommendation: SmartFitRecommendation;
  onSelectSize: (size: string) => void;
  onSelectColor?: (color: string) => void;
  onSaveProfile: (profile: CustomerFitProfile) => void;
  onUpdateSessionProfile: (profile: Partial<CustomerFitProfile>) => void;
  onDeleteSavedProfile: () => void;
  onClosePanel: () => void;
}

interface QaMessage {
  id: string;
  question: string;
  answer: string;
}

interface FormDraftState {
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  bodyUnit: BodyMeasureUnit;
  heightCmText: string;
  heightFeetText: string;
  heightInchesText: string;
  weightText: string;
  usualSize: string;
  preferredFit: PreferredFit;
  bustText: string;
  waistText: string;
  hipText: string;
  referenceBrand: string;
  referenceBrandSize: string;
  consentChecked: boolean;
}

function createDraftFromProfile(
  profile: Partial<CustomerFitProfile> | null | undefined,
  defaultConsent: boolean
): FormDraftState {
  const heightUnit: HeightUnit = profile?.heightUnit ?? 'cm';
  const weightUnit: WeightUnit = profile?.weightUnit ?? 'kg';
  const bodyUnit: BodyMeasureUnit = profile?.bodyUnit ?? 'cm';

  let heightCmText = '';
  let heightFeetText = '';
  let heightInchesText = '';
  if (typeof profile?.heightCm === 'number') {
    heightCmText = String(Math.round(profile.heightCm));
    const ftIn = cmToFtIn(profile.heightCm);
    heightFeetText = String(ftIn.feet);
    heightInchesText = String(ftIn.inches);
  }

  let weightText = '';
  if (typeof profile?.weightKg === 'number') {
    weightText =
      weightUnit === 'lb'
        ? String(Math.round(kgToLb(profile.weightKg)))
        : String(Math.round(profile.weightKg));
  }

  const formatBodyInput = (cmVal?: number) => {
    if (typeof cmVal !== 'number') return '';
    return bodyUnit === 'in' ? String(cmToIn(cmVal)) : String(Math.round(cmVal));
  };

  return {
    heightUnit,
    weightUnit,
    bodyUnit,
    heightCmText,
    heightFeetText,
    heightInchesText,
    weightText,
    usualSize: profile?.usualSize ?? '',
    preferredFit: profile?.preferredFit ?? 'regular',
    bustText: formatBodyInput(profile?.bustCm),
    waistText: formatBodyInput(profile?.waistCm),
    hipText: formatBodyInput(profile?.hipCm),
    referenceBrand: profile?.referenceBrand ?? '',
    referenceBrandSize: profile?.referenceBrandSize ?? '',
    consentChecked: Boolean(profile?.consentSaved ?? defaultConsent),
  };
}

export function SmartFitAdvisorPanel({
  open,
  product,
  store,
  selectedColor,
  selectedSize,
  language,
  t,
  reducedMotion = false,
  savedProfile,
  sessionProfile,
  recommendation,
  onSelectSize,
  onSelectColor,
  onSaveProfile,
  onUpdateSessionProfile,
  onDeleteSavedProfile,
  onClosePanel,
}: SmartFitAdvisorPanelProps) {
  const sf = t.productModal.smartFit;
  const activeProfile = hasSavedFitMeasurements(savedProfile)
    ? savedProfile
    : sessionProfile;
  const hasSaved = hasSavedFitMeasurements(savedProfile);

  const [isEditingForm, setIsEditingForm] = useState<boolean>(
    () => !hasSaved && recommendation.status === 'insufficient_customer_data'
  );
  const [showOptionalDetails, setShowOptionalDetails] = useState<boolean>(false);
  const [draft, setDraft] = useState<FormDraftState>(() =>
    createDraftFromProfile(activeProfile, false)
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deletedBanner, setDeletedBanner] = useState(false);
  const [appliedConfirmSize, setAppliedConfirmSize] = useState<string | null>(null);
  const [qaInput, setQaInput] = useState('');
  const [qaHistory, setQaHistory] = useState<QaMessage[]>([]);
  const [qaProductId, setQaProductId] = useState(product.id);

  // Cleanly derive product-scoped transient Q&A without cascading useEffect renders
  const effectiveQaHistory = qaProductId === product.id ? qaHistory : [];
  const effectiveAppliedConfirmSize = qaProductId === product.id ? appliedConfirmSize : null;

  const handleOpenEdit = () => {
    setDraft(createDraftFromProfile(activeProfile, Boolean(savedProfile?.consentSaved)));
    setFormErrors({});
    setDeletedBanner(false);
    setIsEditingForm(true);
  };

  const handleDeleteSaved = () => {
    onDeleteSavedProfile();
    setDraft(createDraftFromProfile(null, false));
    setFormErrors({});
    setDeletedBanner(true);
    setIsEditingForm(true);
  };

  const handleSwitchHeightUnit = (nextUnit: HeightUnit) => {
    if (nextUnit === draft.heightUnit) return;
    setDraft((prev) => {
      if (nextUnit === 'ft_in') {
        const cm = parseNumericField(prev.heightCmText);
        if (cm && Number.isFinite(cm) && cm >= 100 && cm <= 240) {
          const { feet, inches } = cmToFtIn(cm);
          return {
            ...prev,
            heightUnit: 'ft_in',
            heightFeetText: String(feet),
            heightInchesText: String(inches),
          };
        }
        return { ...prev, heightUnit: 'ft_in' };
      } else {
        const ft = parseNumericField(prev.heightFeetText);
        const inc = parseNumericField(prev.heightInchesText) ?? 0;
        if (ft !== undefined && Number.isFinite(ft) && Number.isFinite(inc)) {
          return {
            ...prev,
            heightUnit: 'cm',
            heightCmText: String(Math.round(ftInToCm(ft, inc))),
          };
        }
        return { ...prev, heightUnit: 'cm' };
      }
    });
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.height;
      return next;
    });
  };

  const handleSwitchWeightUnit = (nextUnit: WeightUnit) => {
    if (nextUnit === draft.weightUnit) return;
    setDraft((prev) => {
      const val = parseNumericField(prev.weightText);
      if (val !== undefined && Number.isFinite(val) && val > 0) {
        const converted =
          nextUnit === 'lb' ? Math.round(kgToLb(val)) : Math.round(lbToKg(val));
        return { ...prev, weightUnit: nextUnit, weightText: String(converted) };
      }
      return { ...prev, weightUnit: nextUnit };
    });
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.weight;
      return next;
    });
  };

  const handleSwitchBodyUnit = (nextUnit: BodyMeasureUnit) => {
    if (nextUnit === draft.bodyUnit) return;
    const conv = (raw: string) => {
      const val = parseNumericField(raw);
      if (val === undefined || !Number.isFinite(val) || val <= 0) return raw;
      return nextUnit === 'in'
        ? String(cmToIn(val))
        : String(Math.round(inToCm(val)));
    };
    setDraft((prev) => ({
      ...prev,
      bodyUnit: nextUnit,
      bustText: conv(prev.bustText),
      waistText: conv(prev.waistText),
      hipText: conv(prev.hipText),
    }));
  };

  const handleSubmitMeasurements = (e: React.FormEvent) => {
    e.preventDefault();
    setDeletedBanner(false);
    const nextErrors: Record<string, string> = {};

    let heightCm: number | undefined;
    if (draft.heightUnit === 'cm') {
      const parsed = parseNumericField(draft.heightCmText);
      if (parsed !== undefined) {
        heightCm = parsed;
      }
    } else {
      const hasFt = draft.heightFeetText.trim().length > 0;
      const hasIn = draft.heightInchesText.trim().length > 0;
      if (hasFt || hasIn) {
        const ft = parseNumericField(draft.heightFeetText);
        const inc = hasIn ? parseNumericField(draft.heightInchesText) : 0;
        if (
          ft === undefined ||
          !Number.isFinite(ft) ||
          inc === undefined ||
          !Number.isFinite(inc) ||
          ft < 4 ||
          ft > 7 ||
          inc < 0 ||
          inc > 11
        ) {
          nextErrors.height = sf.feetInchesError;
        } else {
          heightCm = ftInToCm(ft, inc);
        }
      }
    }

    let weightKg: number | undefined;
    const rawWeight = parseNumericField(draft.weightText);
    if (rawWeight !== undefined) {
      if (!Number.isFinite(rawWeight)) {
        weightKg = NaN;
      } else {
        weightKg = draft.weightUnit === 'lb' ? lbToKg(rawWeight) : rawWeight;
      }
    }

    const parseBodyField = (raw: string): number | undefined => {
      const v = parseNumericField(raw);
      if (v === undefined) return undefined;
      if (!Number.isFinite(v)) return NaN;
      return draft.bodyUnit === 'in' ? inToCm(v) : v;
    };

    const bustCm = parseBodyField(draft.bustText);
    const waistCm = parseBodyField(draft.waistText);
    const hipCm = parseBodyField(draft.hipText);

    const validation = validateCustomerMeasurements({
      heightCm,
      weightKg,
      bustCm,
      waistCm,
      hipCm,
      usualSize: draft.usualSize || undefined,
      preferredFit: draft.preferredFit,
      referenceBrand: draft.referenceBrand || undefined,
      referenceBrandSize: draft.referenceBrandSize || undefined,
    });

    if (!validation.valid) {
      if (validation.errors.height) nextErrors.height = validation.errors.height[language];
      if (validation.errors.weight) nextErrors.weight = validation.errors.weight[language];
      if (validation.errors.bust) nextErrors.bust = validation.errors.bust[language];
      if (validation.errors.waist) nextErrors.waist = validation.errors.waist[language];
      if (validation.errors.hip) nextErrors.hip = validation.errors.hip[language];
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});

    const nextProfile: CustomerFitProfile = {
      heightCm: validation.normalized.heightCm,
      weightKg: validation.normalized.weightKg,
      usualSize: validation.normalized.usualSize,
      preferredFit: validation.normalized.preferredFit,
      bustCm: validation.normalized.bustCm,
      waistCm: validation.normalized.waistCm,
      hipCm: validation.normalized.hipCm,
      referenceBrand: validation.normalized.referenceBrand,
      referenceBrandSize: validation.normalized.referenceBrandSize,
      heightUnit: draft.heightUnit,
      weightUnit: draft.weightUnit,
      bodyUnit: draft.bodyUnit,
      consentSaved: draft.consentChecked,
      updatedAt: new Date().toISOString(),
    };

    if (draft.consentChecked) {
      onSaveProfile(nextProfile);
    } else {
      onUpdateSessionProfile(nextProfile);
    }

    setIsEditingForm(false);
    setAppliedConfirmSize(null);
  };

  const handleApplyRecommendedSize = () => {
    if (!recommendation.recommendedSize) return;
    onSelectSize(recommendation.recommendedSize);
    setQaProductId(product.id);
    setAppliedConfirmSize(recommendation.recommendedSize);
  };

  const handleAskQuestion = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    const answer = answerFitQuestion({
      question: clean,
      product,
      store,
      profile: activeProfile,
      recommendation,
      selectedColor,
      language,
    });
    setQaProductId(product.id);
    setQaHistory((prev) => [
      ...(qaProductId === product.id ? prev : []).slice(-3),
      {
        id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: clean,
        answer,
      },
    ]);
    setQaInput('');
  };

  const isNonSizedOrMissingChart =
    recommendation.status === 'non_sized_accessory' ||
    recommendation.status === 'insufficient_product_data';

  const shouldShowForm =
    !isNonSizedOrMissingChart &&
    (isEditingForm || recommendation.status === 'insufficient_customer_data');

  const isRecommendedAlreadySelected =
    Boolean(recommendation.recommendedSize) &&
    selectedSize === recommendation.recommendedSize;

  const sizeConfirmText = useMemo(() => {
    if (!effectiveAppliedConfirmSize) return null;
    return sf.sizeSelectedConfirm.replace('{size}', effectiveAppliedConfirmSize);
  }, [effectiveAppliedConfirmSize, sf.sizeSelectedConfirm]);

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.section
          key="smart-fit-advisor-panel"
          data-testid="smart-fit-panel"
          aria-label={sf.panelTitle}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden"
        >
          <div className="mt-3 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 shadow-[var(--shadow-sm)] space-y-4">
            {/* Panel Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-secondary-soft)] text-[var(--color-text-accent)] border border-[var(--color-border)]">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-[var(--color-text-primary)] leading-snug">
                    <AtelierProximityText>{sf.panelTitle}</AtelierProximityText>
                  </h3>
                  <p className="text-[11px] text-[var(--color-text-muted)] leading-relaxed">
                    {sf.triggerSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClosePanel}
                aria-label={sf.closePanelAria}
                data-testid="smart-fit-close-btn"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-hover)] hover:text-[var(--color-text-primary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-focus-ring)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Deleted Notice */}
            {deletedBanner && (
              <div
                role="status"
                data-testid="smart-fit-deleted-notice"
                className="rounded-xl bg-[var(--color-background-secondary)]/80 border border-[var(--color-border)] px-3 py-2 text-xs text-[var(--color-text-secondary)] flex items-center gap-2"
              >
                <Check className="w-3.5 h-3.5 shrink-0 text-[var(--color-text-accent)]" />
                <span>{sf.deletedNotice}</span>
              </div>
            )}

            {/* Saved Measurements Recognition Strip */}
            {!isNonSizedOrMissingChart && hasSaved && !shouldShowForm && (
              <div
                data-testid="smart-fit-saved-banner"
                className="rounded-2xl bg-[var(--color-brand-secondary-soft)]/55 border border-[var(--color-border)] p-3.5 flex flex-col gap-2.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0 text-[var(--color-text-accent)]" />
                    <span>{sf.savedRecognitionTitle}</span>
                  </p>
                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                    {sf.savedRecognitionSubtitle}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleOpenEdit}
                    data-testid="smart-fit-edit-btn"
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                  >
                    <Pencil className="w-3 h-3 text-[var(--color-text-accent)]" />
                    <span>{sf.editMeasurementsBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSaved}
                    data-testid="smart-fit-delete-btn"
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-error-text)] hover:bg-[var(--color-error-bg)]/40 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{sf.deleteMeasurementsBtn}</span>
                  </button>
                </div>
              </div>
            )}

            {/* In-session (unsaved) quick edit trigger when showing a calculated recommendation */}
            {!isNonSizedOrMissingChart && !hasSaved && !shouldShowForm && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--color-background-secondary)]/60 border border-[var(--color-border-subtle)] px-3 py-2">
                <span className="text-[11px] text-[var(--color-text-secondary)] flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                  {sf.privacyBannerTitle}
                </span>
                <button
                  type="button"
                  onClick={handleOpenEdit}
                  data-testid="smart-fit-edit-btn"
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-3 py-1 text-[11px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                >
                  <Pencil className="w-3 h-3 text-[var(--color-text-accent)]" />
                  <span>{sf.editMeasurementsBtn}</span>
                </button>
              </div>
            )}

            {/* Honest Fallback for Non-Sized Accessories or Products Missing Charts */}
            {isNonSizedOrMissingChart && (
              <div
                data-testid="smart-fit-unavailable-notice"
                className="rounded-2xl bg-[var(--color-background-secondary)]/70 border border-[var(--color-border)] p-3.5 space-y-1.5"
              >
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {recommendation.fitDescription[language]}
                </p>
                <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {recommendation.explanation[language]}
                </p>
              </div>
            )}

            {/* Measurement Input & Explicit Consent Form */}
            {shouldShowForm && (
              <form
                onSubmit={handleSubmitMeasurements}
                noValidate
                data-testid="smart-fit-form"
                className="space-y-3.5"
              >
                {!hasSaved && (
                  <div className="rounded-2xl bg-[var(--color-background-secondary)]/60 border border-[var(--color-border-subtle)] p-3 space-y-1">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1.5">
                      <Ruler className="w-3.5 h-3.5 text-[var(--color-text-accent)]" />
                      <span>{sf.privacyBannerTitle}</span>
                    </p>
                    <p className="text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
                      {sf.privacyBannerDesc}
                    </p>
                  </div>
                )}

                {recommendation.status === 'insufficient_customer_data' &&
                  Object.keys(formErrors).length === 0 && (
                    <p
                      data-testid="smart-fit-insufficient-msg"
                      className="text-xs text-[var(--color-text-accent)] font-medium leading-relaxed"
                    >
                      {recommendation.fitDescription[language]}{' '}
                      <span className="font-normal text-[var(--color-text-secondary)]">
                        {recommendation.explanation[language]}
                      </span>
                    </p>
                  )}

                {/* Height & Weight Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Height */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="smart-fit-height-input"
                        className="text-xs font-semibold text-[var(--color-text-primary)]"
                      >
                        {sf.heightLabel}
                      </label>
                      <div
                        className="inline-flex rounded-full bg-[var(--color-background-secondary)] p-0.5 border border-[var(--color-border)]"
                        role="group"
                        aria-label={`${sf.heightLabel} unit`}
                      >
                        {(['cm', 'ft_in'] as const).map((unitOption) => (
                          <button
                            key={unitOption}
                            type="button"
                            onClick={() => handleSwitchHeightUnit(unitOption)}
                            data-testid={`smart-fit-height-unit-${unitOption}`}
                            aria-pressed={draft.heightUnit === unitOption}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                              draft.heightUnit === unitOption
                                ? 'bg-[var(--color-surface)] text-[var(--color-text-accent)] shadow-xs'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                            }`}
                          >
                            {unitOption === 'cm' ? 'cm' : 'ft/in'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {draft.heightUnit === 'cm' ? (
                      <input
                        id="smart-fit-height-input"
                        type="number"
                        inputMode="decimal"
                        step="1"
                        placeholder="165"
                        value={draft.heightCmText}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, heightCmText: e.target.value }))
                        }
                        data-testid="smart-fit-height-cm"
                        className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-3 py-2 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)] tabular-nums"
                      />
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="relative">
                          <input
                            id="smart-fit-height-input"
                            type="number"
                            inputMode="numeric"
                            placeholder="5"
                            value={draft.heightFeetText}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, heightFeetText: e.target.value }))
                            }
                            aria-label={`${sf.heightLabel} ${sf.feetLabel}`}
                            data-testid="smart-fit-height-ft"
                            className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-3 py-2 pe-8 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)] tabular-nums"
                          />
                          <span className="pointer-events-none absolute inset-y-0 end-2.5 flex items-center text-[10px] text-[var(--color-text-muted)]">
                            {sf.feetLabel}
                          </span>
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            inputMode="numeric"
                            placeholder="5"
                            value={draft.heightInchesText}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, heightInchesText: e.target.value }))
                            }
                            aria-label={`${sf.heightLabel} ${sf.inchesLabel}`}
                            data-testid="smart-fit-height-in"
                            className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-3 py-2 pe-8 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)] tabular-nums"
                          />
                          <span className="pointer-events-none absolute inset-y-0 end-2.5 flex items-center text-[10px] text-[var(--color-text-muted)]">
                            {sf.inchesLabel}
                          </span>
                        </div>
                      </div>
                    )}

                    {formErrors.height && (
                      <p
                        role="alert"
                        data-testid="smart-fit-error-height"
                        className="text-[11px] text-[var(--color-error-text)] flex items-center gap-1"
                      >
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{formErrors.height}</span>
                      </p>
                    )}
                  </div>

                  {/* Weight */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="smart-fit-weight-input"
                        className="text-xs font-semibold text-[var(--color-text-primary)]"
                      >
                        {sf.weightLabel}
                      </label>
                      <div
                        className="inline-flex rounded-full bg-[var(--color-background-secondary)] p-0.5 border border-[var(--color-border)]"
                        role="group"
                        aria-label={`${sf.weightLabel} unit`}
                      >
                        {(['kg', 'lb'] as const).map((unitOption) => (
                          <button
                            key={unitOption}
                            type="button"
                            onClick={() => handleSwitchWeightUnit(unitOption)}
                            data-testid={`smart-fit-weight-unit-${unitOption}`}
                            aria-pressed={draft.weightUnit === unitOption}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                              draft.weightUnit === unitOption
                                ? 'bg-[var(--color-surface)] text-[var(--color-text-accent)] shadow-xs'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
                            }`}
                          >
                            {unitOption}
                          </button>
                        ))}
                      </div>
                    </div>

                    <input
                      id="smart-fit-weight-input"
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      placeholder={draft.weightUnit === 'lb' ? '132' : '60'}
                      value={draft.weightText}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, weightText: e.target.value }))
                      }
                      data-testid="smart-fit-weight-input"
                      className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-3 py-2 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)] tabular-nums"
                    />

                    {formErrors.weight && (
                      <p
                        role="alert"
                        data-testid="smart-fit-error-weight"
                        className="text-[11px] text-[var(--color-error-text)] flex items-center gap-1"
                      >
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{formErrors.weight}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Usual Size + Preferred Fit */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {sf.usualSizeLabel}
                    </p>
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label={sf.usualSizeLabel}
                    >
                      {STANDARD_USUAL_SIZES.map((sz) => {
                        const selected = draft.usualSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            aria-pressed={selected}
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                usualSize: p.usualSize === sz ? '' : sz,
                              }))
                            }
                            data-testid={`smart-fit-usual-${sz}`}
                            className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                              selected
                                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                                : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {sf.preferredFitLabel}
                    </p>
                    <div
                      className="grid grid-cols-3 gap-1.5"
                      role="group"
                      aria-label={sf.preferredFitLabel}
                    >
                      {(
                        [
                          { id: 'fitted', label: sf.fitFitted },
                          { id: 'regular', label: sf.fitRegular },
                          { id: 'loose', label: sf.fitLoose },
                        ] as const
                      ).map((opt) => {
                        const selected = draft.preferredFit === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() =>
                              setDraft((p) => ({ ...p, preferredFit: opt.id }))
                            }
                            data-testid={`smart-fit-pref-${opt.id}`}
                            className={`min-h-[34px] rounded-full px-2 py-1 text-xs font-semibold transition-colors truncate ${
                              selected
                                ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                                : 'bg-[var(--color-background-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Collapsible Optional Body Measurements & Reference Brand */}
                <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-background-secondary)]/35">
                  <button
                    type="button"
                    onClick={() => setShowOptionalDetails((prev) => !prev)}
                    aria-expanded={showOptionalDetails}
                    data-testid="smart-fit-optional-toggle"
                    className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-text-accent)] transition-colors"
                  >
                    <span>{sf.optionalDetailsToggle}</span>
                    {showOptionalDetails ? (
                      <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </button>

                  {showOptionalDetails && (
                    <div className="px-3 pb-3 pt-1 space-y-3 border-t border-[var(--color-border-subtle)]">
                      <div className="flex items-center justify-end gap-2">
                        <div
                          className="inline-flex rounded-full bg-[var(--color-surface)] p-0.5 border border-[var(--color-border)]"
                          role="group"
                          aria-label="Body measurement unit"
                        >
                          {(['cm', 'in'] as const).map((unitOption) => (
                            <button
                              key={unitOption}
                              type="button"
                              onClick={() => handleSwitchBodyUnit(unitOption)}
                              data-testid={`smart-fit-body-unit-${unitOption}`}
                              aria-pressed={draft.bodyUnit === unitOption}
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${
                                draft.bodyUnit === unitOption
                                  ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)]'
                                  : 'text-[var(--color-text-muted)]'
                              }`}
                            >
                              {unitOption}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label
                            htmlFor="smart-fit-bust-input"
                            className="block text-[11px] font-medium text-[var(--color-text-secondary)] mb-1"
                          >
                            {sf.bustLabel} ({draft.bodyUnit})
                          </label>
                          <input
                            id="smart-fit-bust-input"
                            type="number"
                            inputMode="decimal"
                            step="0.5"
                            placeholder={draft.bodyUnit === 'in' ? '35' : '90'}
                            value={draft.bustText}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, bustText: e.target.value }))
                            }
                            data-testid="smart-fit-bust-input"
                            className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] tabular-nums"
                          />
                          {formErrors.bust && (
                            <p role="alert" className="mt-1 text-[10px] text-[var(--color-error-text)]">
                              {formErrors.bust}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="smart-fit-waist-input"
                            className="block text-[11px] font-medium text-[var(--color-text-secondary)] mb-1"
                          >
                            {sf.waistLabel} ({draft.bodyUnit})
                          </label>
                          <input
                            id="smart-fit-waist-input"
                            type="number"
                            inputMode="decimal"
                            step="0.5"
                            placeholder={draft.bodyUnit === 'in' ? '28' : '72'}
                            value={draft.waistText}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, waistText: e.target.value }))
                            }
                            data-testid="smart-fit-waist-input"
                            className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] tabular-nums"
                          />
                          {formErrors.waist && (
                            <p role="alert" className="mt-1 text-[10px] text-[var(--color-error-text)]">
                              {formErrors.waist}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="smart-fit-hip-input"
                            className="block text-[11px] font-medium text-[var(--color-text-secondary)] mb-1"
                          >
                            {sf.hipLabel} ({draft.bodyUnit})
                          </label>
                          <input
                            id="smart-fit-hip-input"
                            type="number"
                            inputMode="decimal"
                            step="0.5"
                            placeholder={draft.bodyUnit === 'in' ? '38.5' : '98'}
                            value={draft.hipText}
                            onChange={(e) =>
                              setDraft((p) => ({ ...p, hipText: e.target.value }))
                            }
                            data-testid="smart-fit-hip-input"
                            className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] tabular-nums"
                          />
                          {formErrors.hip && (
                            <p role="alert" className="mt-1 text-[10px] text-[var(--color-error-text)]">
                              {formErrors.hip}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label
                            htmlFor="smart-fit-brand-select"
                            className="block text-[11px] font-medium text-[var(--color-text-secondary)] mb-1"
                          >
                            {sf.referenceBrandLabel}
                          </label>
                          <select
                            id="smart-fit-brand-select"
                            value={draft.referenceBrand}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                referenceBrand: e.target.value,
                                referenceBrandSize: e.target.value
                                  ? p.referenceBrandSize || p.usualSize || 'M'
                                  : '',
                              }))
                            }
                            className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)]"
                          >
                            <option value="">{sf.referenceBrandNone}</option>
                            {REFERENCE_BRAND_OPTIONS.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.label[language]}
                              </option>
                            ))}
                          </select>
                        </div>

                        {draft.referenceBrand && (
                          <div>
                            <label
                              htmlFor="smart-fit-brand-size-select"
                              className="block text-[11px] font-medium text-[var(--color-text-secondary)] mb-1"
                            >
                              {sf.referenceBrandSizeLabel}
                            </label>
                            <select
                              id="smart-fit-brand-size-select"
                              value={draft.referenceBrandSize}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  referenceBrandSize: e.target.value,
                                }))
                              }
                              className="w-full rounded-xl bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)]"
                            >
                              {STANDARD_USUAL_SIZES.map((sz) => (
                                <option key={sz} value={sz}>
                                  {sz}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Strict Explicit Consent Checkbox & Privacy Assurance */}
                <div className="space-y-2 rounded-xl bg-[var(--color-background-secondary)]/45 border border-[var(--color-border-subtle)] p-3">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--color-text-primary)]">
                    <input
                      type="checkbox"
                      checked={draft.consentChecked}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, consentChecked: e.target.checked }))
                      }
                      data-testid="smart-fit-consent-checkbox"
                      className="mt-0.5 h-4 w-4 rounded border-[var(--color-input-border)] accent-[var(--color-brand-accent)]"
                    />
                    <span className="leading-relaxed font-medium">
                      {sf.consentCheckboxLabel}
                    </span>
                  </label>
                  <p className="text-[11px] leading-relaxed text-[var(--color-text-muted)] flex items-start gap-1.5">
                    <Shield className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--color-text-accent)]" />
                    <span>{sf.privacyNoteLine}</span>
                  </p>
                </div>

                {/* Form Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    data-testid="smart-fit-submit-btn"
                    className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] px-4 py-2 text-xs font-semibold shadow-[var(--shadow-sm)] transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {recommendation.status === 'insufficient_customer_data'
                        ? sf.calculateBtn
                        : sf.updateRecBtn}
                    </span>
                  </button>
                  {recommendation.status !== 'insufficient_customer_data' && (
                    <button
                      type="button"
                      onClick={() => setIsEditingForm(false)}
                      className="min-h-[40px] rounded-full border border-[var(--color-border)] bg-[var(--color-background-secondary)] px-4 py-2 text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] transition-colors"
                    >
                      {sf.cancelEditBtn}
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* Editorial Product-Specific Recommendation Result */}
            {!isNonSizedOrMissingChart &&
              recommendation.status !== 'insufficient_customer_data' &&
              !shouldShowForm && (
                <div
                  data-testid="smart-fit-result"
                  className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-accent)]">
                        {sf.resultEyebrow}
                      </p>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span
                          data-testid="smart-fit-recommended-size"
                          className="font-display text-3xl font-semibold text-[var(--color-text-primary)]"
                        >
                          {recommendation.recommendedSize ?? recommendation.idealSize}
                        </span>
                        <span className="text-xs text-[var(--color-text-secondary)]">
                          {sf.sizeLabel}
                        </span>
                      </div>
                    </div>

                    {recommendation.matchPercentage !== null && (
                      <div className="text-end">
                        <div
                          data-testid="smart-fit-match-pct"
                          className="inline-flex items-baseline gap-1 rounded-full bg-[var(--color-brand-secondary-soft)] border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-text-accent)] tabular-nums"
                        >
                          <span>{recommendation.matchPercentage}%</span>
                          <span className="font-medium">{sf.matchScoreLabel}</span>
                        </div>
                        <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">
                          {recommendation.dataPrecision === 'measured'
                            ? sf.measuredPrecisionBadge
                            : sf.estimatedPrecisionBadge}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Fit Description & Multi-Factor Explanation */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)] leading-relaxed">
                      {recommendation.fitDescription[language]}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {recommendation.explanation[language]}
                    </p>
                  </div>

                  {/* Availability Fallback Notice (when ideal size or shade is out of stock) */}
                  {recommendation.availabilityNote && (
                    <div
                      data-testid="smart-fit-availability-note"
                      className="rounded-xl bg-[var(--color-brand-primary-soft)]/55 border border-[var(--color-border)] p-2.5 text-xs text-[var(--color-text-primary)] space-y-2"
                    >
                      <p className="leading-relaxed">{recommendation.availabilityNote[language]}</p>
                      {recommendation.status === 'shade_unavailable' &&
                        recommendation.availableInOtherShades.length > 0 &&
                        onSelectColor && (
                          <div className="flex flex-wrap gap-1.5">
                            {recommendation.availableInOtherShades.map((shade) => (
                              <button
                                key={shade}
                                type="button"
                                onClick={() => onSelectColor(shade)}
                                className="rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-selected)] hover:text-[var(--color-ink-on-pink)] transition-colors"
                              >
                                {shade}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  )}

                  {/* Comparative More Fitted / More Relaxed Sizes */}
                  {(recommendation.moreFittedSize || recommendation.moreRelaxedSize) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5 text-xs">
                      {recommendation.moreFittedSize && (
                        <div className="rounded-xl bg-[var(--color-background-secondary)]/55 border border-[var(--color-border-subtle)] px-3 py-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[var(--color-text-secondary)]">
                            {sf.moreFittedLabel}:
                          </span>
                          <span className="font-semibold text-[var(--color-text-primary)]">
                            {recommendation.moreFittedSize.size}
                            {!recommendation.moreFittedSize.available && (
                              <span className="ms-1 text-[10px] font-normal text-[var(--color-text-muted)]">
                                ({sf.unavailableShort})
                              </span>
                            )}
                          </span>
                        </div>
                      )}
                      {recommendation.moreRelaxedSize && (
                        <div className="rounded-xl bg-[var(--color-background-secondary)]/55 border border-[var(--color-border-subtle)] px-3 py-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[var(--color-text-secondary)]">
                            {sf.moreRelaxedLabel}:
                          </span>
                          <span className="font-semibold text-[var(--color-text-primary)]">
                            {recommendation.moreRelaxedSize.size}
                            {!recommendation.moreRelaxedSize.available && (
                              <span className="ms-1 text-[10px] font-normal text-[var(--color-text-muted)]">
                                ({sf.unavailableShort})
                              </span>
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Direct "Select This Size" Action (Never auto-adds to cart) */}
                  {recommendation.recommendedSize && (
                    <div className="pt-1 space-y-1.5">
                      <button
                        type="button"
                        onClick={handleApplyRecommendedSize}
                        data-testid="smart-fit-select-size-btn"
                        className={`w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors ${
                          isRecommendedAlreadySelected
                            ? 'bg-[var(--color-selected)] text-[var(--color-ink-on-pink)] border border-[var(--color-text-accent)]/30'
                            : 'bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] shadow-[var(--shadow-sm)]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>
                          {sf.selectThisSizeBtn} ({recommendation.recommendedSize})
                        </span>
                      </button>

                      {sizeConfirmText && (
                        <p
                          role="status"
                          data-testid="smart-fit-selected-confirm"
                          className="text-[11px] text-center font-medium text-[var(--color-text-accent)]"
                        >
                          {sizeConfirmText}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

            {/* Personalized Grounded MASA Fit Q&A */}
            <div className="pt-2 border-t border-[var(--color-border-subtle)] space-y-2.5">
              <div>
                <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                  {sf.qaSectionTitle}
                </p>
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  {sf.qaGreetingNote}
                </p>
              </div>

              {/* Quick Question Chips */}
              <div className="flex flex-wrap gap-1.5">
                {sf.qaQuickQuestions.map((qText) => (
                  <button
                    key={qText}
                    type="button"
                    onClick={() => handleAskQuestion(qText)}
                    className="rounded-full bg-[var(--color-background-secondary)]/85 border border-[var(--color-border)] px-3 py-1.5 text-[11px] font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-hover)] hover:border-[var(--color-brand-secondary)] transition-colors text-start"
                  >
                    {qText}
                  </button>
                ))}
              </div>

              {/* Answer Thread */}
              {effectiveQaHistory.length > 0 && (
                <div
                  data-testid="smart-fit-qa-thread"
                  className="space-y-2 max-h-44 overflow-y-auto pe-1"
                >
                  {effectiveQaHistory.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-[var(--color-background-secondary)]/55 border border-[var(--color-border-subtle)] p-2.5 space-y-1 text-xs"
                    >
                      <p className="font-semibold text-[var(--color-text-primary)]">
                        {item.question}
                      </p>
                      <p className="text-[var(--color-text-secondary)] leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Custom Fit Question Input */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAskQuestion(qaInput);
                    }
                  }}
                  placeholder={sf.qaInputPlaceholder}
                  aria-label={sf.qaSectionTitle}
                  data-testid="smart-fit-qa-input"
                  className="flex-1 min-w-0 rounded-full bg-[var(--color-input-bg)] border border-[var(--color-input-border)] px-3.5 py-2 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-placeholder)] focus:outline-none focus:border-[var(--color-input-focus)]"
                />
                <button
                  type="button"
                  onClick={() => handleAskQuestion(qaInput)}
                  aria-label={sf.qaSendAria}
                  data-testid="smart-fit-qa-submit"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-button-primary)] hover:bg-[var(--color-button-primary-hover)] text-[var(--color-button-primary-text)] transition-colors"
                >
                  <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

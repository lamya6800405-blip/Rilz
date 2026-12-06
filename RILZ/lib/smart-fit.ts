import type {
  BodyMeasureUnit,
  CartItem,
  CustomerFitProfile,
  FabricElasticity,
  GarmentCut,
  GarmentSizeMeasurement,
  HeightUnit,
  Language,
  LocalizedText,
  PreferredFit,
  Product,
  Store,
  StoreSizingSystem,
  WeightUnit,
} from './types';
import { resolveVariantRecord } from './variant-availability';

export const STANDARD_USUAL_SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;

export interface ReferenceBrandOption {
  id: string;
  label: LocalizedText;
  /** Positive means brand tends to run larger than standard EU; negative means runs smaller/fitted. */
  bustOffsetCm: number;
}

export const REFERENCE_BRAND_OPTIONS: readonly ReferenceBrandOption[] = [
  {
    id: 'zara',
    label: { en: 'Zara (Fitted EU)', fr: 'Zara (Coupe ajustée)', ar: 'زارا (قصة ضيقة نسبياً)' },
    bustOffsetCm: -1.5,
  },
  {
    id: 'sandro',
    label: { en: 'Sandro / Maje (Parisian)', fr: 'Sandro / Maje (Parisien)', ar: 'ساندرو / ماج (باريسي)' },
    bustOffsetCm: -2.0,
  },
  {
    id: 'mango',
    label: { en: 'Mango (Standard EU)', fr: 'Mango (Standard EU)', ar: 'مانجو (أوروبي قياسي)' },
    bustOffsetCm: 0,
  },
  {
    id: 'cos',
    label: { en: 'COS (Architectural)', fr: 'COS (Coupe ample)', ar: 'كوس (قصة واسعة)' },
    bustOffsetCm: 2.5,
  },
  {
    id: 'hm',
    label: { en: 'H&M (Relaxed)', fr: 'H&M (Décontracté)', ar: 'إتش آند إم (مريح)' },
    bustOffsetCm: 1.0,
  },
];

export interface SmartFitDraftInput {
  heightCm?: number;
  heightFeet?: number;
  heightInches?: number;
  weightKg?: number;
  usualSize?: string;
  preferredFit: PreferredFit;
  bustCm?: number;
  waistCm?: number;
  hipCm?: number;
  referenceBrand?: string;
  referenceBrandSize?: string;
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  bodyUnit: BodyMeasureUnit;
}

export interface SmartFitValidationResult {
  valid: boolean;
  errors: Partial<Record<'height' | 'weight' | 'bust' | 'waist' | 'hip', LocalizedText>>;
  normalized: {
    heightCm?: number;
    weightKg?: number;
    bustCm?: number;
    waistCm?: number;
    hipCm?: number;
    usualSize?: string;
    preferredFit: PreferredFit;
    referenceBrand?: string;
    referenceBrandSize?: string;
  };
}

export type SmartFitStatus =
  | 'ready'
  | 'alternative_for_stock'
  | 'shade_unavailable'
  | 'insufficient_product_data'
  | 'insufficient_customer_data'
  | 'non_sized_accessory';

export interface SizeCandidateAnalysis {
  size: string;
  score: number;
  availableInColor: boolean;
  stockInColor: number;
  measurement: GarmentSizeMeasurement;
}

export interface SmartFitRecommendation {
  status: SmartFitStatus;
  idealSize: string | null;
  recommendedSize: string | null;
  matchPercentage: number | null;
  moreFittedSize: { size: string; available: boolean } | null;
  moreRelaxedSize: { size: string; available: boolean } | null;
  fitDescription: LocalizedText;
  explanation: LocalizedText;
  availabilityNote: LocalizedText | null;
  availableInOtherShades: string[];
  missingCustomerFields: Array<'height' | 'weight' | 'usualSize' | 'bodyMeasurements'>;
  sizeAnalyses: SizeCandidateAnalysis[];
  dataPrecision: 'measured' | 'estimated' | 'none';
}

// ---------------------------------------------------------------------------
// Unit Conversions & Formatting
// ---------------------------------------------------------------------------

export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  const totalInches = feet * 12 + inches;
  return Number((totalInches * 2.54).toFixed(1));
}

export function kgToLb(kg: number): number {
  return Number((kg * 2.20462).toFixed(1));
}

export function lbToKg(lb: number): number {
  return Number((lb / 2.20462).toFixed(1));
}

export function cmToIn(cm: number): number {
  return Number((cm / 2.54).toFixed(1));
}

export function inToCm(inches: number): number {
  return Number((inches * 2.54).toFixed(1));
}

export function formatLengthMeasure(cm: number, unit: BodyMeasureUnit, lang: Language): string {
  if (unit === 'in') {
    const val = cmToIn(cm);
    return lang === 'ar' ? `${val} بوصة` : `${val} in`;
  }
  const rounded = Number(cm.toFixed(0));
  return lang === 'ar' ? `${rounded} سم` : `${rounded} cm`;
}

export function formatBodyRange(
  range: [number, number],
  unit: BodyMeasureUnit,
  lang: Language
): string {
  if (unit === 'in') {
    const low = cmToIn(range[0]);
    const high = cmToIn(range[1]);
    return lang === 'ar' ? `${low}–${high} بوصة` : `${low}–${high} in`;
  }
  return lang === 'ar' ? `${range[0]}–${range[1]} سم` : `${range[0]}–${range[1]} cm`;
}

// ---------------------------------------------------------------------------
// Validation & Customer Profile Sufficiency
// ---------------------------------------------------------------------------

export function parseNumericField(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return NaN;
  return num;
}

export function validateCustomerMeasurements(input: {
  heightCm?: number;
  weightKg?: number;
  bustCm?: number;
  waistCm?: number;
  hipCm?: number;
  usualSize?: string;
  preferredFit: PreferredFit;
  referenceBrand?: string;
  referenceBrandSize?: string;
}): SmartFitValidationResult {
  const errors: SmartFitValidationResult['errors'] = {};

  const checkRange = (
    val: number | undefined,
    min: number,
    max: number,
    key: keyof SmartFitValidationResult['errors'],
    label: LocalizedText
  ): number | undefined => {
    if (val === undefined) return undefined;
    if (!Number.isFinite(val) || val <= 0 || val < min || val > max) {
      errors[key] = {
        en: `Please enter a valid ${label.en} (${min}–${max}).`,
        fr: `Veuillez saisir une valeur valide pour ${label.fr} (${min}–${max}).`,
        ar: `يرجى إدخال قيمة صحيحة لـ${label.ar} (${min}–${max}).`,
      };
      return undefined;
    }
    return Number(val.toFixed(1));
  };

  const heightCm = checkRange(input.heightCm, 120, 220, 'height', {
    en: 'height in cm',
    fr: 'la taille en cm',
    ar: 'الطول بالسنتيمتر',
  });
  const weightKg = checkRange(input.weightKg, 30, 180, 'weight', {
    en: 'weight in kg',
    fr: 'le poids en kg',
    ar: 'الوزن بالكيلوجرام',
  });
  const bustCm = checkRange(input.bustCm, 60, 160, 'bust', {
    en: 'bust measurement in cm',
    fr: 'le tour de poitrine en cm',
    ar: 'محيط الصدر بالسنتيمتر',
  });
  const waistCm = checkRange(input.waistCm, 45, 145, 'waist', {
    en: 'waist measurement in cm',
    fr: 'le tour de taille en cm',
    ar: 'محيط الخصر بالسنتيمتر',
  });
  const hipCm = checkRange(input.hipCm, 65, 170, 'hip', {
    en: 'hip measurement in cm',
    fr: 'le tour de hanches en cm',
    ar: 'محيط الورك بالسنتيمتر',
  });

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      heightCm,
      weightKg,
      bustCm,
      waistCm,
      hipCm,
      usualSize: input.usualSize?.trim() || undefined,
      preferredFit: input.preferredFit,
      referenceBrand: input.referenceBrand?.trim() || undefined,
      referenceBrandSize: input.referenceBrandSize?.trim() || undefined,
    },
  };
}

export function hasSavedFitMeasurements(profile: CustomerFitProfile | null | undefined): boolean {
  if (!profile || !profile.consentSaved) return false;
  return Boolean(
    profile.heightCm ||
      profile.weightKg ||
      profile.usualSize ||
      profile.bustCm ||
      profile.waistCm ||
      profile.hipCm
  );
}

export function hasSufficientFitInputs(profile: {
  heightCm?: number;
  weightKg?: number;
  usualSize?: string;
  bustCm?: number;
  waistCm?: number;
  hipCm?: number;
  referenceBrandSize?: string;
}): boolean {
  const directCount = [profile.bustCm, profile.waistCm, profile.hipCm].filter(
    (v) => typeof v === 'number' && Number.isFinite(v)
  ).length;
  if (directCount >= 1) return true;
  if (profile.heightCm && profile.weightKg) return true;
  if (profile.usualSize && (profile.heightCm || profile.weightKg || profile.referenceBrandSize)) {
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Body Frame Estimation & Multi-Factor Garment Fit Scoring
// ---------------------------------------------------------------------------

const SIZE_ANTHROPOMETRIC_BASE_CM: Record<
  string,
  { bust: number; waist: number; hip: number }
> = {
  XS: { bust: 82, waist: 64, hip: 90 },
  S: { bust: 86, waist: 68, hip: 94 },
  M: { bust: 91, waist: 73, hip: 99 },
  L: { bust: 96.5, waist: 78.5, hip: 104.5 },
  XL: { bust: 103, waist: 85, hip: 111 },
};

const STORE_SYSTEM_EASE_CM: Record<StoreSizingSystem, number> = {
  tailored_french: -1.4,
  standard_european: 0,
  relaxed_modest: 2.2,
};

function clampNumber(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function estimateCustomerFrameCm(profile: {
  heightCm?: number;
  weightKg?: number;
  usualSize?: string;
  bustCm?: number;
  waistCm?: number;
  hipCm?: number;
  referenceBrand?: string;
  referenceBrandSize?: string;
}): {
  bust: number;
  waist: number;
  hip: number;
  hasDirectMeasurements: boolean;
  directCount: number;
} {
  const directCount = [profile.bustCm, profile.waistCm, profile.hipCm].filter(
    (v) => typeof v === 'number' && Number.isFinite(v)
  ).length;

  // Compute statistical body frame estimate when height/weight or usual size are available
  let estBust = 90;
  let estWaist = 72;
  let estHip = 98;
  let estimateSamples = 0;

  if (profile.heightCm && profile.weightKg) {
    const heightM = profile.heightCm / 100;
    const bmi = profile.weightKg / (heightM * heightM);
    // Calibrated womenswear anthropometric curve around 165cm / 60kg (BMI ~22 => 89/71/97)
    const weightDelta = profile.weightKg - 60;
    const bmiDelta = bmi - 22.0;
    const heightDelta = profile.heightCm - 165;

    estBust = 89 + weightDelta * 0.62 + bmiDelta * 0.45 - heightDelta * 0.08;
    estWaist = 71 + weightDelta * 0.58 + bmiDelta * 0.52 - heightDelta * 0.09;
    estHip = 97 + weightDelta * 0.64 + bmiDelta * 0.42 - heightDelta * 0.06;
    estimateSamples += 2;
  } else if (profile.weightKg) {
    const weightDelta = profile.weightKg - 60;
    estBust = 89 + weightDelta * 0.72;
    estWaist = 71 + weightDelta * 0.68;
    estHip = 97 + weightDelta * 0.72;
    estimateSamples += 1;
  }

  const usualBase =
    profile.usualSize && SIZE_ANTHROPOMETRIC_BASE_CM[profile.usualSize.toUpperCase()]
      ? SIZE_ANTHROPOMETRIC_BASE_CM[profile.usualSize.toUpperCase()]
      : null;

  if (usualBase) {
    if (estimateSamples > 0) {
      estBust = estBust * 0.62 + usualBase.bust * 0.38;
      estWaist = estWaist * 0.62 + usualBase.waist * 0.38;
      estHip = estHip * 0.62 + usualBase.hip * 0.38;
    } else {
      estBust = usualBase.bust;
      estWaist = usualBase.waist;
      estHip = usualBase.hip;
    }
    estimateSamples += 1;
  }

  // Brand-specific reference calibration (e.g. "I wear M at Zara")
  if (profile.referenceBrandSize) {
    const refBase = SIZE_ANTHROPOMETRIC_BASE_CM[profile.referenceBrandSize.toUpperCase()];
    if (refBase) {
      const brandDef = REFERENCE_BRAND_OPTIONS.find((b) => b.id === profile.referenceBrand);
      const offset = brandDef?.bustOffsetCm ?? 0;
      const calibratedBust = refBase.bust + offset;
      const calibratedWaist = refBase.waist + offset * 0.9;
      const calibratedHip = refBase.hip + offset * 0.95;

      if (estimateSamples > 0) {
        estBust = estBust * 0.72 + calibratedBust * 0.28;
        estWaist = estWaist * 0.72 + calibratedWaist * 0.28;
        estHip = estHip * 0.72 + calibratedHip * 0.28;
      } else {
        estBust = calibratedBust;
        estWaist = calibratedWaist;
        estHip = calibratedHip;
      }
    }
  }

  return {
    bust: profile.bustCm ?? estBust,
    waist: profile.waistCm ?? estWaist,
    hip: profile.hipCm ?? estHip,
    hasDirectMeasurements: directCount > 0,
    directCount,
  };
}

function getEaseOffsetCm(params: {
  preferredFit: PreferredFit;
  cut: GarmentCut;
  storeSystem?: StoreSizingSystem;
}): number {
  const { preferredFit, cut, storeSystem } = params;
  let easeShift = 0;

  // Customer preferred fit intent
  if (preferredFit === 'fitted') easeShift -= 2.2;
  else if (preferredFit === 'loose') easeShift += 3.2;

  // Garment silhouette characteristics
  if (cut === 'fitted') {
    // Fitted silhouettes naturally feel closer; loose preference needs extra room
    easeShift += preferredFit === 'loose' ? 1.4 : 0.4;
  } else if (cut === 'structured') {
    // Structured coats/blazers need shoulder & layering ease
    easeShift += preferredFit === 'fitted' ? 0.5 : 2.2;
  } else if (cut === 'relaxed' || cut === 'oversized') {
    // Oversized/modest silhouettes already carry generous ease; fitted preference favors sizing down slightly
    easeShift += preferredFit === 'loose' ? 0.5 : -2.6;
  }

  // Store-specific grading bias (positive store bias means store runs generous, so effective demand shifts down)
  if (storeSystem) {
    easeShift -= STORE_SYSTEM_EASE_CM[storeSystem];
  }

  return easeShift;
}

function scoreRangeFit(
  targetValue: number,
  range: [number, number],
  elasticity: FabricElasticity
): number {
  const [min, max] = range;
  const span = Math.max(2, max - min);
  const mid = (min + max) / 2;

  // Stretch tolerance relaxes upper bound pressure gracefully
  const upperTolerance =
    elasticity === 'high_stretch' ? 4.5 : elasticity === 'slight_stretch' ? 2.0 : 0.4;
  const effectiveMax = max + upperTolerance;

  if (targetValue >= min && targetValue <= max) {
    // Centered in garment's sweet spot
    const distFromMid = Math.abs(targetValue - mid) / (span / 2);
    return clampNumber(1.0 - distFromMid * 0.14, 0.84, 1.0);
  }

  if (targetValue > max && targetValue <= effectiveMax) {
    const stretchRatio = (targetValue - max) / Math.max(0.5, upperTolerance);
    return clampNumber(0.86 - stretchRatio * 0.14, 0.72, 0.86);
  }

  if (targetValue > effectiveMax) {
    // Too tight! Non-stretch garments penalize tight overflow severely
    const over = targetValue - effectiveMax;
    const steepness = elasticity === 'non_stretch' ? 0.085 : 0.055;
    return clampNumber(0.68 - over * steepness, 0.05, 0.68);
  }

  // Smaller than min (looser fit)
  const under = min - targetValue;
  return clampNumber(0.84 - under * 0.042, 0.12, 0.84);
}

function isNonSizedProduct(product: Product): boolean {
  if (product.department === 'accessories') return true;
  const nonSizedTokens = new Set(['one size', 'adjustable', 'free size', 'taille unique']);
  return (
    product.sizes.length > 0 &&
    product.sizes.every((s) => nonSizedTokens.has(s.trim().toLowerCase()))
  );
}

function localizeCut(cut: GarmentCut, lang: Language): string {
  const map: Record<GarmentCut, LocalizedText> = {
    fitted: { en: 'fitted silhouette', fr: 'coupe ajustée', ar: 'قصة محددة' },
    regular: { en: 'balanced regular cut', fr: 'coupe droite équilibrée', ar: 'قصة متوازنة مريحة' },
    relaxed: { en: 'relaxed fluid drape', fr: 'coupe fluide et aérée', ar: 'قصة انسيابية مريحة' },
    oversized: { en: 'generous oversized drape', fr: 'coupe ample généreuse', ar: 'قصة واسعة فضفاضة' },
    structured: { en: 'structured tailored cut', fr: 'coupe structurée', ar: 'قصة مفصلة ومنظمة' },
  };
  return map[cut][lang];
}

function localizeElasticity(elasticity: FabricElasticity, lang: Language): string {
  const map: Record<FabricElasticity, LocalizedText> = {
    non_stretch: {
      en: 'non-stretch woven fabric',
      fr: 'tissu non extensible',
      ar: 'قماش غير مطاطي',
    },
    slight_stretch: {
      en: 'subtle natural stretch',
      fr: 'légère élasticité naturelle',
      ar: 'مرونة خفيفة مريحة',
    },
    high_stretch: {
      en: 'flexible stretch bodice',
      fr: 'maintien souple extensible',
      ar: 'مرونة عالية تتكيف مع القوام',
    },
  };
  return map[elasticity][lang];
}

function localizePreferredFit(fit: PreferredFit, lang: Language): string {
  const map: Record<PreferredFit, LocalizedText> = {
    fitted: { en: 'fitted feel', fr: 'effet ajusté', ar: 'قصة محددة' },
    regular: { en: 'comfortable balanced fit', fr: 'tombé équilibré et confortable', ar: 'قصة مريحة ومتناسقة' },
    loose: { en: 'relaxed, looser drape', fr: 'tombé ample et décontracté', ar: 'قصة واسعة ومريحة' },
  };
  return map[fit][lang];
}

export function recommendProductFit(params: {
  product: Product;
  store?: Store;
  profile: Partial<CustomerFitProfile> | null | undefined;
  selectedColor: string;
  cart?: readonly CartItem[];
}): SmartFitRecommendation {
  const { product, store, profile, selectedColor, cart } = params;

  if (isNonSizedProduct(product)) {
    return {
      status: 'non_sized_accessory',
      idealSize: null,
      recommendedSize: null,
      matchPercentage: null,
      moreFittedSize: null,
      moreRelaxedSize: null,
      fitDescription: {
        en: `This piece is offered in ${product.sizes[0] || 'One Size'} without garment body sizing.`,
        fr: `Cette pièce est proposée en ${product.sizes[0] || 'Taille Unique'} sans gradation corporelle.`,
        ar: `تتوفر هذه القطعة بمقاس ${product.sizes[0] || 'واحد'} ولا تعتمد على قياسات القوام.`,
      },
      explanation: {
        en: 'MASA does not display body-fit percentages for non-sized accessories or adjustable pieces.',
        fr: 'MASA n’invente pas de pourcentage morphologique pour les accessoires à taille unique.',
        ar: 'لا تعرض MASA نسبة تطابق للمقاسات في الإكسسوارات أو القطع ذات المقاس الواحد.',
      },
      availabilityNote: null,
      availableInOtherShades: [],
      missingCustomerFields: [],
      sizeAnalyses: [],
      dataPrecision: 'none',
    };
  }

  const spec = product.sizingSpec;
  if (!spec || spec.measurementsBySize.length === 0) {
    return {
      status: 'insufficient_product_data',
      idealSize: null,
      recommendedSize: null,
      matchPercentage: null,
      moreFittedSize: null,
      moreRelaxedSize: null,
      fitDescription: {
        en: 'MASA needs a little more garment sizing data to make a reliable recommendation.',
        fr: 'MASA manque de données de mensurations pour ce modèle afin de garantir une recommandation fiable.',
        ar: 'تحتاج MASA إلى معلومات مقاسات إضافية لهذه القطعة لتقديم توصية دقيقة وموثوقة.',
      },
      explanation: {
        en: `${product.storeName} has not yet published garment measurements or fabric elasticity for this design, so MASA will not invent a match percentage.`,
        fr: `${product.storeName} n’a pas encore publié les mesures exactes ni l’élasticité de ce modèle ; MASA n’invente aucun pourcentage.`,
        ar: `لم يضف متجر ${product.storeName} جدول قياسات القطعة أو مرونة القماش بعد، ولذلك لا تضع MASA نسبة تطابق تقديرية غير دقيقة.`,
      },
      availabilityNote: null,
      availableInOtherShades: [],
      missingCustomerFields: [],
      sizeAnalyses: [],
      dataPrecision: 'none',
    };
  }

  const normalizedProfile = {
    heightCm: profile?.heightCm,
    weightKg: profile?.weightKg,
    usualSize: profile?.usualSize,
    preferredFit: profile?.preferredFit ?? 'regular',
    bustCm: profile?.bustCm,
    waistCm: profile?.waistCm,
    hipCm: profile?.hipCm,
    referenceBrand: profile?.referenceBrand,
    referenceBrandSize: profile?.referenceBrandSize,
  };

  if (!hasSufficientFitInputs(normalizedProfile)) {
    const missing: SmartFitRecommendation['missingCustomerFields'] = [];
    if (!normalizedProfile.heightCm) missing.push('height');
    if (!normalizedProfile.weightKg) missing.push('weight');
    if (!normalizedProfile.usualSize) missing.push('usualSize');
    if (!normalizedProfile.bustCm && !normalizedProfile.waistCm && !normalizedProfile.hipCm) {
      missing.push('bodyMeasurements');
    }

    return {
      status: 'insufficient_customer_data',
      idealSize: null,
      recommendedSize: null,
      matchPercentage: null,
      moreFittedSize: null,
      moreRelaxedSize: null,
      fitDescription: {
        en: 'MASA needs a little more information to make a reliable recommendation.',
        fr: 'MASA a besoin de quelques informations supplémentaires pour vous conseiller avec fiabilité.',
        ar: 'تحتاج MASA إلى معلومات إضافية قليلة لتقديم توصية موثوقة لمقاسكِ.',
      },
      explanation: {
        en: 'Share your height and weight, or at least one body measurement (bust, waist, or hip) so MASA can match your proportions against this garment chart.',
        fr: 'Renseignez votre taille et votre poids, ou au moins une mesure (poitrine, taille ou hanches) pour calculer votre coupe exacte.',
        ar: 'أدخلي الطول والوزن، أو محيطاً واحداً على الأقل (الصدر أو الخصر أو الورك) لتتمكن MASA من مطابقتها مع قياسات هذه القطعة.',
      },
      availabilityNote: null,
      availableInOtherShades: [],
      missingCustomerFields: missing,
      sizeAnalyses: [],
      dataPrecision: 'none',
    };
  }

  const frame = estimateCustomerFrameCm(normalizedProfile);
  const easeShift = getEaseOffsetCm({
    preferredFit: normalizedProfile.preferredFit,
    cut: spec.cut,
    storeSystem: store?.sizingSystem,
  });

  // Match sizes listed on the product against its published size chart
  const chartMap = new Map(spec.measurementsBySize.map((m) => [m.size.toUpperCase(), m]));
  const orderedProductSizes = product.sizes.filter((s) => chartMap.has(s.toUpperCase()));

  if (orderedProductSizes.length === 0) {
    return {
      status: 'insufficient_product_data',
      idealSize: null,
      recommendedSize: null,
      matchPercentage: null,
      moreFittedSize: null,
      moreRelaxedSize: null,
      fitDescription: {
        en: 'MASA needs a little more information to make a reliable recommendation.',
        fr: 'MASA manque de mesures correspondantes aux tailles disponibles.',
        ar: 'تحتاج MASA إلى بيانات مقاسات إضافية لهذه القطعة لتقديم توصية موثوقة.',
      },
      explanation: {
        en: 'Available size labels do not match a published garment measurement chart yet.',
        fr: 'Les tailles disponibles ne disposent pas encore de grille de mesures correspondante.',
        ar: 'المقاسات المتاحة لا ترتبط بعد بجدول قياسات منشور لهذه القطعة.',
      },
      availabilityNote: null,
      availableInOtherShades: [],
      missingCustomerFields: [],
      sizeAnalyses: [],
      dataPrecision: 'none',
    };
  }

  const analyses: SizeCandidateAnalysis[] = orderedProductSizes.map((size) => {
    const measurement = chartMap.get(size.toUpperCase())!;
    let weightedSum = 0;
    let totalWeight = 0;

    if (measurement.bustCm) {
      const w = profile?.bustCm ? 1.5 : 1.1;
      weightedSum += scoreRangeFit(frame.bust + easeShift, measurement.bustCm, spec.elasticity) * w;
      totalWeight += w;
    }

    if (measurement.waistCm) {
      const w = profile?.waistCm ? 1.55 : 1.05;
      // Waist carries slightly less ease shift in loose outer pieces, full weight in fitted dresses
      const waistEase = spec.cut === 'oversized' ? easeShift * 0.5 : easeShift * 0.9;
      weightedSum += scoreRangeFit(frame.waist + waistEase, measurement.waistCm, spec.elasticity) * w;
      totalWeight += w;
    }

    if (measurement.hipCm) {
      const w = profile?.hipCm ? 1.3 : 0.85;
      const hipEase = easeShift * 0.75;
      weightedSum += scoreRangeFit(frame.hip + hipEase, measurement.hipCm, spec.elasticity) * w;
      totalWeight += w;
    }

    if (measurement.recommendedHeightCm && normalizedProfile.heightCm) {
      const hWeight = spec.cut === 'oversized' || spec.cut === 'relaxed' ? 1.6 : 0.7;
      weightedSum +=
        scoreRangeFit(normalizedProfile.heightCm, measurement.recommendedHeightCm, 'slight_stretch') *
        hWeight;
      totalWeight += hWeight;
    }

    const rawScore = totalWeight > 0 ? weightedSum / totalWeight : 0.5;
    const stockInfo = resolveVariantRecord(product, selectedColor, size, cart);

    return {
      size,
      score: rawScore,
      availableInColor: stockInfo.remainingStock > 0,
      stockInColor: stockInfo.remainingStock,
      measurement,
    };
  });

  const sortedByScore = [...analyses].sort((a, b) => b.score - a.score);
  const idealCandidate = sortedByScore[0];
  const idealIndex = orderedProductSizes.indexOf(idealCandidate.size);

  // Check shades where idealSize is in stock
  const availableInOtherShades = product.colors.filter(
    (c) =>
      c !== selectedColor &&
      resolveVariantRecord(product, c, idealCandidate.size, cart).remainingStock > 0
  );

  // Calculate evidence-grounded match percentage (never arbitrary, scales honestly with measurement precision)
  const computeConfidencePercent = (candidate: SizeCandidateAnalysis): number => {
    const precisionCeiling =
      frame.directCount >= 2 ? 97 : frame.directCount === 1 ? 93 : normalizedProfile.heightCm && normalizedProfile.weightKg ? 89 : 84;
    const pct = Math.round(58 + candidate.score * (precisionCeiling - 58));
    return clampNumber(pct, 60, precisionCeiling);
  };

  // Strict stock verification for selectedColor
  const availableCandidates = sortedByScore.filter((a) => a.availableInColor);
  const dataPrecision = frame.hasDirectMeasurements ? 'measured' : 'estimated';

  if (availableCandidates.length === 0) {
    return {
      status: 'shade_unavailable',
      idealSize: idealCandidate.size,
      recommendedSize: null,
      matchPercentage: computeConfidencePercent(idealCandidate),
      moreFittedSize:
        idealIndex > 0
          ? { size: orderedProductSizes[idealIndex - 1], available: false }
          : null,
      moreRelaxedSize:
        idealIndex < orderedProductSizes.length - 1
          ? { size: orderedProductSizes[idealIndex + 1], available: false }
          : null,
      fitDescription: {
        en: `Size ${idealCandidate.size} is your closest fit, though ${selectedColor} is currently out of stock across all sizes.`,
        fr: `La taille ${idealCandidate.size} vous correspond le mieux, mais la teinte ${selectedColor} est épuisée dans toutes les tailles.`,
        ar: `مقاس ${idealCandidate.size} هو الأنسب لقوامكِ، لكن اللون ${selectedColor} غير متوفر حالياً بأي مقاس.`,
      },
      explanation: {
        en: `Based on this garment’s ${localizeCut(spec.cut, 'en')} and ${localizeElasticity(spec.elasticity, 'en')}, ${idealCandidate.size} matches your proportions best.`,
        fr: `Selon la ${localizeCut(spec.cut, 'fr')} et le ${localizeElasticity(spec.elasticity, 'fr')}, la taille ${idealCandidate.size} correspond le mieux à vos proportions.`,
        ar: `وفقاً لـ${localizeCut(spec.cut, 'ar')} وكون التصميم من ${localizeElasticity(spec.elasticity, 'ar')}، فإن مقاس ${idealCandidate.size} هو الأنسب لكِ.`,
      },
      availabilityNote:
        availableInOtherShades.length > 0
          ? {
              en: `Size ${idealCandidate.size} is currently available in ${availableInOtherShades.join(', ')}.`,
              fr: `La taille ${idealCandidate.size} est actuellement disponible en ${availableInOtherShades.join(', ')}.`,
              ar: `مقاس ${idealCandidate.size} متوفر حالياً باللون: ${availableInOtherShades.join('، ')}.`,
            }
          : {
              en: `No sizes are currently in stock for ${selectedColor}.`,
              fr: `Aucune taille n’est actuellement disponible pour ${selectedColor}.`,
              ar: `لا تتوفر مقاسات حالياً للون ${selectedColor}.`,
            },
      availableInOtherShades,
      missingCustomerFields: [],
      sizeAnalyses: analyses,
      dataPrecision,
    };
  }

  const chosen = idealCandidate.availableInColor ? idealCandidate : availableCandidates[0];
  const chosenIndex = orderedProductSizes.indexOf(chosen.size);

  const moreFittedCandidate =
    chosenIndex > 0 ? analyses[chosenIndex - 1] : null;
  const moreRelaxedCandidate =
    chosenIndex < analyses.length - 1 ? analyses[chosenIndex + 1] : null;

  const isAlternativeForStock = !idealCandidate.availableInColor;
  const matchPercentage = computeConfidencePercent(chosen);

  const storeCalibrationNote: LocalizedText =
    store?.sizingSystem === 'tailored_french'
      ? {
          en: `${product.storeName} cuts slightly closer along the bodice`,
          fr: `${product.storeName} taille légèrement près du corps au buste`,
          ar: `تصاميم ${product.storeName} تأتي بقصة محددة قليلاً عند الصدر`,
        }
      : store?.sizingSystem === 'relaxed_modest'
      ? {
          en: `${product.storeName} uses generous modest draping`,
          fr: `${product.storeName} propose une coupe modeste généreuse`,
          ar: `يعتمد ${product.storeName} قصة محتشمة واسعة ومريحة`,
        }
      : {
          en: `${product.storeName} follows true-to-size European grading`,
          fr: `${product.storeName} suit un taillant européen fidèle`,
          ar: `يتبع ${product.storeName} مقاسات أوروبية قياسية دقيقة`,
        };

  const fitDescription: LocalizedText = isAlternativeForStock
    ? {
        en: `Size ${idealCandidate.size} is your closest theoretical match, and available size ${chosen.size} offers the nearest ${
          chosenIndex > idealIndex ? 'relaxed' : 'closer'
        } alternative in ${selectedColor}.`,
        fr: `La taille ${idealCandidate.size} était votre coupe idéale, et la taille disponible ${chosen.size} constitue l’alternative la plus proche en ${selectedColor}.`,
        ar: `مقاس ${idealCandidate.size} هو الأقرب نظرياً لكنه غير متوفر بهذا اللون، ومقاس ${chosen.size} هو البديل المتاح الأنسب لكِ في ${selectedColor}.`,
      }
    : {
        en: `Size ${chosen.size} is likely to provide you with a ${localizePreferredFit(
          normalizedProfile.preferredFit,
          'en'
        )} for this design.`,
        fr: `La taille ${chosen.size} devrait vous offrir un ${localizePreferredFit(
          normalizedProfile.preferredFit,
          'fr'
        )} sur cette création.`,
        ar: `مقاس ${chosen.size} هو الأنسب لكِ وفقاً للمعلومات المتاحة، ومن المتوقع أن يمنحكِ ${localizePreferredFit(
          normalizedProfile.preferredFit,
          'ar'
        )}.`,
      };

  const explanation: LocalizedText = {
    en: `${storeCalibrationNote.en}, and this piece features a ${localizeCut(spec.cut, 'en')} in ${localizeElasticity(
      spec.elasticity,
      'en'
    )}.${
      frame.hasDirectMeasurements
        ? ''
        : ' (Calculated from your profile proportions; adding bust or waist improves precision further.)'
    }`,
    fr: `${storeCalibrationNote.fr}, avec une ${localizeCut(spec.cut, 'fr')} en ${localizeElasticity(
      spec.elasticity,
      'fr'
    )}.${
      frame.hasDirectMeasurements
        ? ''
        : ' (Calculé selon vos proportions générales ; vos mensurations affinent encore la précision.)'
    }`,
    ar: `${storeCalibrationNote.ar}، وتأتي هذه القطعة بـ${localizeCut(spec.cut, 'ar')} من ${localizeElasticity(
      spec.elasticity,
      'ar'
    )}.${
      frame.hasDirectMeasurements
        ? ''
        : ' (تم الحساب بناءً على طولكِ ووزنكِ ومقاسكِ المعتاد؛ إضافة محيط الصدر أو الخصر ترفع الدقة أكثر.)'
    }`,
  };

  const availabilityNote: LocalizedText | null = isAlternativeForStock
    ? {
        en: `Size ${idealCandidate.size} is currently unavailable in ${selectedColor}${
          availableInOtherShades.length > 0
            ? ` (available in ${availableInOtherShades.join(', ')})`
            : ''
        }. MASA selected ${chosen.size} as the closest purchasable fit (${chosen.stockInColor} left in stock).`,
        fr: `La taille ${idealCandidate.size} est épuisée en ${selectedColor}${
          availableInOtherShades.length > 0
            ? ` (disponible en ${availableInOtherShades.join(', ')})`
            : ''
        }. MASA recommande ${chosen.size}, disponible en stock (${chosen.stockInColor} restante(s)).`,
        ar: `نفد مقاس ${idealCandidate.size} باللون ${selectedColor}${
          availableInOtherShades.length > 0
            ? ` (متوفر في: ${availableInOtherShades.join('، ')})`
            : ''
        }. اختارت MASA مقاس ${chosen.size} كأقرب بديل متوفر للشراء.`,
      }
    : null;

  return {
    status: isAlternativeForStock ? 'alternative_for_stock' : 'ready',
    idealSize: idealCandidate.size,
    recommendedSize: chosen.size,
    matchPercentage,
    moreFittedSize: moreFittedCandidate
      ? { size: moreFittedCandidate.size, available: moreFittedCandidate.availableInColor }
      : null,
    moreRelaxedSize: moreRelaxedCandidate
      ? { size: moreRelaxedCandidate.size, available: moreRelaxedCandidate.availableInColor }
      : null,
    fitDescription,
    explanation,
    availabilityNote,
    availableInOtherShades,
    missingCustomerFields: [],
    sizeAnalyses: analyses,
    dataPrecision,
  };
}

// ---------------------------------------------------------------------------
// Grounded MASA Fit Q&A (Zero Hallucination)
// ---------------------------------------------------------------------------

export function answerFitQuestion(params: {
  question: string;
  product: Product;
  store?: Store;
  profile: Partial<CustomerFitProfile> | null | undefined;
  recommendation: SmartFitRecommendation;
  selectedColor: string;
  language: Language;
}): string {
  const { question, product, recommendation, profile, selectedColor, language } = params;
  const q = question.trim().toLowerCase();
  const unit: BodyMeasureUnit = profile?.bodyUnit ?? 'cm';
  const spec = product.sizingSpec;

  if (!spec || spec.measurementsBySize.length === 0) {
    if (language === 'ar') {
      return `لا أستطيع تأكيد قياسات هذه القطعة أو مرونة قماشها لأن متجر ${product.storeName} لم يضف جدول المقاسات التفصيلي بعد.`;
    }
    if (language === 'fr') {
      return `Je ne peux pas vérifier les mesures exactes ni l’élasticité de ce modèle car ${product.storeName} n’a pas encore fourni de grille détaillée.`;
    }
    return `I cannot verify exact garment measurements or fabric stretch for this piece because ${product.storeName} has not published a detailed size chart yet.`;
  }

  const targetSize = recommendation.recommendedSize || recommendation.idealSize || product.sizes[0];
  const targetMeasurement =
    spec.measurementsBySize.find((m) => m.size.toUpperCase() === targetSize?.toUpperCase()) ??
    spec.measurementsBySize[0];

  // 1. Fabric elasticity question
  if (/(stretch|elastic|give|spandex|elastane|élastique|extensible|تمدد|مطاط|مرن|مرونة)/.test(q)) {
    const baseNote = spec.elasticityNotes?.[language] ?? localizeElasticity(spec.elasticity, language);
    return baseNote;
  }

  // 2. Waist fit question
  if (/(waist|خصر|taille)/.test(q) && !/(or |vs |أو |ou )/.test(q)) {
    if (!targetMeasurement.waistCm) {
      if (language === 'ar') {
        return `لا يذكر جدول ${product.storeName} قياس محيط الخصر المحدد لهذه القطعة (قصة ${localizeCut(spec.cut, 'ar')})، لكن مقاس ${targetMeasurement.size} يأتي بمحيط صدر ${
          targetMeasurement.bustCm ? formatBodyRange(targetMeasurement.bustCm, unit, language) : 'واسع'
        }.`;
      }
      if (language === 'fr') {
        return `Le tableau de ${product.storeName} ne précise pas le tour de taille exact pour cette ${localizeCut(
          spec.cut,
          'fr'
        )}, je ne peux donc pas le vérifier numériquement.`;
      }
      return `${product.storeName} does not publish a specific waist measurement for this ${localizeCut(
        spec.cut,
        'en'
      )}, so I cannot verify an exact waist figure.`;
    }

    const waistRangeText = formatBodyRange(targetMeasurement.waistCm, unit, language);
    if (profile?.waistCm) {
      const custWaist = formatLengthMeasure(profile.waistCm, unit, language);
      const diffLow = profile.waistCm - targetMeasurement.waistCm[0];
      const diffHigh = targetMeasurement.waistCm[1] - profile.waistCm;
      if (language === 'ar') {
        return diffHigh >= 1.5 && diffLow >= 0
          ? `نعم، مريح عند الخصر: مقاس ${targetMeasurement.size} مصمم لمحيط خصر ${waistRangeText}، ومقاسكِ (${custWaist}) يقع ضمن النطاق المريح مع ${localizeElasticity(spec.elasticity, 'ar')}.`
          : diffHigh >= -0.5
          ? `سيكون مقاس ${targetMeasurement.size} قريباً من خصرِك (${custWaist} مقابل نطاق ${waistRangeText}). إذا كنتِ تفضلين راحة أكبر عند الخصر ففكري في المقاس الأكبر.`
          : `مقاس ${targetMeasurement.size} قد يكون ضيقاً عند الخصر (${custWaist} مقابل ${waistRangeText}). أنصح بمراجعة المقاس الأكبر لراحة أفضل.`;
      }
      if (language === 'fr') {
        return diffHigh >= 1.5 && diffLow >= 0
          ? `Oui : la taille ${targetMeasurement.size} couvre ${waistRangeText} à la taille, et votre mesure (${custWaist}) reste confortablement dans cette plage.`
          : `La taille ${targetMeasurement.size} (${waistRangeText}) sera ajustée pour un tour de taille de ${custWaist} ; une taille au-dessus apportera plus d’aisance.`;
      }
      return diffHigh >= 1.5 && diffLow >= 0
        ? `Yes — size ${targetMeasurement.size} is graded for a ${waistRangeText} waist, so your ${custWaist} waist sits comfortably within its sweet spot (${localizeElasticity(spec.elasticity, 'en')}).`
        : diffHigh >= -0.5
        ? `At ${custWaist}, your waist sits near the upper edge of size ${targetMeasurement.size} (${waistRangeText}). If you want extra waist ease, consider sizing up.`
        : `At ${custWaist}, size ${targetMeasurement.size} (${waistRangeText}) may feel snug at the waist — sizing up gives cleaner comfort.`;
    }

    if (language === 'ar') {
      return `يناسب مقاس ${targetMeasurement.size} محيط خصر ${waistRangeText} (${localizeElasticity(spec.elasticity, 'ar')}). أضيفي محيط خصركِ لأحسب المساحة المتبقية بدقة.`;
    }
    if (language === 'fr') {
      return `La taille ${targetMeasurement.size} correspond à un tour de taille de ${waistRangeText} (${localizeElasticity(spec.elasticity, 'fr')}). Ajoutez votre tour de taille pour une vérification exacte.`;
    }
    return `Size ${targetMeasurement.size} fits a ${waistRangeText} waist (${localizeElasticity(spec.elasticity, 'en')}). Add your waist measurement in the panel above for an exact ease check.`;
  }

  // 3. Comparison between two sizes (e.g. "Should I choose M or L?" or "XS vs S")
  const sizeTokens = Array.from(
    new Set(
      product.sizes.filter((s) =>
        new RegExp(`(^|[^a-z0-9])${s.toLowerCase()}([^a-z0-9]|$)`, 'i').test(question)
      )
    )
  );
  if (sizeTokens.length >= 2 || /(between|compare|or |vs |أيهما|بين|مقارنة|اختار|ou )/.test(q)) {
    const first = sizeTokens[0] ?? recommendation.recommendedSize ?? product.sizes[0];
    const idxFirst = product.sizes.indexOf(first);
    const second =
      sizeTokens[1] ??
      (idxFirst < product.sizes.length - 1 ? product.sizes[idxFirst + 1] : product.sizes[Math.max(0, idxFirst - 1)]);

    const m1 = spec.measurementsBySize.find((m) => m.size === first);
    const m2 = spec.measurementsBySize.find((m) => m.size === second);
    if (m1 && m2 && m1.size !== m2.size) {
      const s1Stock = resolveVariantRecord(product, selectedColor, m1.size).remainingStock;
      const s2Stock = resolveVariantRecord(product, selectedColor, m2.size).remainingStock;
      const metric1 = m1.bustCm ? formatBodyRange(m1.bustCm, unit, language) : '-';
      const metric2 = m2.bustCm ? formatBodyRange(m2.bustCm, unit, language) : '-';

      if (language === 'ar') {
        return `مقارنة ${m1.size} مقابل ${m2.size}: مقاس ${m1.size} للصدر ${metric1} (${
          s1Stock > 0 ? `متوفر ${s1Stock}` : 'غير متوفر'
        })، ومقاس ${m2.size} للصدر ${metric2} (${
          s2Stock > 0 ? `متوفر ${s2Stock}` : 'غير متوفر'
        }). توصي MASA بـ ${recommendation.recommendedSize || m1.size} لـ${localizeElasticity(spec.elasticity, 'ar')}.`;
      }
      if (language === 'fr') {
        return `${m1.size} vs ${m2.size} : ${m1.size} couvre ${metric1} poitrine (${
          s1Stock > 0 ? `${s1Stock} en stock` : 'épuisé'
        }), et ${m2.size} couvre ${metric2} (${
          s2Stock > 0 ? `${s2Stock} en stock` : 'épuisé'
        }). MASA conseille ${recommendation.recommendedSize || m1.size} selon ce ${localizeElasticity(spec.elasticity, 'fr')}.`;
      }
      return `${m1.size} vs ${m2.size}: ${m1.size} fits a ${metric1} bust (${
        s1Stock > 0 ? `${s1Stock} in stock` : 'unavailable'
      }), while ${m2.size} gives ${metric2} (${
        s2Stock > 0 ? `${s2Stock} in stock` : 'unavailable'
      }). MASA recommends ${recommendation.recommendedSize || m1.size} given the ${localizeElasticity(spec.elasticity, 'en')}.`;
    }
  }

  // 4. Looser / relaxed preference question
  if (/(loose|looser|relaxed|roomy|ample|plus grand|أوسع|مريح|فضفاض)/.test(q)) {
    const relaxed = recommendation.moreRelaxedSize;
    if (!relaxed) {
      if (language === 'ar') {
        return `المقاس الموصى به (${targetMeasurement.size}) هو أكبر مقاس متاح في هذا التصميم، ويتميز أصلاً بـ${localizeCut(spec.cut, 'ar')}.`;
      }
      if (language === 'fr') {
        return `La taille ${targetMeasurement.size} est déjà la plus grande de ce modèle (${localizeCut(spec.cut, 'fr')}).`;
      }
      return `Size ${targetMeasurement.size} is already the largest size crafted for this design (${localizeCut(spec.cut, 'en')}).`;
    }
    if (language === 'ar') {
      return relaxed.available
        ? `إذا كنتِ تفضلين قصة أوسع، يمكنكِ اختيار ${relaxed.size} المتوفر حالياً بلون ${selectedColor}.`
        : `لإطلالة أوسع، المقاس التالي هو ${relaxed.size} لكنه غير متوفر حالياً بلون ${selectedColor}.`;
    }
    if (language === 'fr') {
      return relaxed.available
        ? `Pour un tombé plus ample, optez pour ${relaxed.size}, actuellement disponible en ${selectedColor}.`
        : `La taille au-dessus pour un effet plus ample (${relaxed.size}) est malheureusement épuisée en ${selectedColor}.`;
    }
    return relaxed.available
      ? `For a looser drape, step up to size ${relaxed.size}, which is currently in stock in ${selectedColor}.`
      : `The next relaxed step up is size ${relaxed.size}, though it is currently unavailable in ${selectedColor}.`;
  }

  // 5. General product-grounded fit summary
  const bustPart = targetMeasurement.bustCm
    ? formatBodyRange(targetMeasurement.bustCm, unit, language)
    : null;
  const lenPart = targetMeasurement.garmentLengthCm
    ? formatLengthMeasure(targetMeasurement.garmentLengthCm, unit, language)
    : null;

  if (language === 'ar') {
    return `مقاس ${targetMeasurement.size} مصمم بـ${localizeCut(spec.cut, 'ar')} (${localizeElasticity(
      spec.elasticity,
      'ar'
    )})${bustPart ? `، محيط الصدر ${bustPart}` : ''}${lenPart ? ` وطول القطعة ${lenPart}` : ''}.`;
  }
  if (language === 'fr') {
    return `La taille ${targetMeasurement.size} présente une ${localizeCut(spec.cut, 'fr')} (${localizeElasticity(
      spec.elasticity,
      'fr'
    )})${bustPart ? `, poitrine ${bustPart}` : ''}${lenPart ? `, longueur ${lenPart}` : ''}.`;
  }
  return `Size ${targetMeasurement.size} features a ${localizeCut(spec.cut, 'en')} with ${localizeElasticity(
    spec.elasticity,
    'en'
  )}${bustPart ? `, graded for a ${bustPart} bust` : ''}${lenPart ? ` and ${lenPart} garment length` : ''}.`;
}

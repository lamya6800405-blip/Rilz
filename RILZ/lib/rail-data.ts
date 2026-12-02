import type { LocalizedText } from './types';

export type RailSwatchId = 'rose' | 'champagne' | 'cerulean' | 'burgundy' | 'crimson';
export type RailViewSide = 'front' | 'back';
export type RailSize = 'XS' | 'S' | 'M' | 'L' | 'XL';

export interface RailSwatchOption {
  id: RailSwatchId;
  hex: string;
  colorName: string;
}

export interface RailGarmentVariant {
  front: string;
  back: string;
}

export interface RailGarment {
  id: string;
  slug: string;
  linkedProductId: string;
  name: LocalizedText;
  category: LocalizedText;
  price: number;
  sizes: RailSize[];
  defaultSwatch: RailSwatchId;
  assetPrefix: string;
  variants: Record<RailSwatchId, RailGarmentVariant>;
}

export interface RailDetailSelectionState {
  selectedColor: RailSwatchId;
  selectedSize: RailSize;
  selectedView: RailViewSide;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export const RAIL_SWATCHES: RailSwatchOption[] = [
  { id: 'rose', hex: '#E8A5C0', colorName: 'Blush Silk' },
  { id: 'champagne', hex: '#D9C6A5', colorName: 'Champagne Sand' },
  { id: 'cerulean', hex: '#3F8FC4', colorName: 'Summer Cerulean' },
  { id: 'burgundy', hex: '#5A1530', colorName: 'Winter Burgundy' },
  { id: 'crimson', hex: '#C41E3A', colorName: 'Crimson Red' },
];

export const RAIL_SIZE_SCALE_MAP: Record<RailSize, number> = {
  XS: 0.86,
  S: 0.93,
  M: 1.0,
  L: 1.08,
  XL: 1.15,
};

const ALL_RAIL_SIZES: RailSize[] = ['XS', 'S', 'M', 'L', 'XL'];

function buildVariantsForPrefix(prefix: string): Record<RailSwatchId, RailGarmentVariant> {
  const front = `/assets/rail/${prefix}-front.png`;
  const back = `/assets/rail/${prefix}-back.png`;
  return {
    rose: { front, back },
    champagne: { front, back },
    cerulean: { front, back },
    burgundy: { front, back },
    crimson: { front, back },
  };
}

export const RAIL_GARMENTS: RailGarment[] = [
  {
    id: 'rail-01',
    slug: 'gown',
    linkedProductId: 'prod-1',
    name: {
      en: 'Aurore Draped Silk Gown',
      fr: 'Robe du Soir Aurore Drapée',
      ar: 'فستان سهرة أورور الحريري',
    },
    category: { en: 'Evening Wear', fr: 'Tenue de Soirée', ar: 'فساتين سهرة' },
    price: 420,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'rose',
    assetPrefix: '01-gown',
    variants: buildVariantsForPrefix('01-gown'),
  },
  {
    id: 'rail-02',
    slug: 'abaya',
    linkedProductId: 'prod-2',
    name: {
      en: 'Safiya Pearl-Cuff Abaya',
      fr: 'Abaya Safiya à Poignets Perlés',
      ar: 'عباية صفية بتطريز اللؤلؤ',
    },
    category: { en: 'Abayas', fr: 'Abayas', ar: 'عبايات' },
    price: 265,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'champagne',
    assetPrefix: '02-abaya',
    variants: buildVariantsForPrefix('02-abaya'),
  },
  {
    id: 'rail-03',
    slug: 'blouse',
    linkedProductId: 'prod-3',
    name: {
      en: 'Rive Gauche Bow-Tie Silk Blouse',
      fr: 'Blouse Lavallière Rive Gauche',
      ar: 'بلوزة حرير عاجية بربطة عنق',
    },
    category: { en: 'Casual Wear', fr: 'Tenue Décontractée', ar: 'ملابس كاجوال' },
    price: 210,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'champagne',
    assetPrefix: '03-blouse',
    variants: buildVariantsForPrefix('03-blouse'),
  },
  {
    id: 'rail-04',
    slug: 'coat',
    linkedProductId: 'prod-5',
    name: {
      en: "Val d'Isère Cashmere Coat",
      fr: "Manteau Cachemire Val d'Isère",
      ar: 'معطف كشمير شتوي فاخر',
    },
    category: { en: 'Winter Coat', fr: 'Manteau Hiver', ar: 'معطف شتوي' },
    price: 395,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'burgundy',
    assetPrefix: '04-coat',
    variants: buildVariantsForPrefix('04-coat'),
  },
  {
    id: 'rail-05',
    slug: 'skirt',
    linkedProductId: 'prod-11',
    name: {
      en: 'Solstice Sunray Pleated Skirt',
      fr: 'Jupe Plissée Soleil Solstice',
      ar: 'تنورة حرير بكسرات ناعمة',
    },
    category: { en: 'Dresses & Skirts', fr: 'Jupes & Robes', ar: 'تنانير وفساتين' },
    price: 230,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'rose',
    assetPrefix: '05-skirt',
    variants: buildVariantsForPrefix('05-skirt'),
  },
  {
    id: 'rail-06',
    slug: 'summer-dress',
    linkedProductId: 'prod-4',
    name: {
      en: 'Riviera Cerulean Midi Dress',
      fr: 'Robe Midi Céruléenne Riviera',
      ar: 'فستان صيفي سماوي بزمزمة',
    },
    category: { en: 'Dresses', fr: 'Robes', ar: 'فساتين' },
    price: 175,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'cerulean',
    assetPrefix: '06-summer-dress',
    variants: buildVariantsForPrefix('06-summer-dress'),
  },
  {
    id: 'rail-07',
    slug: 'cape-blazer',
    linkedProductId: 'prod-3',
    name: {
      en: 'Atelier Tailored Cape Blazer',
      fr: 'Blazer Cape Tailleur Atelier',
      ar: 'بليزر كاب مفصّل بلمسة راقية',
    },
    category: { en: 'Casual Wear', fr: 'Tailleur', ar: 'بليزر كاجوال' },
    price: 210,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'champagne',
    assetPrefix: '07-cape-blazer',
    variants: buildVariantsForPrefix('07-cape-blazer'),
  },
  {
    id: 'rail-08',
    slug: 'mauve-dress',
    linkedProductId: 'prod-6',
    name: {
      en: 'Céleste Draped Evening Dress',
      fr: 'Robe du Soir Drapée Céleste',
      ar: 'فستان سهرة مخملي منسدل',
    },
    category: { en: 'Evening Wear', fr: 'Tenue de Soirée', ar: 'فساتين سهرة' },
    price: 340,
    sizes: ALL_RAIL_SIZES,
    defaultSwatch: 'burgundy',
    assetPrefix: '08-mauve-dress',
    variants: buildVariantsForPrefix('08-mauve-dress'),
  },
];

export function getOrderedSwatchesForGarment(garment: RailGarment): RailSwatchOption[] {
  const original = RAIL_SWATCHES.find((s) => s.id === garment.defaultSwatch);
  const rest = RAIL_SWATCHES.filter((s) => s.id !== garment.defaultSwatch);
  return original ? [original, ...rest] : [...RAIL_SWATCHES];
}

export function getRailSizeScale(size: RailSize | null | undefined): number {
  if (!size) return 1.0;
  return RAIL_SIZE_SCALE_MAP[size] ?? 1.0;
}

export function hexToRgb(hex: string): RgbColor {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (!Number.isFinite(num)) return { r: 217, g: 198, b: 165 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function buildRailRecolorCacheKey(
  productId: string,
  colorId: RailSwatchId,
  view: RailViewSide
): string {
  return `${productId}-${colorId}-${view}`;
}

export function recolorImageDataPixels(
  data: Uint8ClampedArray,
  targetRgb: RgbColor
): void {
  // b. Compute the garment's average luminance (avgL) over all opaque pixels (alpha >= 10)
  let sumL = 0;
  let opaqueCount = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 10) continue;
    sumL += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    opaqueCount += 1;
  }
  if (opaqueCount === 0) return;
  const avgL = sumL > 0 ? sumL / opaqueCount : 1;

  // a, c, d. Normalized shade clamped to [0.25, 1.25], alpha untouched
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 10) continue;
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const normalizedShade = Math.max(0.25, Math.min(1.25, lum / avgL));
    data[i] = Math.max(0, Math.min(255, Math.round(targetRgb.r * normalizedShade)));
    data[i + 1] = Math.max(0, Math.min(255, Math.round(targetRgb.g * normalizedShade)));
    data[i + 2] = Math.max(0, Math.min(255, Math.round(targetRgb.b * normalizedShade)));
  }
}

export function buildFeColorMatrixValues(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  return [
    `${(rn * 0.299).toFixed(4)} ${(rn * 0.587).toFixed(4)} ${(rn * 0.114).toFixed(4)} 0 0`,
    `${(gn * 0.299).toFixed(4)} ${(gn * 0.587).toFixed(4)} ${(gn * 0.114).toFixed(4)} 0 0`,
    `${(bn * 0.299).toFixed(4)} ${(bn * 0.587).toFixed(4)} ${(bn * 0.114).toFixed(4)} 0 0`,
    `0 0 0 1 0`,
  ].join(' ');
}

export function createInitialRailDetailState(
  garment: RailGarment
): RailDetailSelectionState {
  return {
    selectedColor: garment.defaultSwatch,
    selectedSize: 'M',
    selectedView: 'front',
  };
}

export function resolveRailGarmentImage(
  garment: RailGarment,
  colorId: RailSwatchId,
  view: RailViewSide
): string {
  const colorVariant = garment.variants?.[colorId];
  if (colorVariant?.[view]) {
    return colorVariant[view];
  }
  const defaultVariant = garment.variants?.[garment.defaultSwatch];
  if (defaultVariant?.[view]) {
    return defaultVariant[view];
  }
  if (defaultVariant?.front) {
    return defaultVariant.front;
  }
  return `/assets/rail/${garment.assetPrefix}-front.png`;
}

export function getRailGarmentImageSrc(
  garment: RailGarment,
  viewSide: RailViewSide,
  activeSwatch: RailSwatchId
): string {
  return resolveRailGarmentImage(garment, activeSwatch, viewSide);
}

export function formatRailCounter(index: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const clampedIdx = Math.min(Math.max(0, index), safeTotal - 1);
  const currentStr = String(clampedIdx + 1).padStart(2, '0');
  const totalStr = String(safeTotal).padStart(2, '0');
  return `${currentStr} / ${totalStr}`;
}

export function clampRailSwingAngle(velocityPxPerSec: number, maxDeg = 8): number {
  if (!Number.isFinite(velocityPxPerSec)) return 0;
  // Dragging right (positive velocity) pulls bottom hem left -> clockwise positive rotation
  const scaled = velocityPxPerSec / 220;
  return Math.max(-maxDeg, Math.min(maxDeg, scaled));
}

export function computeHoverTilt(normalizedOffsetX: number, maxDeg = 4): number {
  if (!Number.isFinite(normalizedOffsetX)) return 0;
  const clamped = Math.max(-1, Math.min(1, normalizedOffsetX));
  return clamped * maxDeg;
}

export function getNextRailIndex(
  currentIndex: number,
  direction: 'prev' | 'next',
  total: number
): number {
  if (total <= 0) return 0;
  const delta = direction === 'next' ? 1 : -1;
  return (currentIndex + delta + total) % total;
}


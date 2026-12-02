/**
 * Canonical RILZ Brand & Semantic Color Palette
 * Proportions: 50% Warm Beige (#E8D5C0 hierarchy) · 30% Soft Pink (#E8B9C8) · 10% Deep Burgundy (#70263D)
 */

export const RILZ_BRAND_HEX = {
  beigePrimary: '#E8D5C0',
  pinkSecondary: '#E8B9C8',
  burgundyAccent: '#70263D',
} as const;

export const RILZ_LIGHT_TOKENS = {
  background: '#FAF4EC',
  backgroundSecondary: '#F2E5D6',
  brandPrimary: '#E8D5C0',
  surface: '#FFFBF6',
  surfaceElevated: '#FFFDF9',
  surfaceMuted: '#EFE0CE',
  textPrimary: '#261A1E',
  textSecondary: '#574248',
  textMuted: '#735C63',
  textAccent: '#70263D',
  buttonPrimaryBg: '#70263D',
  buttonPrimaryText: '#FAF4EC',
  buttonSecondaryBg: '#E8D5C0',
  buttonSecondaryText: '#261A1E',
  selectedBg: '#E8B9C8',
  selectedText: '#261A1E',
  inputBg: '#F7EFE5',
} as const;

export const RILZ_DARK_TOKENS = {
  background: '#21171B',
  backgroundSecondary: '#2C2025',
  brandPrimary: '#3A2B31',
  surface: '#2C2025',
  surfaceElevated: '#35272D',
  surfaceMuted: '#3A2B31',
  textPrimary: '#F1E5D8',
  textSecondary: '#D4C0C5',
  textMuted: '#B29AA2',
  textAccent: '#DF9EB1',
  buttonPrimaryBg: '#9D3B59',
  buttonPrimaryText: '#FAF4EC',
  buttonSecondaryBg: '#3E2E34',
  buttonSecondaryText: '#F1E5D8',
  selectedBg: '#D99CAD',
  selectedText: '#21171B',
  inputBg: '#251A1E',
} as const;

function parseHexChannel(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexChannel(hex).map((v) => {
    const srgb = v / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

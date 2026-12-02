import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RILZ_BRAND_HEX,
  RILZ_DARK_TOKENS,
  RILZ_LIGHT_TOKENS,
  contrastRatio,
} from './theme-tokens';

test('official RILZ brand hex codes match specification', () => {
  assert.equal(RILZ_BRAND_HEX.beigePrimary, '#E8D5C0');
  assert.equal(RILZ_BRAND_HEX.pinkSecondary, '#E8B9C8');
  assert.equal(RILZ_BRAND_HEX.burgundyAccent, '#70263D');
});

test('light mode foreground/background token pairs satisfy WCAG AA (>= 4.5:1)', () => {
  const lightPairs: Array<[string, string, string]> = [
    ['primary text on canvas', RILZ_LIGHT_TOKENS.textPrimary, RILZ_LIGHT_TOKENS.background],
    ['primary text on beige', RILZ_LIGHT_TOKENS.textPrimary, RILZ_LIGHT_TOKENS.brandPrimary],
    ['secondary text on surface', RILZ_LIGHT_TOKENS.textSecondary, RILZ_LIGHT_TOKENS.surface],
    ['secondary text on beige', RILZ_LIGHT_TOKENS.textSecondary, RILZ_LIGHT_TOKENS.brandPrimary],
    ['muted text on surface', RILZ_LIGHT_TOKENS.textMuted, RILZ_LIGHT_TOKENS.surface],
    ['burgundy accent text on surface', RILZ_LIGHT_TOKENS.textAccent, RILZ_LIGHT_TOKENS.surface],
    ['burgundy accent text on beige', RILZ_LIGHT_TOKENS.textAccent, RILZ_LIGHT_TOKENS.brandPrimary],
    ['primary CTA text on burgundy', RILZ_LIGHT_TOKENS.buttonPrimaryText, RILZ_LIGHT_TOKENS.buttonPrimaryBg],
    ['selected pink pill text', RILZ_LIGHT_TOKENS.selectedText, RILZ_LIGHT_TOKENS.selectedBg],
  ];

  for (const [label, fg, bg] of lightPairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)} must be >= 4.5`);
  }
});

test('dark mode luxury boutique tokens avoid pure black/white and satisfy WCAG AA (>= 4.5:1)', () => {
  assert.notEqual(RILZ_DARK_TOKENS.background.toLowerCase(), '#000000');
  assert.notEqual(RILZ_DARK_TOKENS.textPrimary.toLowerCase(), '#ffffff');

  const darkPairs: Array<[string, string, string]> = [
    ['primary ivory text on dark canvas', RILZ_DARK_TOKENS.textPrimary, RILZ_DARK_TOKENS.background],
    ['primary ivory text on elevated card', RILZ_DARK_TOKENS.textPrimary, RILZ_DARK_TOKENS.surfaceElevated],
    ['secondary text on secondary bg', RILZ_DARK_TOKENS.textSecondary, RILZ_DARK_TOKENS.backgroundSecondary],
    ['muted text on surface', RILZ_DARK_TOKENS.textMuted, RILZ_DARK_TOKENS.surface],
    ['accent link text on dark canvas', RILZ_DARK_TOKENS.textAccent, RILZ_DARK_TOKENS.background],
    ['accent link text on elevated card', RILZ_DARK_TOKENS.textAccent, RILZ_DARK_TOKENS.surfaceElevated],
    ['primary CTA text on dark burgundy', RILZ_DARK_TOKENS.buttonPrimaryText, RILZ_DARK_TOKENS.buttonPrimaryBg],
    ['selected dark pink pill text', RILZ_DARK_TOKENS.selectedText, RILZ_DARK_TOKENS.selectedBg],
  ];

  for (const [label, fg, bg] of darkPairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)} must be >= 4.5`);
  }
});

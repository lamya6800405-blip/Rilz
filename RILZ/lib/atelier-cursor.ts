export const CURSOR_HOTSPOT_X = 2;
export const CURSOR_HOTSPOT_Y = 44;
export const CURSOR_LERP_FACTOR = 0.28;

export type AtelierCursorState = 'default' | 'hover' | 'ai';

export interface CursorTargetClassification {
  state: AtelierCursorState;
  hideForInput: boolean;
}

export interface MinimalElementLike {
  tagName: string;
  getAttribute(name: string): string | null;
  closest(selector: string): MinimalElementLike | null;
  parentElement?: MinimalElementLike | null;
}

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'submit',
  'reset',
  'checkbox',
  'radio',
  'range',
  'color',
  'file',
  'image',
  'hidden',
]);

export const INTERACTIVE_CURSOR_SELECTOR = [
  'a[href]',
  'button',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="switch"]',
  '[role="checkbox"]',
  '[role="radio"]',
  'summary',
  'label[for]',
  'input[type="button"]',
  'input[type="submit"]',
  'input[type="reset"]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'input[type="range"]',
  'input[type="file"]',
  '[data-testid="atelier-rail-track"]',
  '[data-cursor="hover"]',
  '.cursor-pointer',
  '.cursor-grab',
].join(', ');

export const TEXT_INPUT_CURSOR_SELECTOR = [
  'textarea',
  'select',
  'input',
  '[contenteditable="true"]',
  '[contenteditable=""]',
  '[contenteditable="plaintext-only"]',
].join(', ');

export function lerpCursorPosition(
  current: number,
  target: number,
  factor: number = CURSOR_LERP_FACTOR
): number {
  const delta = target - current;
  if (Math.abs(delta) < 0.05) {
    return target;
  }
  return current + delta * factor;
}

export function formatCursorTranslate3d(
  x: number,
  y: number,
  hotspotX: number = CURSOR_HOTSPOT_X,
  hotspotY: number = CURSOR_HOTSPOT_Y
): string {
  const tx = Math.round((x - hotspotX) * 100) / 100;
  const ty = Math.round((y - hotspotY) * 100) / 100;
  return `translate3d(${tx}px, ${ty}px, 0)`;
}

export function isTextInputElement(el: MinimalElementLike | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toUpperCase();
  if (tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  if (tag === 'INPUT') {
    const inputType = (el.getAttribute('type') ?? 'text').toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(inputType);
  }
  const contentEditable = el.getAttribute('contenteditable');
  if (
    contentEditable !== null &&
    contentEditable.toLowerCase() !== 'false'
  ) {
    return true;
  }
  return false;
}

function getElementDepth(el: MinimalElementLike | null): number {
  let depth = 0;
  let cursor = el;
  while (cursor) {
    depth += 1;
    cursor = cursor.parentElement ?? null;
  }
  return depth;
}

export function classifyCursorTarget(
  target: MinimalElementLike | null
): CursorTargetClassification {
  if (!target) {
    return { state: 'default', hideForInput: false };
  }

  const textControl = target.closest(TEXT_INPUT_CURSOR_SELECTOR);
  if (textControl && isTextInputElement(textControl)) {
    return { state: 'default', hideForInput: true };
  }

  const aiEl = target.closest('[data-cursor="ai"]');
  const interactiveEl = target.closest(INTERACTIVE_CURSOR_SELECTOR);

  if (aiEl && interactiveEl) {
    // If an interactive button (e.g., carousel arrow) sits *inside* an AI frame,
    // honor the closer interactive button's hover state; if the button itself
    // carries data-cursor="ai" (or sits inside an AI button), keep AI state.
    const aiDepth = getElementDepth(aiEl);
    const interactiveDepth = getElementDepth(interactiveEl);
    if (interactiveDepth > aiDepth) {
      return { state: 'hover', hideForInput: false };
    }
    return { state: 'ai', hideForInput: false };
  }

  if (aiEl) {
    return { state: 'ai', hideForInput: false };
  }

  if (interactiveEl) {
    return { state: 'hover', hideForInput: false };
  }

  return { state: 'default', hideForInput: false };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURSOR_HOTSPOT_X,
  CURSOR_HOTSPOT_Y,
  classifyCursorTarget,
  formatCursorTranslate3d,
  isTextInputElement,
  lerpCursorPosition,
  type MinimalElementLike,
} from './atelier-cursor';

class MockEl implements MinimalElementLike {
  tagName: string;
  attrs: Record<string, string>;
  classes: string[];
  parentElement: MockEl | null;

  constructor(
    tagName: string,
    opts: {
      attrs?: Record<string, string>;
      classes?: string[];
      parent?: MockEl | null;
    } = {}
  ) {
    this.tagName = tagName;
    this.attrs = opts.attrs ?? {};
    this.classes = opts.classes ?? [];
    this.parentElement = opts.parent ?? null;
  }

  getAttribute(name: string): string | null {
    return Object.prototype.hasOwnProperty.call(this.attrs, name)
      ? this.attrs[name]
      : null;
  }

  matchesSingle(part: string): boolean {
    const trimmed = part.trim();
    if (!trimmed) return false;
    if (trimmed === 'button') return this.tagName.toLowerCase() === 'button';
    if (trimmed === 'textarea') return this.tagName.toLowerCase() === 'textarea';
    if (trimmed === 'select') return this.tagName.toLowerCase() === 'select';
    if (trimmed === 'input') return this.tagName.toLowerCase() === 'input';
    if (trimmed === 'summary') return this.tagName.toLowerCase() === 'summary';
    if (trimmed === 'a[href]') {
      return this.tagName.toLowerCase() === 'a' && this.getAttribute('href') !== null;
    }
    if (trimmed === 'label[for]') {
      return this.tagName.toLowerCase() === 'label' && this.getAttribute('for') !== null;
    }
    if (trimmed.startsWith('.')) {
      return this.classes.includes(trimmed.slice(1));
    }
    const attrMatch = /^([a-z]+)?\[([^\]=]+)(?:="([^"]*)")?\]$/i.exec(trimmed);
    if (attrMatch) {
      const [, tag, attrName, expectedVal] = attrMatch;
      if (tag && this.tagName.toLowerCase() !== tag.toLowerCase()) return false;
      const actual = this.getAttribute(attrName);
      if (actual === null) return false;
      return expectedVal === undefined ? true : actual === expectedVal;
    }
    return false;
  }

  closest(selector: string): MockEl | null {
    const parts = selector.split(',');
    let node: MockEl | null = this;
    while (node) {
      if (parts.some((p) => node!.matchesSingle(p))) {
        return node;
      }
      node = node.parentElement;
    }
    return null;
  }
}

test('formatCursorTranslate3d offsets coordinates to bottom-left needle tip hotspot', () => {
  assert.equal(
    formatCursorTranslate3d(300, 200),
    `translate3d(${300 - CURSOR_HOTSPOT_X}px, ${200 - CURSOR_HOTSPOT_Y}px, 0)`
  );
  assert.equal(formatCursorTranslate3d(2, 44), 'translate3d(0px, 0px, 0)');
});

test('lerpCursorPosition eases toward target and snaps within subpixel threshold', () => {
  const step = lerpCursorPosition(0, 100, 0.25);
  assert.equal(step, 25);
  assert.equal(lerpCursorPosition(99.97, 100, 0.25), 100);
});

test('isTextInputElement detects text inputs, textareas, selects, and contenteditable only', () => {
  assert.equal(isTextInputElement(new MockEl('INPUT', { attrs: { type: 'text' } })), true);
  assert.equal(isTextInputElement(new MockEl('INPUT', { attrs: { type: 'search' } })), true);
  assert.equal(isTextInputElement(new MockEl('TEXTAREA')), true);
  assert.equal(isTextInputElement(new MockEl('SELECT')), true);
  assert.equal(
    isTextInputElement(new MockEl('DIV', { attrs: { contenteditable: 'true' } })),
    true
  );
  assert.equal(isTextInputElement(new MockEl('INPUT', { attrs: { type: 'checkbox' } })), false);
  assert.equal(isTextInputElement(new MockEl('INPUT', { attrs: { type: 'range' } })), false);
});

test('classifyCursorTarget resolves default, hover, ai, nested controls, and inputs', () => {
  const plain = new MockEl('P');
  assert.deepEqual(classifyCursorTarget(plain), { state: 'default', hideForInput: false });

  const btn = new MockEl('BUTTON');
  const btnSpan = new MockEl('SPAN', { parent: btn });
  assert.deepEqual(classifyCursorTarget(btnSpan), { state: 'hover', hideForInput: false });

  const railTrack = new MockEl('DIV', {
    attrs: { 'data-testid': 'atelier-rail-track' },
    classes: ['cursor-grab'],
  });
  assert.deepEqual(classifyCursorTarget(railTrack), { state: 'hover', hideForInput: false });

  const heroFrame = new MockEl('DIV', { attrs: { 'data-cursor': 'ai' } });
  const heroImg = new MockEl('IMG', { parent: heroFrame });
  assert.deepEqual(classifyCursorTarget(heroImg), { state: 'ai', hideForInput: false });

  // Arrow button nested inside hero AI container uses hover state instead of AI sparkles
  const nestedArrowBtn = new MockEl('BUTTON', { parent: heroFrame });
  const arrowSvg = new MockEl('SVG', { parent: nestedArrowBtn });
  assert.deepEqual(classifyCursorTarget(arrowSvg), { state: 'hover', hideForInput: false });

  // Assistant CTA button carrying data-cursor="ai" directly stays in AI state
  const aiBtn = new MockEl('BUTTON', { attrs: { 'data-cursor': 'ai' } });
  const aiBtnText = new MockEl('SPAN', { parent: aiBtn });
  assert.deepEqual(classifyCursorTarget(aiBtnText), { state: 'ai', hideForInput: false });

  // Search/text inputs hide the custom needle to restore native text I-beam
  const searchInput = new MockEl('INPUT', { attrs: { type: 'search' } });
  assert.deepEqual(classifyCursorTarget(searchInput), { state: 'default', hideForInput: true });

  // Checkboxes/sliders do not hide custom cursor and show hover state
  const checkbox = new MockEl('INPUT', { attrs: { type: 'checkbox' } });
  assert.deepEqual(classifyCursorTarget(checkbox), { state: 'hover', hideForInput: false });
});

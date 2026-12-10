import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getScrollToTopLabel,
  performSmoothScrollToTop,
  resolveScrollTopVisibility,
  SCROLL_TOP_HIDE_THRESHOLD_PX,
  SCROLL_TOP_SHOW_THRESHOLD_PX,
  STORE_SCROLL_TOP_SHOW_THRESHOLD_PX,
} from './scroll-to-top';

test('stays hidden at top of page and below show threshold', () => {
  assert.equal(
    resolveScrollTopVisibility({ scrollY: 0, currentlyVisible: false }),
    false
  );
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: SCROLL_TOP_SHOW_THRESHOLD_PX - 1,
      currentlyVisible: false,
    }),
    false
  );
});

test('reveals once scrolled past show threshold and stays visible with hysteresis', () => {
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: SCROLL_TOP_SHOW_THRESHOLD_PX,
      currentlyVisible: false,
    }),
    true
  );

  // Oscillating back just below 320px remains visible to avoid flicker
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: SCROLL_TOP_SHOW_THRESHOLD_PX - 40,
      currentlyVisible: true,
    }),
    true
  );
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: SCROLL_TOP_HIDE_THRESHOLD_PX + 1,
      currentlyVisible: true,
    }),
    true
  );
});

test('hides smoothly once returned near top or when modal is open', () => {
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: SCROLL_TOP_HIDE_THRESHOLD_PX,
      currentlyVisible: true,
    }),
    false
  );
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: 0,
      currentlyVisible: true,
    }),
    false
  );
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: 950,
      currentlyVisible: true,
      hasExternalModalOpen: true,
    }),
    false
  );
});

test('performSmoothScrollToTop scrolls smoothly to top=0 and respects reducedMotion', () => {
  const calls: ScrollToOptions[] = [];
  const mockScrollTo = (opts: ScrollToOptions) => {
    calls.push(opts);
  };

  performSmoothScrollToTop({ reducedMotion: false, scrollToFn: mockScrollTo });
  performSmoothScrollToTop({ reducedMotion: true, scrollToFn: mockScrollTo });

  assert.deepEqual(calls, [
    { top: 0, left: 0, behavior: 'smooth' },
    { top: 0, left: 0, behavior: 'instant' },
  ]);
});

test('getScrollToTopLabel returns localized accessible labels for en, ar, fr', () => {
  assert.equal(getScrollToTopLabel('en'), 'Scroll to top');
  assert.equal(getScrollToTopLabel('ar'), 'العودة إلى الأعلى');
  assert.equal(getScrollToTopLabel('fr'), 'Retour en haut');
});

test('store page scroll-to-top reveals only after 350px and scrolls store container smoothly to top', () => {
  assert.equal(STORE_SCROLL_TOP_SHOW_THRESHOLD_PX, 350);
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: 349,
      currentlyVisible: false,
      showThreshold: STORE_SCROLL_TOP_SHOW_THRESHOLD_PX,
    }),
    false
  );
  assert.equal(
    resolveScrollTopVisibility({
      scrollY: 351,
      currentlyVisible: false,
      showThreshold: STORE_SCROLL_TOP_SHOW_THRESHOLD_PX,
    }),
    true
  );

  const containerCalls: ScrollToOptions[] = [];
  const mockContainer = {
    scrollTop: 520,
    scrollTo: (opts: ScrollToOptions) => {
      containerCalls.push(opts);
    },
  };
  performSmoothScrollToTop({ reducedMotion: false, scrollContainer: mockContainer });
  assert.deepEqual(containerCalls, [{ top: 0, left: 0, behavior: 'smooth' }]);

  const fallbackContainer = { scrollTop: 480 };
  performSmoothScrollToTop({ reducedMotion: true, scrollContainer: fallbackContainer });
  assert.equal(fallbackContainer.scrollTop, 0);
});


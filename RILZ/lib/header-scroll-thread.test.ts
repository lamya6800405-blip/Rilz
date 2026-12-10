import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRoundedPerimeterPath,
  computeDocumentScrollProgress,
  computeThreadDashState,
} from './header-scroll-thread';

test('computeDocumentScrollProgress clamps bounds and handles non-scrollable documents', () => {
  assert.equal(
    computeDocumentScrollProgress({ scrollTop: 0, scrollHeight: 900, clientHeight: 900 }),
    0
  );
  assert.equal(
    computeDocumentScrollProgress({ scrollTop: 100, scrollHeight: 700, clientHeight: 900 }),
    0
  );
  assert.equal(
    computeDocumentScrollProgress({ scrollTop: -24, scrollHeight: 2400, clientHeight: 900 }),
    0
  );
  assert.equal(
    computeDocumentScrollProgress({ scrollTop: 750, scrollHeight: 2400, clientHeight: 900 }),
    0.5
  );
  assert.equal(
    computeDocumentScrollProgress({ scrollTop: 1800, scrollHeight: 2400, clientHeight: 900 }),
    1
  );
});

test('buildRoundedPerimeterPath computes exact pill perimeter length when CSS radius is 9999px', () => {
  const pill = buildRoundedPerimeterPath({
    width: 1200,
    height: 54,
    borderRadius: 9999,
    inset: 0.5,
    direction: 'ltr',
  });

  assert.equal(pill.valid, true);
  assert.equal(pill.rectWidth, 1199);
  assert.equal(pill.rectHeight, 53);
  assert.equal(pill.radius, 26.5);

  const expectedLength = 2 * (1199 - 53) + 2 * Math.PI * 26.5;
  assert.ok(Math.abs(pill.totalLength - expectedLength) < 1e-6);
  assert.ok(pill.pathD.startsWith('M 600 0.5'));
  assert.ok(pill.pathD.endsWith('L 600 0.5'));
  assert.ok(pill.pathD.includes('A 26.5 26.5 0 0 1'));
});

test('buildRoundedPerimeterPath adapts to mobile rounded-[28px] multi-row header and RTL direction', () => {
  const mobileRtl = buildRoundedPerimeterPath({
    width: 366,
    height: 108,
    borderRadius: 28,
    inset: 0.5,
    direction: 'rtl',
  });

  assert.equal(mobileRtl.valid, true);
  assert.equal(mobileRtl.radius, 27.5);
  assert.ok(mobileRtl.pathD.includes('A 27.5 27.5 0 0 0'));

  const expectedLength =
    2 * (365 - 55) + 2 * (107 - 55) + 2 * Math.PI * 27.5;
  assert.ok(Math.abs(mobileRtl.totalLength - expectedLength) < 1e-6);
});

test('buildRoundedPerimeterPath safely rejects invalid container sizes', () => {
  const invalid = buildRoundedPerimeterPath({
    width: 0,
    height: 0,
    borderRadius: 28,
  });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.totalLength, 0);
  assert.equal(invalid.pathD, '');
});

test('computeThreadDashState maps progress cleanly to stroke-dasharray and stroke-dashoffset', () => {
  const atTop = computeThreadDashState(0, 1000);
  assert.equal(atTop.visible, false);
  assert.equal(atTop.dashArray, '1000.00 1000.00');
  assert.equal(atTop.dashOffset, 1000);

  const mid = computeThreadDashState(0.4, 1000);
  assert.equal(mid.visible, true);
  assert.equal(mid.dashOffset, 600);

  const bottom = computeThreadDashState(1, 1000);
  assert.equal(bottom.visible, true);
  assert.equal(bottom.dashOffset, 0);
});

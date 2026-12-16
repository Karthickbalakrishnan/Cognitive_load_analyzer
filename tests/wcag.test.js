import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contrastRatio,
  evaluateContrast,
  normalizeHex,
  parseHex,
  suggestForeground,
  summariseContrast,
  thresholdsFor,
} from '../src/utils/wcag.js';

test('parseHex accepts 3 and 6 digit values and rejects junk', () => {
  assert.deepEqual(parseHex('#fff'), { r: 255, g: 255, b: 255 });
  assert.deepEqual(parseHex('0052CC'), { r: 0, g: 82, b: 204 });
  assert.equal(parseHex('#12'), null);
  assert.equal(parseHex('blue'), null);
  assert.equal(parseHex(null), null);
  assert.equal(normalizeHex('#abc'), '#AABBCC');
});

test('contrast ratio matches known WCAG values', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF').toFixed(2), '21.00');
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF').toFixed(2), '1.00');
  // #767676 on white is the classic AA boundary (4.54:1)
  assert.equal(contrastRatio('#767676', '#FFFFFF').toFixed(2), '4.54');
  // symmetric
  assert.equal(contrastRatio('#0052CC', '#FFFFFF'), contrastRatio('#FFFFFF', '#0052CC'));
  assert.equal(contrastRatio('nope', '#FFFFFF'), null);
});

test('thresholds depend on content type', () => {
  assert.deepEqual(thresholdsFor('normal'), { aa: 4.5, aaa: 7 });
  assert.deepEqual(thresholdsFor('large'), { aa: 3, aaa: 4.5 });
  assert.deepEqual(thresholdsFor('ui_component'), { aa: 3, aaa: 3 });
});

test('evaluateContrast grades AAA / AA / Fail', () => {
  assert.equal(evaluateContrast(7.1, 'normal').level, 'AAA');
  assert.equal(evaluateContrast(4.6, 'normal').level, 'AA');
  assert.equal(evaluateContrast(4.4, 'normal').level, 'Fail');
  assert.equal(evaluateContrast(3.1, 'large').level, 'AA');
  assert.equal(evaluateContrast(2.9, 'ui_component').pass, false);
  assert.equal(evaluateContrast(null).level, 'Unknown');
});

test('suggestForeground returns a passing colour with minimal change', () => {
  const fix = suggestForeground('#A5B2C6', '#FFFFFF', 4.5);
  assert.ok(contrastRatio(fix, '#FFFFFF') >= 4.5);
  // already-passing colours are returned unchanged
  assert.equal(suggestForeground('#172B4D', '#FFFFFF', 4.5), '#172B4D');
  // on a dark background it should lighten rather than darken
  const light = suggestForeground('#5C7399', '#0B2A5B', 4.5);
  assert.ok(contrastRatio(light, '#0B2A5B') >= 4.5);
  assert.ok(parseHex(light).r > parseHex('#5C7399').r);
  assert.equal(suggestForeground('nope', '#fff'), null);
});

test('summariseContrast counts failures and scores 0–100', () => {
  const rows = [
    { ratio: 8, textSize: 'normal', pass: true },
    { ratio: 2, textSize: 'normal', pass: false },
  ];
  const s = summariseContrast(rows);
  assert.equal(s.tested, 2);
  assert.equal(s.failing, 1);
  assert.ok(s.score > 0 && s.score < 100);
  assert.equal(summariseContrast([]), null);
});

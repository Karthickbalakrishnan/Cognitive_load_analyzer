import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrastRatio } from '../src/utils/wcag.js';

/** CogniScan audits accessibility, so its own palette must pass the same checks it applies to others. */
const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');

function readTokens(selector) {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `${selector} block exists`);
  const block = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...block.matchAll(/--c-([a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
}

const themes = { light: readTokens(':root'), dark: readTokens('[data-theme="dark"]') };

/** [foreground token, background token, minimum ratio] */
const TEXT_PAIRS = [
  ['ink', 'canvas', 4.5],
  ['ink', 'surface', 4.5],
  ['ink', 'sunken', 4.5],
  ['muted', 'canvas', 4.5],
  ['muted', 'surface', 4.5],
  ['muted', 'sunken', 4.5],
  ['brand', 'surface', 4.5],
  ['brand', 'canvas', 4.5],
  ['on-brand', 'brand', 4.5],
  ['on-brand', 'brand-hover', 4.5],
  ['brand-ink', 'brand-soft', 4.5],
  ['ok-ink', 'ok-bg', 4.5],
  ['ok-ink', 'surface', 4.5],
  ['warn-ink', 'warn-bg', 4.5],
  ['warn-ink', 'surface', 4.5],
  ['crit-ink', 'crit-bg', 4.5],
  ['crit-ink', 'surface', 4.5],
];

/** Non-text elements (borders of inputs, status graphics): 3:1 */
const GRAPHIC_PAIRS = [
  ['line-strong', 'surface', 3],
  ['line-strong', 'canvas', 3],
  ['brand', 'surface', 3],
  ['ok', 'surface', 3],
  ['warn', 'surface', 3],
  ['crit', 'surface', 3],
];

for (const [theme, tokens] of Object.entries(themes)) {
  test(`${theme} theme: every token referenced by a pair is defined`, () => {
    for (const [fg, bg] of [...TEXT_PAIRS, ...GRAPHIC_PAIRS]) {
      assert.ok(tokens[fg], `${fg} defined`);
      assert.ok(tokens[bg], `${bg} defined`);
    }
  });

  test(`${theme} theme: text pairs meet WCAG AA (4.5:1)`, () => {
    const failures = TEXT_PAIRS.map(([fg, bg, min]) => ({ fg, bg, min, ratio: contrastRatio(tokens[fg], tokens[bg]) }))
      .filter((p) => p.ratio < p.min)
      .map((p) => `${p.fg} on ${p.bg} = ${p.ratio.toFixed(2)} (needs ${p.min})`);
    assert.deepEqual(failures, []);
  });

  test(`${theme} theme: graphic pairs meet WCAG non-text contrast (3:1)`, () => {
    const failures = GRAPHIC_PAIRS.map(([fg, bg, min]) => ({ fg, bg, min, ratio: contrastRatio(tokens[fg], tokens[bg]) }))
      .filter((p) => p.ratio < p.min)
      .map((p) => `${p.fg} on ${p.bg} = ${p.ratio.toFixed(2)} (needs ${p.min})`);
    assert.deepEqual(failures, []);
  });
}

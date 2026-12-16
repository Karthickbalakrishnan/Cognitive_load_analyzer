/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

/** WCAG 2.1 contrast maths. Pure functions, no DOM. */

export const TEXT_SIZES = ['normal', 'large', 'ui_component'];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Parse "#fff", "fff", "#FFFFFF" into {r,g,b}; returns null when invalid. */
export function parseHex(input) {
  if (typeof input !== 'string') return null;
  const match = HEX.exec(input.trim());
  if (!match) return null;
  let h = match[1];
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

const channelHex = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0');

export function toHex({ r, g, b }) {
  return `#${channelHex(r)}${channelHex(g)}${channelHex(b)}`.toUpperCase();
}

export function normalizeHex(input) {
  const rgb = parseHex(input);
  return rgb ? toHex(rgb) : null;
}

/** WCAG 2.1 relative luminance. */
export function relativeLuminance({ r, g, b }) {
  const lin = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/** Contrast ratio between two colours (hex strings or {r,g,b}); null if either is invalid. */
export function contrastRatio(a, b) {
  const c1 = typeof a === 'string' ? parseHex(a) : a;
  const c2 = typeof b === 'string' ? parseHex(b) : b;
  if (!c1 || !c2) return null;
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Minimum AA / AAA ratios for a given kind of content. */
export function thresholdsFor(textSize) {
  if (textSize === 'large') return { aa: 3, aaa: 4.5 }; // 1.4.3 / 1.4.6, ≥18pt or ≥14pt bold
  if (textSize === 'ui_component') return { aa: 3, aaa: 3 }; // 1.4.11 non-text contrast
  return { aa: 4.5, aaa: 7 }; // normal text
}

export function evaluateContrast(ratio, textSize = 'normal') {
  const { aa, aaa } = thresholdsFor(textSize);
  if (ratio === null || Number.isNaN(ratio)) return { required: aa, aaaRequired: aaa, level: 'Unknown', pass: false };
  const level = ratio >= aaa ? 'AAA' : ratio >= aa ? 'AA' : 'Fail';
  return { required: aa, aaaRequired: aaa, level, pass: level !== 'Fail' };
}

const mix = (from, to, t) => ({
  r: from.r + (to.r - from.r) * t,
  g: from.g + (to.g - from.g) * t,
  b: from.b + (to.b - from.b) * t,
});

/**
 * Smallest change to the foreground (towards black or white, keeping hue) that reaches `target`.
 * Returns a hex string, or the original foreground when it already passes.
 */
export function suggestForeground(foreground, background, target = 4.5) {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) return null;
  if ((contrastRatio(fg, bg) ?? 0) >= target) return toHex(fg);

  const attempt = (end) => {
    for (let step = 1; step <= 100; step += 1) {
      // Round to whole 8-bit channels first: the suggestion is shown as hex, so that is what must pass.
      const m = mix(fg, end, step / 100);
      const candidate = { r: Math.round(m.r), g: Math.round(m.g), b: Math.round(m.b) };
      if ((contrastRatio(candidate, bg) ?? 0) >= target) return { step, rgb: candidate };
    }
    return null;
  };

  const darker = attempt({ r: 0, g: 0, b: 0 });
  const lighter = attempt({ r: 255, g: 255, b: 255 });
  const best = [darker, lighter].filter(Boolean).sort((x, y) => x.step - y.step)[0];
  if (best) return toHex(best.rgb);
  // Neither direction can reach the target (rare, e.g. mid-grey background): pick the stronger extreme.
  const black = contrastRatio({ r: 0, g: 0, b: 0 }, bg) ?? 0;
  const white = contrastRatio({ r: 255, g: 255, b: 255 }, bg) ?? 0;
  return black >= white ? '#000000' : '#FFFFFF';
}

/** 0–100 score for one contrast measurement against its AA threshold. */
export function contrastItemScore(ratio, textSize = 'normal') {
  const { aa, aaa } = thresholdsFor(textSize);
  if (ratio === null) return null;
  if (ratio >= aaa) return 100;
  if (ratio >= aa) return 90;
  return Math.round(80 * Math.min(1, Math.max(0, (ratio - 1) / (aa - 1))));
}

/** Summarise a list of evaluated contrast rows. Returns null when there is nothing to score. */
export function summariseContrast(rows) {
  const scored = rows.filter((r) => typeof r.ratio === 'number');
  if (!scored.length) return null;
  const failing = scored.filter((r) => !r.pass).length;
  const score = Math.round(scored.reduce((sum, r) => sum + contrastItemScore(r.ratio, r.textSize), 0) / scored.length);
  return { tested: scored.length, failing, passing: scored.length - failing, score };
}

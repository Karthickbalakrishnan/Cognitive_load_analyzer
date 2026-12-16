/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { contrastRatio, toHex } from './wcag.js';

const MIN_REGION_PIXELS = 16;
const MIN_FOREGROUND_SHARE = 0.01; // below this the region holds no real foreground
const MIN_COLOUR_DISTANCE = 48; // RGB euclidean distance for "different from background"

const distance = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);

/**
 * Measure the real foreground and background colours inside a bounding box of a screenshot.
 * The AI model supplies *where* an element is; this function reads the actual pixels so the
 * contrast ratio is calculated from the image, not from a model's guess at hex values.
 *
 * @param {{data: Uint8ClampedArray, width: number, height: number}} image  RGBA pixel data
 * @param {{x:number,y:number,w:number,h:number}} bbox  percentages (0–100) of the image
 * @returns {{foreground:string, background:string, coverage:number} | null}
 */
export function sampleRegionColors(image, bbox) {
  if (!image?.data || !bbox) return null;
  const { data, width, height } = image;
  const x0 = Math.max(0, Math.floor((bbox.x / 100) * width));
  const y0 = Math.max(0, Math.floor((bbox.y / 100) * height));
  const x1 = Math.min(width, Math.ceil(((bbox.x + bbox.w) / 100) * width));
  const y1 = Math.min(height, Math.ceil(((bbox.y + bbox.h) / 100) * height));
  if ((x1 - x0) * (y1 - y0) < MIN_REGION_PIXELS) return null;

  const buckets = new Map();
  let total = 0;
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.n += 1;
        bucket.r += r;
        bucket.g += g;
        bucket.b += b;
      } else {
        buckets.set(key, { n: 1, r, g, b });
      }
      total += 1;
    }
  }
  if (!total) return null;

  const colours = [...buckets.values()].map((b) => ({ n: b.n, r: b.r / b.n, g: b.g / b.n, b: b.b / b.n }));
  const background = colours.reduce((best, c) => (c.n > best.n ? c : best));
  const others = colours.filter((c) => distance(c, background) >= MIN_COLOUR_DISTANCE);
  const otherTotal = others.reduce((sum, c) => sum + c.n, 0);
  if (!otherTotal || otherTotal / total < MIN_FOREGROUND_SHARE) return null;

  // Consider the colours that make up most of the non-background pixels, then take the one that
  // contrasts most with the background: that is the solid core of the text, not anti-aliasing.
  others.sort((a, b) => b.n - a.n);
  const candidates = [];
  let covered = 0;
  for (const c of others) {
    candidates.push(c);
    covered += c.n;
    if (covered / otherTotal >= 0.7) break;
  }
  const foreground = candidates.reduce((best, c) =>
    (contrastRatio(c, background) ?? 0) > (contrastRatio(best, background) ?? 0) ? c : best,
  );

  return {
    foreground: toHex(foreground),
    background: toHex(background),
    coverage: otherTotal / total,
  };
}

export { distance as colourDistance };

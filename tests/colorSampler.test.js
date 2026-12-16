import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleRegionColors } from '../src/utils/colorSampler.js';

/** Make a width×height RGBA image filled with a background, then paint rectangles. */
function makeImage(width, height, bg, rects = []) {
  const data = new Uint8ClampedArray(width * height * 4);
  const paint = (x0, y0, x1, y1, [r, g, b]) => {
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const i = (y * width + x) * 4;
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
        data[i + 3] = 255;
      }
    }
  };
  paint(0, 0, width, height, bg);
  rects.forEach((r) => paint(...r));
  return { data, width, height };
}

test('finds dark text on a light background', () => {
  const img = makeImage(200, 100, [255, 255, 255], [[20, 40, 120, 52, [51, 51, 51]]]);
  const out = sampleRegionColors(img, { x: 5, y: 30, w: 70, h: 40 });
  assert.equal(out.background, '#FFFFFF');
  assert.equal(out.foreground, '#333333');
  assert.ok(out.coverage > 0.05);
});

test('finds white text on a coloured button', () => {
  const img = makeImage(200, 100, [0, 82, 204], [[60, 45, 140, 55, [255, 255, 255]]]);
  const out = sampleRegionColors(img, { x: 20, y: 30, w: 60, h: 40 });
  assert.equal(out.background, '#0052CC');
  assert.equal(out.foreground, '#FFFFFF');
});

test('ignores anti-aliasing mid-tones and returns the solid core colour', () => {
  const img = makeImage(200, 100, [255, 255, 255], [
    [40, 40, 140, 60, [60, 60, 60]], // solid text body
    [40, 38, 140, 40, [170, 170, 170]], // soft edge pixels
    [40, 60, 140, 62, [170, 170, 170]],
  ]);
  const out = sampleRegionColors(img, { x: 10, y: 30, w: 70, h: 40 });
  assert.equal(out.foreground, '#3C3C3C');
});

test('returns null for an empty region, a flat region, or a tiny box', () => {
  const flat = makeImage(100, 100, [240, 240, 240]);
  assert.equal(sampleRegionColors(flat, { x: 10, y: 10, w: 50, h: 50 }), null);
  assert.equal(sampleRegionColors(flat, { x: 10, y: 10, w: 1, h: 1 }), null);
  assert.equal(sampleRegionColors(null, { x: 0, y: 0, w: 10, h: 10 }), null);
  assert.equal(sampleRegionColors(flat, null), null);
});

test('clamps boxes that run past the image edge', () => {
  const img = makeImage(100, 100, [255, 255, 255], [[80, 80, 100, 100, [0, 0, 0]]]);
  const out = sampleRegionColors(img, { x: 70, y: 70, w: 60, h: 60 });
  assert.equal(out.foreground, '#000000');
});

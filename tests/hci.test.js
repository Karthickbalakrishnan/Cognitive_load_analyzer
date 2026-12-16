import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFitts, computeHick, computeMiller, hickBits, hickScore, hickSeconds } from '../src/utils/hciCalculators.js';
import { DEVICES } from '../src/constants/options.js';

const desktop = DEVICES[0];
const mobile = DEVICES[2];

test("Hick's score falls as choices grow and experts tolerate more", () => {
  assert.equal(hickScore(5), 100);
  assert.ok(hickScore(24) < hickScore(12));
  assert.ok(hickScore(12) < hickScore(7));
  assert.ok(hickScore(24, { expert: true }) > hickScore(24));
  assert.equal(hickScore(5000), 0);
});

test("Hick's time follows T = b·log2(n+1)", () => {
  assert.equal(hickBits(7), 3);
  assert.equal(hickSeconds(7).toFixed(3), (0.155 * 3).toFixed(3));
});

test("computeHick reports the worst decision group", () => {
  const out = computeHick([
    { label: 'Nav', choices: 5 },
    { label: 'Filters', choices: 24 },
  ]);
  assert.equal(out.worst.label, 'Filters');
  assert.ok(out.score < 100);
  assert.equal(computeHick([]), null);
  assert.equal(computeHick([{ label: 'x', choices: 0 }]), null);
});

test("Miller's score penalises more than 7 chunks, with expert tolerance of 9", () => {
  assert.equal(computeMiller(7).score, 100);
  assert.equal(computeMiller(9).score, 76);
  assert.equal(computeMiller(9, { expert: true }).score, 100);
  assert.equal(computeMiller(20).score, 0);
  assert.equal(computeMiller(0), null);
  assert.equal(computeMiller(null), null);
});

test("Fitts converts boxes to CSS px and flags undersized targets", () => {
  // 1200×750 screenshot (aspect 1.6) on a 1440 px viewport → 1.2× scale
  const out = computeFitts(
    [
      { label: 'Export', primary: true, bbox: { x: 84.17, y: 11.2, w: 6.67, h: 3.2 } },
      { label: 'Checkbox', bbox: { x: 2, y: 14.7, w: 1, h: 1.6 } },
    ],
    { device: desktop, aspect: 1.6 },
  );
  const [exportBtn, checkbox] = out.targets;
  assert.equal(exportBtn.widthPx, 96);
  assert.equal(exportBtn.heightPx, 29);
  assert.equal(exportBtn.belowWcagMin, false);
  assert.equal(exportBtn.belowRecommended, true);
  assert.equal(checkbox.belowWcagMin, true);
  assert.equal(out.belowWcagMin, 1);
  assert.ok(out.score < 100);
});

test("Fitts rewards large, near targets and weights the primary action", () => {
  const big = { label: 'Buy', primary: true, bbox: { x: 30, y: 40, w: 40, h: 12 } };
  const tiny = { label: 'x', bbox: { x: 2, y: 2, w: 1, h: 1 } };
  const good = computeFitts([big], { device: mobile, aspect: 0.5 });
  assert.ok(good.score >= 90);
  const mixed = computeFitts([big, tiny], { device: mobile, aspect: 0.5 });
  const flat = computeFitts([{ ...big, primary: false }, tiny], { device: mobile, aspect: 0.5 });
  assert.ok(mixed.score > flat.score);
  assert.equal(computeFitts([], { device: mobile, aspect: 1 }), null);
  assert.equal(computeFitts([{ label: 'z', bbox: null }], { device: mobile, aspect: 1 }), null);
});

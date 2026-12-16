/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

/**
 * Deterministic HCI calculators. Claude Vision reports *what is on screen* (counts, boxes);
 * these functions turn those observations into scores, so the arithmetic is reproducible.
 * Constants are illustrative, textbook-style values, not lab measurements for any product.
 */

export const HICK_B = 0.155; // seconds per bit of choice information
export const FITTS_A = 0.1; // seconds, intercept
export const FITTS_B = 0.15; // seconds per bit of difficulty
export const MILLER_BASE = 7;
export const WCAG_MIN_TARGET = 24; // CSS px, WCAG 2.2 SC 2.5.8 (AA)

const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));

/* ---------- Miller's Law ---------- */

/** Score the number of top-level chunks competing for attention. Experts tolerate two more. */
export function computeMiller(groups, { expert = false } = {}) {
  if (!Number.isFinite(groups) || groups <= 0) return null;
  const tolerance = MILLER_BASE + (expert ? 2 : 0);
  const over = Math.max(0, groups - tolerance);
  return { groups, tolerance, score: Math.round(clamp(100 - over * 12)) };
}

/* ---------- Hick's Law ---------- */

export const hickBits = (n) => Math.log2(Math.max(0, n) + 1);
export const hickSeconds = (n) => HICK_B * hickBits(n);

/** Score a single decision point by its number of simultaneous choices. */
export function hickScore(n, { expert = false } = {}) {
  const bits = hickBits(n) - (expert ? 0.5 : 0);
  return Math.round(clamp(100 - (bits - 2.6) * 30));
}

/** @param {{label:string, choices:number}[]} groups */
export function computeHick(groups, { expert = false } = {}) {
  const valid = (groups ?? []).filter((g) => Number.isFinite(g.choices) && g.choices > 0);
  if (!valid.length) return null;
  const scored = valid.map((g) => ({
    label: g.label,
    choices: g.choices,
    seconds: Number(hickSeconds(g.choices).toFixed(2)),
    score: hickScore(g.choices, { expert }),
  }));
  const worst = scored.reduce((a, b) => (b.score < a.score ? b : a));
  const mean = scored.reduce((s, g) => s + g.score, 0) / scored.length;
  return {
    groups: scored,
    worst,
    score: Math.round(0.6 * worst.score + 0.4 * mean),
  };
}

/* ---------- Fitts's Law ---------- */

/**
 * @param {{label:string, kind?:string, primary?:boolean, bbox:{x:number,y:number,w:number,h:number}}[]} targets
 * @param {{device:{width:number,minTarget:number}, aspect:number}} ctx  aspect = image width / height
 */
export function computeFitts(targets, { device, aspect }) {
  const usable = (targets ?? []).filter((t) => t.bbox && t.bbox.w > 0 && t.bbox.h > 0);
  if (!usable.length || !aspect) return null;

  const viewW = device.width;
  const viewH = device.width / aspect;

  const perTarget = usable.map((t) => {
    const wPx = (t.bbox.w / 100) * viewW;
    const hPx = (t.bbox.h / 100) * viewH;
    const size = Math.min(wPx, hPx);
    // Distance from the middle of the viewport, a neutral "pointer is somewhere in the content" origin.
    const dx = ((t.bbox.x + t.bbox.w / 2 - 50) / 100) * viewW;
    const dy = ((t.bbox.y + t.bbox.h / 2 - 50) / 100) * viewH;
    const distance = Math.hypot(dx, dy);
    const id = Math.log2(distance / Math.max(size, 1) + 1);
    const sizeScore = clamp(size / device.minTarget, 0, 1);
    const idScore = clamp(1 - (id - 1.5) / 4.5, 0, 1);
    return {
      label: t.label,
      kind: t.kind,
      primary: Boolean(t.primary),
      widthPx: Math.round(wPx),
      heightPx: Math.round(hPx),
      sizePx: Math.round(size),
      difficulty: Number(id.toFixed(2)),
      seconds: Number((FITTS_A + FITTS_B * id).toFixed(2)),
      belowWcagMin: size < WCAG_MIN_TARGET,
      belowRecommended: size < device.minTarget,
      score: Math.round(100 * (0.7 * sizeScore + 0.3 * idScore)),
    };
  });

  const weightOf = (t) => (t.primary ? 2 : 1);
  const weightSum = perTarget.reduce((s, t) => s + weightOf(t), 0);
  const score = Math.round(perTarget.reduce((s, t) => s + t.score * weightOf(t), 0) / weightSum);

  return {
    targets: perTarget,
    evaluated: perTarget.length,
    belowWcagMin: perTarget.filter((t) => t.belowWcagMin).length,
    belowRecommended: perTarget.filter((t) => t.belowRecommended).length,
    meanSeconds: Number((perTarget.reduce((s, t) => s + t.seconds, 0) / perTarget.length).toFixed(2)),
    recommendedPx: device.minTarget,
    score,
  };
}

/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { getFramework } from '../constants/frameworks.js';
import { GOALS } from '../constants/options.js';

/** Share of a framework's final score that comes from the computed (deterministic) metric when one exists. */
export const COMPUTED_SHARE = 0.5;

const clampScore = (v) => Math.round(Math.min(100, Math.max(0, v)));

/** Blend the model's rubric score with the computed metric. Either may be missing. */
export function blendScores(modelScore, computedScore) {
  const hasModel = Number.isFinite(modelScore);
  const hasComputed = Number.isFinite(computedScore);
  if (hasModel && hasComputed) return clampScore((1 - COMPUTED_SHARE) * modelScore + COMPUTED_SHARE * computedScore);
  if (hasModel) return clampScore(modelScore);
  if (hasComputed) return clampScore(computedScore);
  return null;
}

/** Weighted mean of framework scores. Weight = framework weight × goal multiplier. Unscored frameworks are skipped. */
export function weightedOverall(frameworkResults, goalId) {
  const goal = GOALS.find((g) => g.id === goalId);
  let sum = 0;
  let weights = 0;
  for (const f of frameworkResults) {
    if (!Number.isFinite(f.score)) continue;
    const w = (getFramework(f.id)?.weight ?? 1) * (goal?.boosts?.[f.id] ?? 1);
    sum += f.score * w;
    weights += w;
  }
  return weights ? clampScore(sum / weights) : null;
}

/** tone is a design-token name: ok | warn | crit */
export function gradeFor(score) {
  if (!Number.isFinite(score)) return { label: 'Not assessed', tone: 'neutral', load: 'Unknown' };
  if (score >= 85) return { label: 'Excellent', tone: 'ok', load: 'Low' };
  if (score >= 70) return { label: 'Good', tone: 'ok', load: 'Moderate' };
  if (score >= 55) return { label: 'Needs attention', tone: 'warn', load: 'High' };
  return { label: 'Critical', tone: 'crit', load: 'Very high' };
}

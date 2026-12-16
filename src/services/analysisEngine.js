/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { getFramework } from '../constants/frameworks.js';
import { AUDIENCES, DEVICES, byId } from '../constants/options.js';
import { buildAuditTool, buildPrompt } from './prompt.js';
import { callVision } from './visionApi.js';
import { colourDistance, sampleRegionColors } from '../utils/colorSampler.js';
import { computeFitts, computeHick, computeMiller } from '../utils/hciCalculators.js';
import { blendScores, gradeFor, weightedOverall } from '../utils/scoring.js';
import { normalizeModelOutput } from '../utils/validate.js';
import { contrastRatio, evaluateContrast, parseHex, suggestForeground, summariseContrast } from '../utils/wcag.js';

/** If the sampled background is further than this from the model's reading, the box probably missed. */
const SAMPLE_AGREEMENT = 100;

/**
 * Resolve one contrast sample. Prefer colours measured from real pixels; fall back to the model's
 * estimate when pixels are unavailable, no text was found, or the sample disagrees with the model
 * (which signals that the model's bounding box missed the element).
 */
export function evaluateSample(sample, index, pixels) {
  const sampled = pixels ? sampleRegionColors(pixels, sample.bbox) : null;
  let foreground = sample.foreground;
  let background = sample.background;
  let source = 'model';

  if (sampled) {
    const modelBg = parseHex(sample.background);
    const sampledBg = parseHex(sampled.background);
    const agrees = !modelBg || colourDistance(modelBg, sampledBg) <= SAMPLE_AGREEMENT;
    if (agrees) {
      foreground = sampled.foreground;
      background = sampled.background;
      source = 'pixels';
    }
  }

  const ratio = foreground && background ? contrastRatio(foreground, background) : null;
  if (ratio === null) return null;
  const rounded = Number(ratio.toFixed(2));
  const verdict = evaluateContrast(rounded, sample.textSize);
  return {
    id: `C-${String(index + 1).padStart(2, '0')}`,
    element: sample.element,
    bbox: sample.bbox,
    textSize: sample.textSize,
    foreground,
    background,
    ratio: rounded,
    required: verdict.required,
    aaaRequired: verdict.aaaRequired,
    level: verdict.level,
    pass: verdict.pass,
    source,
    suggestion: verdict.pass
      ? null
      : { foreground: suggestForeground(foreground, background, verdict.required), target: verdict.required },
  };
}

/**
 * Turn the model's raw tool input into the final result object: validate it, measure contrast from
 * pixels, run the deterministic HCI calculators, blend scores and compute the overall grade.
 * Pure given its inputs, so the sample data and the live pipeline share exactly the same code.
 */
export function buildResult({ raw, params, image, pixels = null, usage = null, meta = {} }) {
  const clean = normalizeModelOutput(raw, { frameworkIds: params.frameworks });
  const device = byId(DEVICES, params.device);
  const expert = Boolean(byId(AUDIENCES, params.audience)?.expert);
  const aspect = image.width && image.height ? image.width / image.height : 16 / 9;

  const contrast = clean.contrastSamples.map((s, i) => evaluateSample(s, i, pixels)).filter(Boolean);
  const wcag = summariseContrast(contrast);
  const miller = computeMiller(clean.metrics.visibleGroups, { expert });
  const hick = computeHick(clean.metrics.decisionGroups, { expert });
  const fitts = computeFitts(clean.metrics.targets, { device, aspect });

  const computedScores = {
    millers_law: miller?.score ?? null,
    hicks_law: hick?.score ?? null,
    fitts_law: fitts?.score ?? null,
    wcag: wcag?.score ?? null,
  };

  const frameworks = params.frameworks.map((id) => {
    const def = getFramework(id);
    const model = clean.frameworks.find((f) => f.id === id);
    const computed = computedScores[id] ?? null;
    return {
      id,
      label: def.label,
      modelScore: model?.score ?? null,
      computedScore: computed,
      score: blendScores(model?.score ?? null, computed),
      confidence: model?.confidence ?? 'low',
      evidence: model?.evidence ?? [],
      rationale: model?.rationale ?? 'Claude did not return an assessment for this framework.',
    };
  });

  const score = weightedOverall(frameworks, params.goal);
  const grade = gradeFor(score);

  return {
    id: globalThis.crypto?.randomUUID?.() ?? `run-${Date.now()}`,
    createdAt: new Date().toISOString(),
    name: meta.name ?? 'Untitled screenshot',
    sample: Boolean(meta.sample),
    params: { ...params },
    image: { width: image.width, height: image.height },
    overall: { score, grade: grade.label, tone: grade.tone, load: grade.load },
    summary: {
      interface: clean.interfaceSummary,
      executive: clean.executiveSummary,
      strengths: clean.strengths,
    },
    frameworks,
    metrics: {
      visibleGroups: clean.metrics.visibleGroups,
      miller,
      hick,
      fitts,
      wcag,
    },
    contrast,
    issues: clean.issues,
    usage: usage ? { ...usage, model: meta.model ?? null, ms: meta.ms ?? null } : null,
  };
}

/**
 * Full pipeline for a real screenshot: build the RCTFR prompt, call Claude Vision, build the result.
 * `onStage(stageId)` lets the UI show honest progress.
 */
export async function runAnalysis({ image, params, settings, name, onStage = () => {}, signal, fetchImpl }) {
  const { system, userText } = buildPrompt(params, image);
  const tool = buildAuditTool(params.frameworks);

  onStage('request');
  const started = performance.now();
  const response = await callVision({
    apiKey: settings.apiKey,
    baseUrl: settings.baseUrl,
    model: settings.model,
    system,
    image,
    userText,
    tool,
    signal,
    fetchImpl,
  });

  onStage('measure');
  const result = buildResult({
    raw: response.input,
    params,
    image,
    pixels: image.pixels ?? null,
    usage: response.usage,
    meta: { name, model: response.model, ms: Math.round(performance.now() - started) },
  });
  onStage('done');
  return result;
}


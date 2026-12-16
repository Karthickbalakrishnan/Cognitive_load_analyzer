/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { SEVERITIES } from '../constants/frameworks.js';
import { TEXT_SIZES, normalizeHex } from './wcag.js';

/** Raised when the model output is unusable. `userMessage` is safe to show in the UI. */
export class AnalysisError extends Error {
  constructor(code, userMessage) {
    super(userMessage);
    this.name = 'AnalysisError';
    this.code = code;
    this.userMessage = userMessage;
  }
}

const str = (v, max = 600) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const int = (v, lo, hi) => {
  const n = num(v);
  return n === null ? null : Math.min(hi, Math.max(lo, Math.round(n)));
};
const list = (v, max, itemMax = 400) =>
  (Array.isArray(v) ? v : []).map((s) => str(s, itemMax)).filter(Boolean).slice(0, max);

/** A bounding box in % of the image. Returns null if it is missing or degenerate. */
export function normalizeBBox(b) {
  if (!b || typeof b !== 'object') return null;
  let x = num(b.x);
  let y = num(b.y);
  let w = num(b.w);
  let h = num(b.h);
  if ([x, y, w, h].some((v) => v === null)) return null;
  x = Math.min(100, Math.max(0, x));
  y = Math.min(100, Math.max(0, y));
  w = Math.min(100 - x, Math.max(0, w));
  h = Math.min(100 - y, Math.max(0, h));
  if (w < 0.2 || h < 0.2) return null;
  const r = (v) => Number(v.toFixed(2));
  return { x: r(x), y: r(y), w: r(w), h: r(h) };
}

const CONFIDENCE = ['low', 'medium', 'high'];
const TARGET_KINDS = ['button', 'link', 'input', 'checkbox', 'tab', 'icon', 'menu', 'other'];
const rank = { critical: 0, major: 1, minor: 2 };

/**
 * Turn the model's tool input into a clean, bounded structure.
 * Everything is clamped, trimmed and filtered so later code never meets unexpected shapes.
 */
export function normalizeModelOutput(raw, { frameworkIds }) {
  if (!raw || typeof raw !== 'object') {
    throw new AnalysisError('invalid_output', 'Claude returned an unreadable result. Please try again.');
  }

  const frameworks = (Array.isArray(raw.frameworks) ? raw.frameworks : [])
    .filter((f) => frameworkIds.includes(f?.id))
    .map((f) => ({
      id: f.id,
      score: int(f.score, 0, 100),
      confidence: CONFIDENCE.includes(f.confidence) ? f.confidence : 'medium',
      evidence: list(f.evidence, 4),
      rationale: str(f.rationale, 700),
    }))
    .filter((f) => f.score !== null);

  // Keep only the first result per framework.
  const seen = new Set();
  const uniqueFrameworks = frameworks.filter((f) => (seen.has(f.id) ? false : seen.add(f.id)));
  if (!uniqueFrameworks.length) {
    throw new AnalysisError('no_scores', 'Claude did not return any framework scores. Please try again.');
  }

  const m = raw.metrics && typeof raw.metrics === 'object' ? raw.metrics : {};
  const decisionGroups = (Array.isArray(m.decision_groups) ? m.decision_groups : [])
    .map((g) => ({ label: str(g?.label, 80), choices: int(g?.choices, 0, 500), bbox: normalizeBBox(g?.bbox) }))
    .filter((g) => g.label && g.choices)
    .slice(0, 12);
  const targets = (Array.isArray(m.targets) ? m.targets : [])
    .map((t) => ({
      label: str(t?.label, 80),
      kind: TARGET_KINDS.includes(t?.kind) ? t.kind : 'other',
      primary: Boolean(t?.primary),
      bbox: normalizeBBox(t?.bbox),
    }))
    .filter((t) => t.label && t.bbox)
    .slice(0, 16);

  const contrastSamples = (Array.isArray(raw.contrast_samples) ? raw.contrast_samples : [])
    .map((s) => ({
      element: str(s?.element, 100),
      textSize: TEXT_SIZES.includes(s?.text_size) ? s.text_size : 'normal',
      bbox: normalizeBBox(s?.bbox),
      foreground: normalizeHex(s?.foreground_hex),
      background: normalizeHex(s?.background_hex),
    }))
    .filter((s) => s.element && s.bbox)
    .slice(0, 12);

  const issues = (Array.isArray(raw.issues) ? raw.issues : [])
    .map((i) => ({
      title: str(i?.title, 120),
      framework: frameworkIds.includes(i?.framework) ? i.framework : null,
      severity: SEVERITIES.includes(i?.severity) ? i.severity : 'minor',
      bbox: normalizeBBox(i?.bbox),
      description: str(i?.description, 700),
      evidence: str(i?.evidence, 400),
      recommendation: str(i?.recommendation, 500),
    }))
    .filter((i) => i.title && i.framework)
    .slice(0, 14)
    .map((issue, index) => ({ issue, index }))
    .sort((a, b) => rank[a.issue.severity] - rank[b.issue.severity] || a.index - b.index)
    .map(({ issue }, k) => ({ ...issue, id: `ISSUE-${String(k + 1).padStart(2, '0')}`, n: k + 1, acknowledged: false }));

  return {
    interfaceSummary: str(raw.interface_summary, 400),
    executiveSummary: str(raw.executive_summary, 900),
    strengths: list(raw.strengths, 4, 240),
    frameworks: uniqueFrameworks,
    metrics: {
      visibleGroups: int(m.visible_groups, 0, 60),
      decisionGroups,
      targets,
    },
    contrastSamples,
    issues,
  };
}

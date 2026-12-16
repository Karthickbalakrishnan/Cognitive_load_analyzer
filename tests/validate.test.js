import test from 'node:test';
import assert from 'node:assert/strict';
import { AnalysisError, normalizeBBox, normalizeModelOutput } from '../src/utils/validate.js';

const IDS = ['cognitive_load', 'hicks_law', 'wcag'];

test('normalizeBBox clamps and rejects degenerate boxes', () => {
  assert.deepEqual(normalizeBBox({ x: -5, y: 10, w: 200, h: 20 }), { x: 0, y: 10, w: 100, h: 20 });
  assert.deepEqual(normalizeBBox({ x: 90, y: 95, w: 30, h: 30 }), { x: 90, y: 95, w: 10, h: 5 });
  assert.equal(normalizeBBox({ x: 10, y: 10, w: 0, h: 5 }), null);
  assert.equal(normalizeBBox({ x: 'a', y: 1, w: 1, h: 1 }), null);
  assert.equal(normalizeBBox(null), null);
});

test('normalizeModelOutput cleans a messy model response', () => {
  const out = normalizeModelOutput(
    {
      interface_summary: '  A dashboard  ',
      executive_summary: 'Summary',
      strengths: ['One', '', 5, 'Two', 'Three', 'Four', 'Five'],
      frameworks: [
        { id: 'wcag', score: 140, confidence: 'certain', evidence: ['x'], rationale: 'r' },
        { id: 'wcag', score: 10 }, // duplicate dropped
        { id: 'gestalt', score: 50 }, // not in scope, dropped
        { id: 'hicks_law', score: 'high' }, // non-numeric, dropped
        { id: 'cognitive_load', score: 55.6, confidence: 'low', evidence: ['a', 'b'], rationale: 'r' },
      ],
      metrics: {
        visible_groups: 999,
        decision_groups: [{ label: 'Menu', choices: 12.4, bbox: { x: 1, y: 1, w: 10, h: 10 } }, { label: '', choices: 3 }],
        targets: [{ label: 'Buy', kind: 'weird', primary: 1, bbox: { x: 1, y: 1, w: 5, h: 5 } }, { label: 'NoBox' }],
      },
      contrast_samples: [
        { element: 'Text', text_size: 'huge', bbox: { x: 1, y: 1, w: 5, h: 5 }, foreground_hex: '#abc', background_hex: 'zzz' },
      ],
      issues: [
        { title: 'Minor one', framework: 'wcag', severity: 'minor', description: 'd' },
        { title: 'Critical one', framework: 'cognitive_load', severity: 'critical', bbox: { x: 1, y: 1, w: 5, h: 5 } },
        { title: 'Bad framework', framework: 'gestalt', severity: 'major' },
        { title: 'Weird severity', framework: 'wcag', severity: 'catastrophic' },
      ],
    },
    { frameworkIds: IDS },
  );

  assert.equal(out.interfaceSummary, 'A dashboard');
  assert.equal(out.strengths.length, 4);
  assert.deepEqual(out.frameworks.map((f) => f.id), ['wcag', 'cognitive_load']);
  assert.equal(out.frameworks[0].score, 100);
  assert.equal(out.frameworks[0].confidence, 'medium');
  assert.equal(out.frameworks[1].score, 56);
  assert.equal(out.metrics.visibleGroups, 60);
  assert.equal(out.metrics.decisionGroups.length, 1);
  assert.equal(out.metrics.decisionGroups[0].choices, 12);
  assert.equal(out.metrics.targets.length, 1);
  assert.equal(out.metrics.targets[0].kind, 'other');
  assert.equal(out.contrastSamples[0].textSize, 'normal');
  assert.equal(out.contrastSamples[0].foreground, '#AABBCC');
  assert.equal(out.contrastSamples[0].background, null);
  // issues: unknown framework dropped, sorted critical → minor, ids/numbers assigned
  assert.deepEqual(out.issues.map((i) => i.title), ['Critical one', 'Minor one', 'Weird severity']);
  assert.deepEqual(out.issues.map((i) => i.id), ['ISSUE-01', 'ISSUE-02', 'ISSUE-03']);
  assert.equal(out.issues[2].severity, 'minor');
  assert.equal(out.issues[0].bbox.w, 5);
  assert.equal(out.issues[1].bbox, null);
});

test('normalizeModelOutput throws a user-facing error when unusable', () => {
  assert.throws(() => normalizeModelOutput(null, { frameworkIds: IDS }), AnalysisError);
  assert.throws(() => normalizeModelOutput({ frameworks: [] }, { frameworkIds: IDS }), (e) => e.code === 'no_scores');
});

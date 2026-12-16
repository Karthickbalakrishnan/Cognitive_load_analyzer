import test from 'node:test';
import assert from 'node:assert/strict';
import { blendScores, gradeFor, weightedOverall } from '../src/utils/scoring.js';

test('blendScores averages model and computed, falling back when one is missing', () => {
  assert.equal(blendScores(60, 40), 50);
  assert.equal(blendScores(60, null), 60);
  assert.equal(blendScores(null, 40), 40);
  assert.equal(blendScores(null, null), null);
  assert.equal(blendScores(150, 150), 100);
});

test('weightedOverall respects framework weights and skips unscored frameworks', () => {
  const results = [
    { id: 'cognitive_load', score: 80 }, // weight 1.5
    { id: 'millers_law', score: 40 }, // weight 1
    { id: 'hicks_law', score: null },
  ];
  // (80*1.5 + 40*1) / 2.5 = 64 under a neutral goal
  assert.equal(weightedOverall(results, 'unknown-goal'), 64);
  assert.equal(weightedOverall([], 'conversion'), null);
});

test('goal boosts shift the overall score towards the favoured framework', () => {
  const results = [
    { id: 'wcag', score: 30 },
    { id: 'gestalt', score: 90 },
  ];
  const neutral = weightedOverall(results, 'speed');
  const compliance = weightedOverall(results, 'compliance');
  assert.ok(compliance < neutral);
});

test('gradeFor maps score bands', () => {
  assert.equal(gradeFor(90).label, 'Excellent');
  assert.equal(gradeFor(72).label, 'Good');
  assert.equal(gradeFor(60).label, 'Needs attention');
  assert.equal(gradeFor(30).label, 'Critical');
  assert.equal(gradeFor(30).tone, 'crit');
  assert.equal(gradeFor(null).label, 'Not assessed');
});

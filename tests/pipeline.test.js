import test from 'node:test';
import assert from 'node:assert/strict';
import { callVision, testConnection, VisionApiError } from '../src/services/visionApi.js';
import { buildResult, evaluateSample, runAnalysis } from '../src/services/analysisEngine.js';
import { buildSampleResult, SAMPLE_IMAGE } from '../src/services/sample.js';
import { buildAuditTool, buildPrompt, TOOL_NAME } from '../src/services/prompt.js';
import { DEFAULT_PARAMS, DEFAULT_SETTINGS } from '../src/constants/options.js';
import { FRAMEWORK_IDS } from '../src/constants/frameworks.js';

const image = { mediaType: 'image/jpeg', base64: 'AAAA', width: 1200, height: 750 };

/** Build a fake fetch that returns a canned response and records the request. */
function fakeFetch(status, payload) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return { ok: status >= 200 && status < 300, status, json: async () => payload };
  };
  impl.calls = calls;
  return impl;
}

const toolResponse = (input) => ({
  model: 'claude-sonnet-5-5',
  stop_reason: 'tool_use',
  usage: { input_tokens: 1500, output_tokens: 900 },
  content: [{ type: 'tool_use', id: 't1', name: TOOL_NAME, input }],
});

test('callVision sends a forced tool call with the image first and browser-access header', async () => {
  const fetchImpl = fakeFetch(200, toolResponse({ ok: true }));
  const { system, userText } = buildPrompt(DEFAULT_PARAMS, image);
  const out = await callVision({
    apiKey: 'sk-test',
    model: 'claude-sonnet-5-5',
    system,
    image,
    userText,
    tool: buildAuditTool(FRAMEWORK_IDS),
    fetchImpl,
  });
  assert.deepEqual(out.input, { ok: true });
  assert.deepEqual(out.usage, { inputTokens: 1500, outputTokens: 900 });

  const { url, init, body } = fetchImpl.calls[0];
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  assert.equal(init.headers['x-api-key'], 'sk-test');
  assert.equal(init.headers['anthropic-dangerous-direct-browser-access'], 'true');
  assert.deepEqual(body.tool_choice, { type: 'tool', name: TOOL_NAME });
  assert.equal(body.messages[0].content[0].type, 'image');
  assert.equal(body.messages[0].content[1].type, 'text');
  assert.match(body.system[0].text, /# R — ROLE/);
});

test('callVision to a custom proxy sends no key and no browser-access header', async () => {
  const fetchImpl = fakeFetch(200, toolResponse({ ok: 1 }));
  await callVision({
    apiKey: '',
    baseUrl: 'https://proxy.example.com/',
    model: 'm',
    system: [],
    image,
    userText: 't',
    tool: buildAuditTool(['wcag']),
    fetchImpl,
  });
  const { url, init } = fetchImpl.calls[0];
  assert.equal(url, 'https://proxy.example.com/v1/messages');
  assert.equal(init.headers['x-api-key'], undefined);
  assert.equal(init.headers['anthropic-dangerous-direct-browser-access'], undefined);
});

test('callVision maps HTTP failures to friendly errors', async () => {
  const base = { model: 'm', system: [], image, userText: 't', tool: buildAuditTool(['wcag']), apiKey: 'k' };
  const cases = [
    [401, 'auth', false],
    [429, 'rate_limit', true],
    [529, 'overloaded', true],
    [413, 'too_large', false],
  ];
  for (const [status, code, retryable] of cases) {
    await assert.rejects(
      callVision({ ...base, fetchImpl: fakeFetch(status, { error: { message: 'x' } }) }),
      (err) => err instanceof VisionApiError && err.code === code && err.retryable === retryable,
    );
  }
  await assert.rejects(callVision({ ...base, apiKey: '', fetchImpl: fakeFetch(200, {}) }), (e) => e.code === 'no_key');
  await assert.rejects(
    callVision({ ...base, fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }),
    (e) => e.code === 'network',
  );
  await assert.rejects(
    callVision({ ...base, fetchImpl: async () => { throw Object.assign(new Error('x'), { name: 'AbortError' }); } }),
    (e) => e.code === 'aborted',
  );
});

test('callVision falls back to JSON in text, and errors on truncation or empty output', async () => {
  const base = { model: 'm', system: [], image, userText: 't', tool: buildAuditTool(['wcag']), apiKey: 'k' };
  const textual = { content: [{ type: 'text', text: 'Here: {"a": 1}' }], stop_reason: 'end_turn' };
  assert.deepEqual((await callVision({ ...base, fetchImpl: fakeFetch(200, textual) })).input, { a: 1 });
  await assert.rejects(
    callVision({ ...base, fetchImpl: fakeFetch(200, { content: [], stop_reason: 'max_tokens' }) }),
    (e) => e.code === 'truncated',
  );
  await assert.rejects(
    callVision({ ...base, fetchImpl: fakeFetch(200, { content: [{ type: 'text', text: 'sorry' }] }) }),
    (e) => e.code === 'no_result',
  );
});

test('the bundled sample runs through the production pipeline and is self-consistent', () => {
  const r = buildSampleResult();
  assert.equal(r.sample, true);
  assert.equal(r.frameworks.length, 6);
  assert.ok(r.frameworks.every((f) => Number.isInteger(f.score) && f.score >= 0 && f.score <= 100));
  assert.ok(r.overall.score > 0 && r.overall.score < 100);
  assert.equal(r.overall.tone, 'crit');

  // Contrast is computed locally from hex values, not copied from the model
  const byName = Object.fromEntries(r.contrast.map((c) => [c.element, c]));
  assert.equal(byName['Brand title'].level, 'AAA');
  assert.equal(byName['Sidebar filter labels'].pass, false);
  assert.ok(byName['Sidebar filter labels'].ratio < 3);
  assert.ok(byName['Sidebar filter labels'].suggestion.foreground);
  assert.equal(byName['Export button label'].pass, true);
  assert.equal(byName['Filter checkbox outline'].textSize, 'ui_component');

  // Computed metrics are present and feed the blended scores
  assert.equal(r.metrics.hick.worst.label, 'Filter checklist');
  assert.equal(r.metrics.fitts.belowWcagMin, 1);
  const hick = r.frameworks.find((f) => f.id === 'hicks_law');
  assert.equal(hick.score, Math.round((hick.modelScore + hick.computedScore) / 2));
  const gestalt = r.frameworks.find((f) => f.id === 'gestalt');
  assert.equal(gestalt.computedScore, null);
  assert.equal(gestalt.score, gestalt.modelScore);

  // Issues are ranked critical first and carry pins
  assert.equal(r.issues[0].severity, 'critical');
  assert.ok(r.issues.every((i, idx) => i.n === idx + 1));
});

test('evaluateSample prefers pixel-measured colours but rejects samples that miss the element', () => {
  const w = 100;
  const h = 100;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i += 1) {
    data[i * 4] = 255;
    data[i * 4 + 1] = 255;
    data[i * 4 + 2] = 255;
    data[i * 4 + 3] = 255;
  }
  for (let y = 40; y < 52; y += 1) {
    for (let x = 20; x < 80; x += 1) {
      const i = (y * w + x) * 4;
      data[i] = 100;
      data[i + 1] = 100;
      data[i + 2] = 100;
    }
  }
  const pixels = { data, width: w, height: h };
  const sample = {
    element: 'Label',
    textSize: 'normal',
    bbox: { x: 10, y: 30, w: 80, h: 40 },
    foreground: '#222222', // model overestimates contrast
    background: '#FFFFFF',
  };
  const measured = evaluateSample(sample, 0, pixels);
  assert.equal(measured.source, 'pixels');
  assert.equal(measured.foreground, '#646464');
  assert.ok(measured.ratio < 6);

  // Model says the background is dark navy but the box contains white: box missed, keep model colours.
  const missed = evaluateSample({ ...sample, background: '#0B2A5B', foreground: '#FFFFFF' }, 1, pixels);
  assert.equal(missed.source, 'model');
  assert.equal(missed.background, '#0B2A5B');

  // No pixels at all → model colours; unreadable colours → dropped
  assert.equal(evaluateSample(sample, 2, null).source, 'model');
  assert.equal(evaluateSample({ ...sample, foreground: null }, 3, null), null);
});

test('runAnalysis wires prompt → API → result end to end (mocked fetch)', async () => {
  const raw = {
    interface_summary: 'A login screen.',
    executive_summary: 'Simple and clear.',
    strengths: ['One clear primary button.'],
    frameworks: [
      { id: 'cognitive_load', score: 80, confidence: 'high', evidence: ['Few elements'], rationale: 'Minimal.' },
      { id: 'wcag', score: 70, confidence: 'medium', evidence: ['Dark text'], rationale: 'Mostly fine.' },
    ],
    metrics: { visible_groups: 3, decision_groups: [{ label: 'Actions', choices: 2, bbox: { x: 30, y: 60, w: 40, h: 10 } }], targets: [] },
    contrast_samples: [{ element: 'Body text', text_size: 'normal', bbox: { x: 10, y: 10, w: 30, h: 5 }, foreground_hex: '#222222', background_hex: '#FFFFFF' }],
    issues: [{ title: 'Forgot link tiny', framework: 'wcag', severity: 'minor', bbox: { x: 40, y: 80, w: 20, h: 3 }, description: 'd', evidence: 'e', recommendation: 'r' }],
  };
  const stages = [];
  const fetchImpl = fakeFetch(200, toolResponse(raw));
  const result = await runAnalysis({
    image,
    params: { ...DEFAULT_PARAMS, frameworks: ['cognitive_load', 'wcag'] },
    settings: { ...DEFAULT_SETTINGS, apiKey: 'sk-test' },
    name: 'login.png',
    onStage: (s) => stages.push(s),
    fetchImpl,
  });
  assert.deepEqual(stages, ['request', 'measure', 'done']);
  assert.equal(result.name, 'login.png');
  assert.equal(result.sample, false);
  assert.equal(result.frameworks.length, 2);
  assert.equal(result.usage.inputTokens, 1500);
  assert.equal(result.usage.model, 'claude-sonnet-5-5');
  assert.equal(result.issues.length, 1);
  assert.equal(result.contrast[0].level, 'AAA');
  // the schema sent to the API was restricted to the two selected frameworks
  const sentTool = fetchImpl.calls[0].body.tools[0];
  assert.deepEqual(sentTool.input_schema.properties.frameworks.items.properties.id.enum, ['cognitive_load', 'wcag']);
});

test('buildResult tolerates a missing framework by marking it low-confidence', () => {
  const r = buildResult({
    raw: {
      frameworks: [{ id: 'wcag', score: 60, confidence: 'high', evidence: ['x'], rationale: 'r' }],
      metrics: {},
      issues: [],
    },
    params: { ...DEFAULT_PARAMS, frameworks: ['wcag', 'gestalt'] },
    image: SAMPLE_IMAGE,
  });
  const gestalt = r.frameworks.find((f) => f.id === 'gestalt');
  assert.equal(gestalt.score, null);
  assert.equal(gestalt.confidence, 'low');
  assert.equal(r.overall.score, 60);
});

test('testConnection sends a 1-token request and reports the model', async () => {
  const fetchImpl = fakeFetch(200, { model: 'claude-sonnet-5-5', content: [{ type: 'text', text: 'pong' }] });
  const out = await testConnection({ apiKey: 'sk-test', model: 'claude-sonnet-5-5', fetchImpl });
  assert.deepEqual(out, { model: 'claude-sonnet-5-5' });
  const { url, init, body } = fetchImpl.calls[0];
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  assert.equal(init.headers['x-api-key'], 'sk-test');
  assert.equal(init.headers['anthropic-dangerous-direct-browser-access'], 'true');
  assert.equal(body.max_tokens, 1);
  assert.equal(body.tools, undefined);
});

test('testConnection explains a rejected key and a missing key without calling the API', async () => {
  await assert.rejects(
    () => testConnection({ apiKey: 'bad', model: 'm', fetchImpl: fakeFetch(401, { error: { message: 'invalid x-api-key' } }) }),
    (e) => e instanceof VisionApiError && e.code === 'auth' && /rejected/.test(e.userMessage),
  );
  const never = fakeFetch(200, {});
  await assert.rejects(() => testConnection({ apiKey: '', model: 'm', fetchImpl: never }), (e) => e.code === 'no_key');
  assert.equal(never.calls.length, 0);
});

test('testConnection works through a proxy without a key or browser-access header, and maps network errors', async () => {
  const fetchImpl = fakeFetch(200, { model: 'm' });
  await testConnection({ apiKey: '', baseUrl: 'https://proxy.example.com/', model: 'm', fetchImpl });
  assert.equal(fetchImpl.calls[0].url, 'https://proxy.example.com/v1/messages');
  assert.equal(fetchImpl.calls[0].init.headers['x-api-key'], undefined);
  assert.equal(fetchImpl.calls[0].init.headers['anthropic-dangerous-direct-browser-access'], undefined);

  const down = async () => {
    throw new TypeError('Failed to fetch');
  };
  await assert.rejects(() => testConnection({ apiKey: 'k', model: 'm', fetchImpl: down }), (e) => e.code === 'network' && e.retryable);
});

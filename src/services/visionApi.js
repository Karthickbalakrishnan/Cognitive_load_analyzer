/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

export const ANTHROPIC_HOST = 'https://api.anthropic.com';
const API_VERSION = '2023-06-01';

/** Raised for any failure talking to Claude. `userMessage` is safe to show in the UI. */
export class VisionApiError extends Error {
  constructor(code, userMessage, { status = null, retryable = false } = {}) {
    super(userMessage);
    this.name = 'VisionApiError';
    this.code = code;
    this.userMessage = userMessage;
    this.status = status;
    this.retryable = retryable;
  }
}

const trimSlash = (s) => s.replace(/\/+$/, '');

export function mapHttpError(status, payload) {
  const detail = payload?.error?.message ? ` (${String(payload.error.message).slice(0, 200)})` : '';
  switch (status) {
    case 400:
      return new VisionApiError('bad_request', `Claude rejected the request${detail}.`, { status });
    case 401:
      return new VisionApiError('auth', 'The API key was rejected. Check it in Settings.', { status });
    case 403:
      return new VisionApiError('forbidden', 'This API key is not allowed to use the selected model.', { status });
    case 404:
      return new VisionApiError('model', `The selected model was not found${detail}. Pick another model in Settings.`, { status });
    case 413:
      return new VisionApiError('too_large', 'The screenshot is too large for the API. Try a smaller image.', { status });
    case 429:
      return new VisionApiError('rate_limit', 'Rate limit reached. Wait a moment and try again.', { status, retryable: true });
    case 500:
    case 502:
    case 503:
    case 504:
    case 529:
      return new VisionApiError('overloaded', 'Claude is busy right now. Try again in a moment.', { status, retryable: true });
    default:
      return new VisionApiError('http', `The API returned an error (${status})${detail}.`, { status });
  }
}

/** Pull a JSON object out of free text, for the rare case the model answers without calling the tool. */
function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

/**
 * Send one screenshot to Claude and return the structured tool input.
 * Uses a forced tool call so the response is schema-shaped JSON rather than prose to parse.
 */
export async function callVision({
  apiKey,
  baseUrl = ANTHROPIC_HOST,
  model,
  system,
  image,
  userText,
  tool,
  maxTokens = 6000,
  signal,
  fetchImpl = globalThis.fetch,
}) {
  const base = trimSlash(baseUrl || ANTHROPIC_HOST);
  const direct = base === ANTHROPIC_HOST;
  if (direct && !apiKey) throw new VisionApiError('no_key', 'Add your Anthropic API key in Settings to run an analysis.');

  const headers = { 'content-type': 'application/json', 'anthropic-version': API_VERSION };
  if (apiKey) headers['x-api-key'] = apiKey;
  // Required by Anthropic for calls made straight from a browser. Not sent to custom proxies.
  if (direct) headers['anthropic-dangerous-direct-browser-access'] = 'true';

  const body = {
    model,
    max_tokens: maxTokens,
    system,
    tools: [tool],
    tool_choice: { type: 'tool', name: tool.name },
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: image.mediaType, data: image.base64 } },
          { type: 'text', text: userText },
        ],
      },
    ],
  };

  let res;
  try {
    res = await fetchImpl(`${base}/v1/messages`, { method: 'POST', headers, body: JSON.stringify(body), signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw new VisionApiError('aborted', 'Analysis cancelled.');
    throw new VisionApiError(
      'network',
      'Could not reach the API. Check your connection, or the proxy URL in Settings.',
      { retryable: true },
    );
  }

  const payload = await res.json().catch(() => null);
  if (!res.ok) throw mapHttpError(res.status, payload);

  const content = Array.isArray(payload?.content) ? payload.content : [];
  const toolUse = content.find((b) => b.type === 'tool_use' && b.name === tool.name);
  const usage = payload?.usage
    ? { inputTokens: payload.usage.input_tokens ?? 0, outputTokens: payload.usage.output_tokens ?? 0 }
    : null;

  if (payload?.stop_reason === 'max_tokens' && !toolUse) {
    throw new VisionApiError('truncated', 'The response was cut off before it finished. Try again, or analyse a simpler screenshot.', {
      retryable: true,
    });
  }
  if (toolUse?.input && typeof toolUse.input === 'object') {
    return { input: toolUse.input, usage, model: payload.model ?? model, stopReason: payload.stop_reason };
  }

  const text = content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  const parsed = extractJson(text);
  if (parsed) return { input: parsed, usage, model: payload?.model ?? model, stopReason: payload?.stop_reason };

  throw new VisionApiError('no_result', 'Claude did not return a structured audit. Please try again.', { retryable: true });
}

/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, X, XCircle } from 'lucide-react';
import { DEFAULT_SETTINGS, MODELS } from '../constants/options.js';
import { testConnection } from '../services/visionApi.js';
import { Button } from './ui.jsx';

function SettingsForm({ settings, onSave, onClose }) {
  const [draft, setDraft] = useState(settings);
  const [reveal, setReveal] = useState(false);
  const [test, setTest] = useState({ status: 'idle', message: '' }); // idle | testing | ok | error
  const set = (key) => (e) => {
    setTest({ status: 'idle', message: '' }); // any edit makes an earlier result stale
    setDraft((d) => ({ ...d, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  };

  const runTest = async () => {
    setTest({ status: 'testing', message: 'Testing…' });
    try {
      const out = await testConnection({
        apiKey: draft.apiKey.trim(),
        baseUrl: draft.baseUrl.trim() || DEFAULT_SETTINGS.baseUrl,
        model: draft.model,
      });
      setTest({ status: 'ok', message: `Connected. ${out.model} responded.` });
    } catch (err) {
      setTest({ status: 'error', message: err?.userMessage ?? 'The test failed. Please try again.' });
    }
  };

  const submit = (e) => {
    e.preventDefault();
    onSave({ ...draft, apiKey: draft.apiKey.trim(), baseUrl: draft.baseUrl.trim() || DEFAULT_SETTINGS.baseUrl });
    onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="settings-title" className="text-xl font-semibold text-ink">
            Settings
          </h2>
          <p className="mt-1 text-sm text-muted">CogniScan runs in your browser and calls Claude directly.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close settings">
          <X aria-hidden="true" className="h-5 w-5" />
        </Button>
      </div>

      <div>
        <label htmlFor="api-key" className="mb-1 block text-sm font-semibold text-ink">
          Anthropic API key
        </label>
        <div className="flex gap-2">
          <input
            id="api-key"
            type={reveal ? 'text' : 'password'}
            value={draft.apiKey}
            onChange={set('apiKey')}
            autoComplete="off"
            spellCheck={false}
            placeholder="sk-ant-…"
            aria-describedby="api-key-help"
            className="min-h-11 min-w-0 flex-1 rounded-md border border-strong bg-surface px-3 font-mono text-sm text-ink"
          />
          <Button onClick={() => setReveal((r) => !r)} aria-label={reveal ? 'Hide API key' : 'Show API key'} aria-pressed={reveal}>
            {reveal ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
          </Button>
        </div>
        <p id="api-key-help" className="mt-1 flex gap-2 text-sm text-muted">
          <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Sent only to the API host below, from this browser. Kept for this tab only unless you tick the box. Use a dedicated key
            with a low spend limit.
          </span>
        </p>
        <label className="mt-3 flex min-h-11 items-center gap-3 text-sm text-ink">
          <input type="checkbox" checked={draft.remember} onChange={set('remember')} className="h-4 w-4 accent-[var(--c-brand)]" />
          Remember the key on this device
        </label>
      </div>

      <div>
        <label htmlFor="model" className="mb-1 block text-sm font-semibold text-ink">
          Model
        </label>
        <select id="model" value={draft.model} onChange={set('model')} className="min-h-11 w-full rounded-md border border-strong bg-surface px-3 text-sm text-ink">
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <details className="rounded-md border border-line p-3">
        <summary className="cursor-pointer text-sm font-semibold text-ink">Advanced: use your own proxy</summary>
        <div className="mt-3">
          <label htmlFor="base-url" className="mb-1 block text-sm font-semibold text-ink">
            API base URL
          </label>
          <input
            id="base-url"
            type="url"
            value={draft.baseUrl}
            onChange={set('baseUrl')}
            aria-describedby="base-url-help"
            className="min-h-11 w-full rounded-md border border-strong bg-surface px-3 font-mono text-sm text-ink"
          />
          <p id="base-url-help" className="mt-1 text-sm text-muted">
            For production, point this at a small backend that holds the key and forwards <code>/v1/messages</code>. No key is needed in
            the browser then.
          </p>
        </div>
      </details>

      <div>
        <Button onClick={runTest} disabled={test.status === 'testing'}>
          {test.status === 'testing' ? 'Testing…' : 'Test connection'}
        </Button>
        <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm">
          {test.status === 'ok' && (
            <span className="flex items-center gap-2 text-ink">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-ok" /> {test.message}
            </span>
          )}
          {test.status === 'error' && (
            <span className="flex items-center gap-2 text-ink">
              <XCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-crit" /> {test.message}
            </span>
          )}
          {test.status === 'idle' && <span className="text-muted">Sends one tiny request (a few tokens) to check the key and model.</span>}
        </p>
      </div>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary">
          Save settings
        </Button>
      </div>
    </form>
  );
}

export default function SettingsDialog({ open, settings, onSave, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="settings-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      {open && (
        <div className="p-5 sm:p-6">
          <SettingsForm settings={settings} onSave={onSave} onClose={onClose} />
        </div>
      )}
    </dialog>
  );
}

/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { DEFAULT_SETTINGS } from '../constants/options.js';

const KEYS = {
  settings: 'cogniscan.settings.v1',
  apiKey: 'cogniscan.apiKey',
  history: 'cogniscan.history.v2',
  theme: 'cogniscan.theme',
};

export const MAX_HISTORY = 20;

/* Storage can throw (private mode, quota, blocked cookies), so every access is guarded. */
const read = (store, key) => {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
};
const write = (store, key, value) => {
  try {
    store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};
const remove = (store, key) => {
  try {
    store.removeItem(key);
  } catch {
    /* ignore */
  }
};
const local = () => (typeof localStorage === 'undefined' ? null : localStorage);
const session = () => (typeof sessionStorage === 'undefined' ? null : sessionStorage);

/* ------------------------------------------------------------------ settings */

/**
 * The API key lives in sessionStorage by default (cleared when the tab closes) and only
 * persists in localStorage when the user opts in with "Remember on this device".
 */
export function loadSettings() {
  let stored;
  try {
    stored = JSON.parse(read(local(), KEYS.settings) ?? '{}') ?? {};
  } catch {
    stored = {};
  }
  const remember = Boolean(stored.remember);
  const apiKey = (remember ? read(local(), KEYS.apiKey) : read(session(), KEYS.apiKey)) ?? '';
  return {
    ...DEFAULT_SETTINGS,
    model: typeof stored.model === 'string' ? stored.model : DEFAULT_SETTINGS.model,
    baseUrl: typeof stored.baseUrl === 'string' && stored.baseUrl ? stored.baseUrl : DEFAULT_SETTINGS.baseUrl,
    remember,
    apiKey,
  };
}

export function saveSettings(settings) {
  const { apiKey, ...rest } = settings;
  write(local(), KEYS.settings, JSON.stringify(rest));
  remove(local(), KEYS.apiKey);
  remove(session(), KEYS.apiKey);
  if (apiKey) write(settings.remember ? local() : session(), KEYS.apiKey, apiKey);
}

/* ------------------------------------------------------------------ theme */

export const loadTheme = () => read(local(), KEYS.theme);
export const saveTheme = (theme) => write(local(), KEYS.theme, theme);

/* ------------------------------------------------------------------ history */

export function loadHistory() {
  try {
    const parsed = JSON.parse(read(local(), KEYS.history) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((e) => e && e.id && e.frameworks) : [];
  } catch {
    return [];
  }
}

/**
 * Persist history, newest first. If the browser quota is hit, drop the oldest entries,
 * then finally drop thumbnails, so saving never throws and the newest run is kept.
 * Returns the list that was actually stored.
 */
export function saveHistory(items) {
  let list = items.slice(0, MAX_HISTORY);
  while (list.length) {
    if (write(local(), KEYS.history, JSON.stringify(list))) return list;
    list = list.slice(0, -1);
  }
  const newest = items[0] ? [{ ...items[0], thumbnail: null }] : [];
  write(local(), KEYS.history, JSON.stringify(newest));
  return newest;
}

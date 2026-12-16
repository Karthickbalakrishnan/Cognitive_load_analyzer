/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { Info, OctagonAlert, TriangleAlert } from 'lucide-react';

export const cx = (...parts) => parts.filter(Boolean).join(' ');

/* Literal class names (not built dynamically) so Tailwind can find them at build time. */
export const BADGE_TONES = {
  neutral: 'bg-sunken text-ink',
  brand: 'bg-brand-soft text-brand-ink',
  ok: 'bg-ok-bg text-ok-ink',
  warn: 'bg-warn-bg text-warn-ink',
  crit: 'bg-crit-bg text-crit-ink',
};

export const FILL_TONES = { ok: 'bg-ok', warn: 'bg-warn', crit: 'bg-crit', brand: 'bg-brand', neutral: 'bg-strong' };
export const STROKE_TONES = { ok: 'stroke-ok', warn: 'stroke-warn', crit: 'stroke-crit', brand: 'stroke-brand', neutral: 'stroke-strong' };

/** Severity is always shown with text and an icon as well as colour. */
export const SEVERITY = {
  critical: { label: 'Critical', tone: 'crit', Icon: OctagonAlert, pin: 'bg-crit text-on-brand' },
  major: { label: 'Major', tone: 'warn', Icon: TriangleAlert, pin: 'bg-warn text-on-brand' },
  minor: { label: 'Minor', tone: 'brand', Icon: Info, pin: 'bg-brand text-on-brand' },
};

export const toneForScore = (score) => (score >= 70 ? 'ok' : score >= 55 ? 'warn' : 'crit');

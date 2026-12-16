/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { STROKE_TONES } from './uiTokens.js';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Circular score gauge. The number in the centre is the accessible value; the ring is decoration. */
export default function ScoreRing({ score, tone = 'neutral', size = 132 }) {
  const value = Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="-rotate-90">
        <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="12" className="stroke-sunken" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - value / 100)}
          className={STROKE_TONES[tone]}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold leading-none text-ink">{Number.isFinite(score) ? score : '–'}</span>
        <span className="text-sm text-muted">out of 100</span>
      </div>
    </div>
  );
}

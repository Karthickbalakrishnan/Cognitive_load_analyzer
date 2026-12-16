/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { Suspense, lazy } from 'react';
import { getFramework } from '../constants/frameworks.js';
import { Badge, Card, SectionHeading } from './ui.jsx';
import { FILL_TONES, toneForScore } from './uiTokens.js';

const RadarPanel = lazy(() => import('./RadarPanel.jsx'));

function FrameworkCard({ framework }) {
  const def = getFramework(framework.id);
  const scored = Number.isFinite(framework.score);
  const tone = scored ? toneForScore(framework.score) : 'neutral';

  return (
    <article className="print-avoid flex flex-col rounded-lg border border-line bg-canvas p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-ink">{framework.label}</h3>
          <p className="text-sm text-muted">{def?.principle}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="text-2xl font-bold text-ink">{scored ? framework.score : '–'}</span>
          <span className="text-sm text-muted">/100</span>
        </p>
      </div>

      <div
        role="meter"
        aria-label={`${framework.label} score`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={scored ? framework.score : undefined}
        aria-valuetext={scored ? `${framework.score} out of 100` : 'Not assessed'}
        className="my-3 h-2.5 overflow-hidden rounded-full bg-sunken"
      >
        <div className={`h-full rounded-full ${FILL_TONES[tone]}`} style={{ width: `${scored ? framework.score : 0}%` }} />
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>
          Claude {Number.isFinite(framework.modelScore) ? framework.modelScore : '–'}
          {framework.computedScore !== null && ` · Measured ${framework.computedScore}`}
        </span>
        <Badge tone={framework.confidence === 'high' ? 'ok' : framework.confidence === 'low' ? 'warn' : 'neutral'}>
          {framework.confidence} confidence
        </Badge>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-brand">Evidence and reasoning</summary>
        <div className="mt-2 space-y-2 text-ink">
          <p>{framework.rationale}</p>
          {framework.evidence.length > 0 && (
            <ul className="list-disc space-y-1 pl-5">
              {framework.evidence.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      </details>
    </article>
  );
}

export default function FrameworkSection({ frameworks }) {
  const radarData = frameworks.map((f) => ({
    label: getFramework(f.id)?.short ?? f.label,
    score: Number.isFinite(f.score) ? f.score : 0,
  }));

  return (
    <Card aria-labelledby="frameworks-title">
      <SectionHeading id="frameworks-title" hint="Score = 50% Claude's rubric, 50% measured metric where one exists">
        Framework scores
      </SectionHeading>
      <div className="grid gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        {frameworks.length >= 3 && (
          <div className="print-avoid" aria-hidden="true">
            <Suspense fallback={<div className="h-[280px]" />}>
              <RadarPanel data={radarData} />
            </Suspense>
          </div>
        )}
        <div className={`grid gap-3 md:grid-cols-2 ${frameworks.length < 3 ? 'xl:col-span-2' : ''}`}>
          {frameworks.map((f) => (
            <FrameworkCard key={f.id} framework={f} />
          ))}
        </div>
      </div>
    </Card>
  );
}

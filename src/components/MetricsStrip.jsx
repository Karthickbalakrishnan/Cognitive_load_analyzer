/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { Card, SectionHeading } from './ui.jsx';

function Tile({ label, value, hint, bad }) {
  return (
    <div className="rounded-lg border border-line bg-canvas p-3">
      <dt className="text-sm font-semibold text-muted">{label}</dt>
      <dd className={`mt-1 text-2xl font-semibold ${bad ? 'text-crit-ink' : 'text-ink'}`}>{value}</dd>
      <dd className="mt-0.5 text-sm text-muted">{hint}</dd>
    </div>
  );
}

/** Deterministic measurements computed in code from what Claude observed. */
export default function MetricsStrip({ metrics }) {
  const { miller, hick, fitts, wcag } = metrics;
  return (
    <Card aria-labelledby="metrics-title" className="print-avoid">
      <SectionHeading id="metrics-title" hint="Calculated in code from Claude's counts, boxes and the image pixels">
        Measured metrics
      </SectionHeading>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Tile
          label="Visible groups"
          value={miller ? miller.groups : '–'}
          hint={miller ? `Guideline: ${miller.tolerance} or fewer chunks` : 'Not measured'}
          bad={miller ? miller.groups > miller.tolerance : false}
        />
        <Tile
          label="Largest choice set"
          value={hick ? hick.worst.choices : '–'}
          hint={hick ? `${hick.worst.label}: about ${hick.worst.seconds.toFixed(2)} s added by Hick's Law` : 'Not measured'}
          bad={hick ? hick.worst.score < 55 : false}
        />
        <Tile
          label="Targets under 24 px"
          value={fitts ? `${fitts.belowWcagMin} of ${fitts.evaluated}` : '–'}
          hint={fitts ? `Recommended: ${fitts.recommendedPx} px or more` : 'Not measured'}
          bad={fitts ? fitts.belowWcagMin > 0 : false}
        />
        <Tile
          label="Contrast failures"
          value={wcag ? `${wcag.failing} of ${wcag.tested}` : '–'}
          hint={wcag ? 'Against AA: 4.5:1 text, 3:1 large text and UI' : 'Not measured'}
          bad={wcag ? wcag.failing > 0 : false}
        />
      </dl>
    </Card>
  );
}

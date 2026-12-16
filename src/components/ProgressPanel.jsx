/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { CircleCheck, LoaderCircle } from 'lucide-react';
import { Card } from './ui.jsx';
import { cx } from './uiTokens.js';

const STEPS = [
  { id: 'prepare', label: 'Preparing the screenshot', detail: 'Scaling and encoding the image, and keeping the pixels for contrast measurement.' },
  { id: 'request', label: 'Claude Vision is auditing the interface', detail: 'Inventory, per-framework assessment and issue mapping. This usually takes 15 to 40 seconds.' },
  { id: 'measure', label: 'Measuring and scoring', detail: 'Reading real pixel colours, computing contrast, Hick, Miller and Fitts metrics, and blending scores.' },
];

export default function ProgressPanel({ stage }) {
  const activeIndex = Math.max(0, STEPS.findIndex((s) => s.id === stage));

  return (
    <Card aria-labelledby="progress-title" aria-live="polite" className="fade-up">
      <h2 id="progress-title" className="text-lg font-semibold text-ink">
        Analyzing your interface
      </h2>
      <ol className="mt-4 space-y-4">
        {STEPS.map((step, i) => {
          const done = i < activeIndex;
          const active = i === activeIndex;
          return (
            <li key={step.id} className="flex gap-3" aria-current={active ? 'step' : undefined}>
              <span className="mt-0.5 shrink-0">
                {done ? (
                  <CircleCheck aria-hidden="true" className="h-5 w-5 text-ok" />
                ) : active ? (
                  <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-brand" />
                ) : (
                  <span aria-hidden="true" className="block h-5 w-5 rounded-full border-2 border-strong" />
                )}
              </span>
              <div className={cx(!done && !active && 'text-muted')}>
                <p className="text-base font-semibold">
                  {step.label}
                  <span className="sr-only">{done ? ' (done)' : active ? ' (in progress)' : ' (waiting)'}</span>
                </p>
                <p className="text-sm text-muted">{step.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

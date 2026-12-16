/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { FlaskConical, KeyRound } from 'lucide-react';
import { FRAMEWORKS } from '../constants/frameworks.js';
import { Badge, Button, Card } from './ui.jsx';

const STEPS = [
  ['Add a screenshot', 'Any web or app screen, as PNG, JPEG, WebP or GIF.'],
  ['Describe the context', 'Interface type, audience, goal and device change how the screen is judged.'],
  ['Review the audit', 'Scores, numbered issues on the image, WCAG contrast measured from real pixels, and fixes.'],
];

export default function EmptyState({ needsKey, onSample, onOpenSettings }) {
  return (
    <Card className="fade-up space-y-6">
      <div className="max-w-2xl space-y-2">
        <h2 className="text-2xl font-semibold text-ink">Audit an interface in under a minute</h2>
        <p className="text-base text-muted">
          CogniScan sends your screenshot to Claude Vision, then scores it against six cognitive and accessibility frameworks. Counts and
          colours are measured in code, so the arithmetic is reproducible.
        </p>
      </div>

      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="rounded-lg border border-line bg-canvas p-4">
            <span className="mb-2 grid h-7 w-7 place-items-center rounded-full bg-brand text-sm font-bold text-on-brand" aria-hidden="true">
              {i + 1}
            </span>
            <p className="text-base font-semibold text-ink">{title}</p>
            <p className="text-sm text-muted">{text}</p>
          </li>
        ))}
      </ol>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-ink">Frameworks scored</h3>
        <ul className="flex flex-wrap gap-2">
          {FRAMEWORKS.map((f) => (
            <li key={f.id}>
              <Badge tone={f.family === 'Accessibility' ? 'ok' : f.family === 'Perceptual' ? 'warn' : 'brand'}>{f.label}</Badge>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-line pt-5">
        <Button variant="primary" onClick={onSample}>
          <FlaskConical aria-hidden="true" className="h-4 w-4" /> Explore a sample analysis
        </Button>
        {needsKey && (
          <Button onClick={onOpenSettings}>
            <KeyRound aria-hidden="true" className="h-4 w-4" /> Add your API key
          </Button>
        )}
      </div>
      <p className="text-sm text-muted">
        The sample uses a built-in demo dashboard and hand-written findings, so you can explore the interface without a key. It is not a
        Claude result.
      </p>
    </Card>
  );
}

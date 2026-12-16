/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { FRAMEWORKS } from '../constants/frameworks.js';
import { Badge } from './ui.jsx';

export default function FrameworkPicker({ selected, onChange, disabled }) {
  const toggle = (id) => {
    const next = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
    if (next.length) onChange(FRAMEWORKS.filter((f) => next.includes(f.id)).map((f) => f.id));
  };

  return (
    <fieldset disabled={disabled} className="border-0 p-0">
      <legend className="mb-1 text-base font-semibold text-ink">Frameworks to score</legend>
      <p className="mb-3 text-sm text-muted">{selected.length} of {FRAMEWORKS.length} selected. At least one is required.</p>
      <ul className="space-y-2">
        {FRAMEWORKS.map((f) => {
          const checked = selected.includes(f.id);
          const isLast = checked && selected.length === 1;
          return (
            <li key={f.id}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-line bg-canvas p-3 has-[:checked]:border-brand has-[:checked]:bg-brand-soft">
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isLast}
                  onChange={() => toggle(f.id)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[var(--c-brand)]"
                />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ink">{f.label}</span>
                    <Badge>{f.family}</Badge>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">{f.principle}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

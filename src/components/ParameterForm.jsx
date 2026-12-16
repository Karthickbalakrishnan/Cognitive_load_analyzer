/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { ChevronDown } from 'lucide-react';
import { AUDIENCES, CONTEXTS, DEVICES, GOALS } from '../constants/options.js';

function SelectField({ id, label, value, onChange, options, help }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={help ? `${id}-help` : undefined}
          className="min-h-11 w-full appearance-none rounded-md border border-strong bg-surface py-2 pl-3 pr-9 text-sm text-ink"
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>
      {help && (
        <p id={`${id}-help`} className="mt-1 text-sm text-muted">
          {help}
        </p>
      )}
    </div>
  );
}

const contextOptions = CONTEXTS.map((c) => ({ id: c, label: c }));

export default function ParameterForm({ params, onChange, disabled }) {
  const set = (key) => (value) => onChange({ ...params, [key]: value });
  const audience = AUDIENCES.find((a) => a.id === params.audience);
  const goal = GOALS.find((g) => g.id === params.goal);

  return (
    <fieldset disabled={disabled} className="space-y-4 border-0 p-0">
      <legend className="mb-3 text-base font-semibold text-ink">Audit parameters</legend>
      <SelectField id="param-context" label="Interface type" value={params.context} onChange={set('context')} options={contextOptions} />
      <SelectField id="param-audience" label="Audience" value={params.audience} onChange={set('audience')} options={AUDIENCES} help={audience?.guidance} />
      <SelectField id="param-goal" label="Goal" value={params.goal} onChange={set('goal')} options={GOALS} help={goal?.guidance} />
      <SelectField id="param-device" label="Device" value={params.device} onChange={set('device')} options={DEVICES} help="Used to convert the screenshot into real pixel sizes for target-size checks." />
    </fieldset>
  );
}

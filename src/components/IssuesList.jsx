/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useState } from 'react';
import { ChevronDown, CircleCheck } from 'lucide-react';
import { getFramework } from '../constants/frameworks.js';
import { Badge, Card, SectionHeading } from './ui.jsx';
import { SEVERITY, cx } from './uiTokens.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'critical', label: 'Critical' },
  { id: 'major', label: 'Major' },
  { id: 'minor', label: 'Minor' },
];

export default function IssuesList({ issues, selectedId, onSelect, onToggle }) {
  const [filter, setFilter] = useState('all');
  const visible = filter === 'all' ? issues : issues.filter((i) => i.severity === filter);
  const reviewed = issues.filter((i) => i.acknowledged).length;

  return (
    <Card aria-labelledby="issues-title">
      <SectionHeading id="issues-title" hint={issues.length ? `${reviewed} of ${issues.length} reviewed` : undefined}>
        Issues and fixes
      </SectionHeading>

      {issues.length === 0 ? (
        <p className="text-base text-muted">No issues were reported for the frameworks you selected.</p>
      ) : (
        <>
          <div role="group" aria-label="Filter issues by severity" className="no-print mb-3 flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const count = f.id === 'all' ? issues.length : issues.filter((i) => i.severity === f.id).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={cx(
                    'min-h-9 rounded-full border px-3 text-sm font-semibold',
                    filter === f.id ? 'border-brand bg-brand text-on-brand' : 'border-strong bg-surface text-ink hover:bg-sunken',
                  )}
                >
                  {f.label} ({count})
                </button>
              );
            })}
          </div>

          <ul className="space-y-2">
            {visible.map((issue) => {
              const sev = SEVERITY[issue.severity];
              const open = issue.id === selectedId;
              return (
                <li
                  key={issue.id}
                  id={`issue-${issue.id}`}
                  className={cx('print-avoid rounded-lg border bg-canvas', open ? 'border-brand' : 'border-line')}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(open ? null : issue.id)}
                    aria-expanded={open}
                    aria-controls={`issue-body-${issue.id}`}
                    className="flex min-h-12 w-full items-start gap-3 p-3 text-left"
                  >
                    <span
                      className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold', issue.acknowledged ? 'bg-ok text-on-brand' : sev.pin)}
                      aria-hidden="true"
                    >
                      {issue.n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold text-ink">{issue.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2">
                        <Badge tone={sev.tone}>
                          <sev.Icon aria-hidden="true" className="h-3.5 w-3.5" /> {sev.label}
                        </Badge>
                        <Badge>{getFramework(issue.framework)?.short ?? issue.framework}</Badge>
                        {issue.acknowledged && (
                          <Badge tone="ok">
                            <CircleCheck aria-hidden="true" className="h-3.5 w-3.5" /> Reviewed
                          </Badge>
                        )}
                      </span>
                    </span>
                    <ChevronDown aria-hidden="true" className={cx('mt-1 h-5 w-5 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
                  </button>

                  <div id={`issue-body-${issue.id}`} hidden={!open} className="space-y-3 border-t border-line p-3 pl-13 text-sm text-ink print:block!">
                    <p>{issue.description}</p>
                    {issue.evidence && (
                      <p>
                        <span className="font-semibold">Evidence: </span>
                        {issue.evidence}
                      </p>
                    )}
                    <p className="rounded-md bg-ok-bg p-3 text-ok-ink">
                      <span className="font-semibold">Recommended fix: </span>
                      {issue.recommendation}
                    </p>
                    <label className="no-print flex min-h-9 items-center gap-2 font-semibold">
                      <input
                        type="checkbox"
                        checked={issue.acknowledged}
                        onChange={() => onToggle(issue.id)}
                        className="h-4 w-4 accent-[var(--c-brand)]"
                      />
                      Mark as reviewed
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Card>
  );
}

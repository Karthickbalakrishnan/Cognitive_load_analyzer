/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useState } from 'react';
import { History, Trash2 } from 'lucide-react';
import { Badge, Button } from './ui.jsx';
import { cx, toneForScore } from './uiTokens.js';

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function HistoryList({ items, selectedId, onOpen, onDelete, onClear }) {
  const [confirming, setConfirming] = useState(false);

  if (!items.length) {
    return (
      <div className="rounded-lg border border-dashed border-strong p-6 text-center">
        <History aria-hidden="true" className="mx-auto mb-2 h-8 w-8 text-muted" />
        <p className="text-base font-semibold text-ink">No saved analyses yet</p>
        <p className="mt-1 text-sm text-muted">Each analysis you run is saved in this browser so you can reopen it later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {items.map((entry) => (
          <li
            key={entry.id}
            className={cx(
              'flex items-stretch gap-2 rounded-lg border bg-canvas p-2',
              selectedId === entry.id ? 'border-brand bg-brand-soft' : 'border-line',
            )}
          >
            <button
              type="button"
              onClick={() => onOpen(entry)}
              aria-current={selectedId === entry.id ? 'true' : undefined}
              className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-md text-left"
            >
              {entry.thumbnail ? (
                <img src={entry.thumbnail} alt="" className="h-12 w-16 shrink-0 rounded border border-line object-cover object-top" />
              ) : (
                <span className="h-12 w-16 shrink-0 rounded border border-line bg-sunken" aria-hidden="true" />
              )}
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink">{entry.name}</span>
                <span className="block text-sm text-muted">{formatDate(entry.createdAt)}</span>
                <Badge tone={toneForScore(entry.overall.score)}>
                  {entry.overall.score}/100 · {entry.overall.grade}
                </Badge>
              </span>
            </button>
            <Button size="sm" variant="ghost" onClick={() => onDelete(entry.id)} aria-label={`Delete ${entry.name}`} className="self-center">
              <Trash2 aria-hidden="true" className="h-4 w-4" />
            </Button>
          </li>
        ))}
      </ul>

      {confirming ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm clearing history">
          <span className="text-sm text-ink">Delete all {items.length} saved analyses?</span>
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              onClear();
              setConfirming(false);
            }}
          >
            Delete all
          </Button>
          <Button size="sm" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </div>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
          Clear all history
        </Button>
      )}
    </div>
  );
}

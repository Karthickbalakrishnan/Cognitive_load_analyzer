/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useRef } from 'react';
import { History, LoaderCircle, Play, Square, UploadCloud } from 'lucide-react';
import FrameworkPicker from './FrameworkPicker.jsx';
import HistoryList from './HistoryList.jsx';
import ParameterForm from './ParameterForm.jsx';
import UploadZone from './UploadZone.jsx';
import { Button, Card } from './ui.jsx';
import { cx } from './uiTokens.js';

const TABS = [
  { id: 'analyze', label: 'New analysis', Icon: UploadCloud },
  { id: 'history', label: 'History', Icon: History },
];

export default function SetupPanel({
  tab,
  onTab,
  image,
  imageError,
  onFile,
  onClearImage,
  params,
  onParams,
  running,
  canRun,
  runHint,
  onRun,
  onCancel,
  history,
  selectedHistoryId,
  onOpenHistory,
  onDeleteHistory,
  onClearHistory,
}) {
  const tabRefs = useRef({});

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = TABS[(TABS.findIndex((t) => t.id === tab) + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length];
    onTab(next.id);
    tabRefs.current[next.id]?.focus();
  };

  return (
    <Card as="div" className="p-0 sm:p-0">
      <div role="tablist" aria-label="Setup" onKeyDown={onKeyDown} className="flex border-b border-line">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              role="tab"
              id={`tab-${id}`}
              type="button"
              aria-selected={active}
              aria-controls={`panel-${id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => onTab(id)}
              className={cx(
                'flex min-h-12 flex-1 items-center justify-center gap-2 border-b-2 px-3 text-sm font-semibold transition-colors',
                active ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink',
              )}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              {label}
              {id === 'history' && <span className="rounded-full bg-sunken px-2 text-xs text-ink">{history.length}</span>}
            </button>
          );
        })}
      </div>

      {tab === 'analyze' ? (
        <div role="tabpanel" id="panel-analyze" aria-labelledby="tab-analyze" className="space-y-6 p-4 sm:p-5">
          <UploadZone image={image} error={imageError} onFile={onFile} onClear={onClearImage} disabled={running} />
          <ParameterForm params={params} onChange={onParams} disabled={running} />
          <FrameworkPicker selected={params.frameworks} onChange={(frameworks) => onParams({ ...params, frameworks })} disabled={running} />

          <div className="space-y-2 border-t border-line pt-4">
            {running ? (
              <Button className="w-full" onClick={onCancel}>
                <Square aria-hidden="true" className="h-4 w-4" /> Cancel analysis
              </Button>
            ) : (
              <Button variant="primary" className="w-full" onClick={onRun} disabled={!canRun} aria-describedby="run-hint">
                <Play aria-hidden="true" className="h-4 w-4" /> Analyze interface
              </Button>
            )}
            <p id="run-hint" className="text-sm text-muted" aria-live="polite">
              {running ? (
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> Analysis in progress…
                </span>
              ) : (
                runHint
              )}
            </p>
          </div>
        </div>
      ) : (
        <div role="tabpanel" id="panel-history" aria-labelledby="tab-history" className="p-4 sm:p-5">
          <HistoryList items={history} selectedId={selectedHistoryId} onOpen={onOpenHistory} onDelete={onDeleteHistory} onClear={onClearHistory} />
        </div>
      )}
    </Card>
  );
}

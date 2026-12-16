/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { Check, Download, FileJson, FileText, Printer } from 'lucide-react';
import { AUDIENCES, DEVICES, GOALS, byId } from '../constants/options.js';
import ScoreRing from './ScoreRing.jsx';
import { Badge, Button, Card } from './ui.jsx';

export default function ResultHeader({ result, onExportJson, onExportMarkdown, onPrint }) {
  const { overall, params, summary, usage } = result;
  const meta = [
    params.context,
    byId(AUDIENCES, params.audience).label,
    byId(GOALS, params.goal).label,
    byId(DEVICES, params.device).label.split(' (')[0],
  ];

  return (
    <Card aria-labelledby="result-title" className="print-avoid">
      <div className="flex flex-col gap-5 md:flex-row md:items-start">
        <ScoreRing score={overall.score} tone={overall.tone} />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="result-title" className="text-xl font-semibold text-ink">
              {result.name}
            </h2>
            <Badge tone={overall.tone}>{overall.grade}</Badge>
            <Badge>Cognitive load: {overall.load.toLowerCase()}</Badge>
            {result.sample && <Badge tone="warn">Sample data, not a Claude result</Badge>}
          </div>
          <p className="text-sm text-muted">{meta.join(' · ')}</p>
          <p className="text-base text-ink">{summary.executive || summary.interface}</p>

          {summary.strengths.length > 0 && (
            <div>
              <h3 className="mb-1 text-sm font-semibold text-ink">What works well</h3>
              <ul className="space-y-1">
                {summary.strengths.map((s) => (
                  <li key={s} className="flex gap-2 text-sm text-ink">
                    <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="no-print flex flex-wrap gap-2 md:w-44 md:flex-col">
          <Button size="sm" onClick={onExportMarkdown}>
            <FileText aria-hidden="true" className="h-4 w-4" /> Markdown report
          </Button>
          <Button size="sm" onClick={onExportJson}>
            <FileJson aria-hidden="true" className="h-4 w-4" /> JSON data
          </Button>
          <Button size="sm" onClick={onPrint}>
            <Printer aria-hidden="true" className="h-4 w-4" /> Print / PDF
          </Button>
        </div>
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          <Download aria-hidden="true" className="h-4 w-4" />
          {new Date(result.createdAt).toLocaleString()}
        </span>
        {usage?.model && <span>Model: {usage.model}</span>}
        {usage && <span>{usage.inputTokens.toLocaleString()} in / {usage.outputTokens.toLocaleString()} out tokens</span>}
        {usage?.ms && <span>{(usage.ms / 1000).toFixed(1)} s</span>}
      </p>
    </Card>
  );
}

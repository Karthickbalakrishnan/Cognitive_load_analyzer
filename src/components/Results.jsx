/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useState } from 'react';
import ContrastTable from './ContrastTable.jsx';
import FrameworkSection from './FrameworkSection.jsx';
import IssuesList from './IssuesList.jsx';
import MetricsStrip from './MetricsStrip.jsx';
import ResultHeader from './ResultHeader.jsx';
import ScreenshotViewer from './ScreenshotViewer.jsx';
import { downloadText, safeFilename, toJson, toMarkdown } from '../utils/report.js';

/** Everything shown for one finished analysis. Remounted per result (key) so selection resets. */
export default function Results({ result, imageUrl, onToggleIssue }) {
  const [selectedId, setSelectedId] = useState(null);

  const select = (id) => {
    setSelectedId(id);
    if (id) {
      const el = document.getElementById(`issue-${id}`);
      const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="fade-up space-y-5 print-full">
      <ResultHeader
        result={result}
        onExportMarkdown={() => downloadText(safeFilename(result.name, 'md'), toMarkdown(result), 'text/markdown')}
        onExportJson={() => downloadText(safeFilename(result.name, 'json'), toJson(result), 'application/json')}
        onPrint={() => window.print()}
      />
      <MetricsStrip metrics={result.metrics} />
      <FrameworkSection frameworks={result.frameworks} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] print-full">
        <ScreenshotViewer
          imageUrl={imageUrl}
          width={result.image.width}
          height={result.image.height}
          issues={result.issues}
          selectedId={selectedId}
          onSelect={select}
        />
        <IssuesList issues={result.issues} selectedId={selectedId} onSelect={select} onToggle={onToggleIssue} />
      </div>

      <ContrastTable rows={result.contrast} />

      <p className="px-1 text-sm text-muted">
        CogniScan gives AI-assisted estimates from a single static screenshot. Scores blend Claude's rubric judgement with calculations
        done in code (Hick, Miller, Fitts and WCAG contrast). Treat them as a prioritised review aid and confirm important findings with
        usability testing and assistive-technology checks.
      </p>
    </div>
  );
}

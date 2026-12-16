/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useMemo, useState } from 'react';
import { layoutPins } from '../utils/pins.js';
import { Card, SectionHeading } from './ui.jsx';
import { SEVERITY, cx } from './uiTokens.js';

/**
 * The screenshot with numbered issue markers. Markers are placed from the bounding boxes Claude
 * returned (percentages of the image), so they sit on the real elements and scale with the image.
 */
export default function ScreenshotViewer({ imageUrl, width, height, issues, selectedId, onSelect }) {
  const [showPins, setShowPins] = useState(true);
  const [showBoxes, setShowBoxes] = useState(false);

  const located = issues.filter((i) => i.bbox);
  const pins = useMemo(() => Object.fromEntries(layoutPins(issues).map((p) => [p.id, p])), [issues]);
  const unlocated = issues.length - located.length;
  const aspect = width && height ? width / height : 16 / 10;

  return (
    <Card aria-labelledby="viewer-title" className="print-avoid">
      <SectionHeading id="viewer-title" hint="Select a marker to read the issue">
        Annotated screenshot
      </SectionHeading>

      <div className="no-print mb-3 flex flex-wrap gap-x-5 gap-y-1">
        <label className="flex min-h-9 items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={showPins} onChange={(e) => setShowPins(e.target.checked)} className="h-4 w-4 accent-[var(--c-brand)]" />
          Show markers
        </label>
        <label className="flex min-h-9 items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={showBoxes} onChange={(e) => setShowBoxes(e.target.checked)} className="h-4 w-4 accent-[var(--c-brand)]" />
          Outline all issue areas
        </label>
      </div>

      <figure>
        <div className="mx-auto" style={{ maxWidth: `min(100%, calc(72vh * ${aspect}))` }}>
          <div className="relative w-full overflow-hidden rounded-md border border-line bg-sunken" style={{ aspectRatio: `${width} / ${height}` }}>
            <img
              src={imageUrl}
              alt="The screenshot under audit, with numbered markers on each reported issue"
              className="absolute inset-0 h-full w-full select-none"
              draggable={false}
            />

            {located.map((issue) => {
              const selected = issue.id === selectedId;
              if (!selected && !showBoxes) return null;
              const { x, y, w, h } = issue.bbox;
              return (
                <div
                  key={`box-${issue.id}`}
                  aria-hidden="true"
                  className={cx('pointer-events-none absolute rounded-sm border-2', selected ? 'border-brand bg-brand/10' : 'border-dashed border-warn')}
                  style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
                />
              );
            })}

            {showPins &&
              located.map((issue) => {
                const selected = issue.id === selectedId;
                const sev = SEVERITY[issue.severity];
                return (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => onSelect(issue.id)}
                    aria-pressed={selected}
                    aria-label={`Issue ${issue.n}: ${issue.title}. ${sev.label}${issue.acknowledged ? ', reviewed' : ''}`}
                    className={cx(
                      'absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-sm font-bold shadow-md ring-2 ring-surface transition-transform hover:scale-110',
                      issue.acknowledged ? 'bg-ok text-on-brand' : sev.pin,
                      selected && 'z-10 scale-125 ring-4 ring-brand',
                    )}
                    style={{ left: `${pins[issue.id].x}%`, top: `${pins[issue.id].y}%` }}
                  >
                    {issue.n}
                  </button>
                );
              })}
          </div>
        </div>

        <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          {Object.entries(SEVERITY).map(([key, { label, Icon }]) => (
            <span key={key} className="inline-flex items-center gap-1">
              <Icon aria-hidden="true" className="h-4 w-4" /> {label}
            </span>
          ))}
          <span>Green marker = reviewed</span>
          {unlocated > 0 && <span>{unlocated} issue{unlocated > 1 ? 's' : ''} without a location are listed only</span>}
        </figcaption>
      </figure>
    </Card>
  );
}

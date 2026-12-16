/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { Badge, Card, SectionHeading } from './ui.jsx';

const SIZE_LABEL = { normal: 'Normal text', large: 'Large text', ui_component: 'UI component' };

function Swatch({ hex }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded border border-strong" style={{ background: hex }} />
      <span className="font-mono text-sm">{hex}</span>
    </span>
  );
}

export default function ContrastTable({ rows }) {
  return (
    <Card aria-labelledby="contrast-title" className="print-avoid">
      <SectionHeading id="contrast-title" hint="WCAG 2.1: 4.5:1 normal text, 3:1 large text and UI components">
        Colour contrast
      </SectionHeading>

      {rows.length === 0 ? (
        <p className="text-base text-muted">Claude did not return any readable text regions to measure.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
            <caption className="sr-only">Measured contrast ratios for sampled elements, with pass or fail against WCAG 2.1 AA</caption>
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2 pr-3 font-semibold">Element</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Text</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Background</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Ratio</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Result</th>
                <th scope="col" className="py-2 font-semibold">Suggested fix</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line align-top last:border-0">
                  <th scope="row" className="py-3 pr-3 font-semibold text-ink">
                    {row.element}
                    <span className="block text-sm font-normal text-muted">{SIZE_LABEL[row.textSize]}</span>
                    <span className="block text-sm font-normal text-muted">
                      {row.source === 'pixels' ? 'Measured from pixels' : 'Estimated from the AI reading'}
                    </span>
                  </th>
                  <td className="py-3 pr-3"><Swatch hex={row.foreground} /></td>
                  <td className="py-3 pr-3"><Swatch hex={row.background} /></td>
                  <td className="py-3 pr-3">
                    <span className="font-mono font-semibold text-ink">{row.ratio.toFixed(2)}:1</span>
                    <span className="block text-sm text-muted">needs {row.required}:1</span>
                  </td>
                  <td className="py-3 pr-3">
                    <Badge tone={row.level === 'AAA' ? 'ok' : row.pass ? 'ok' : 'crit'}>
                      {row.pass ? `Pass ${row.level}` : 'Fail AA'}
                    </Badge>
                  </td>
                  <td className="py-3">
                    {row.suggestion ? (
                      <Swatch hex={row.suggestion.foreground} />
                    ) : (
                      <span className="text-muted">No change needed</span>
                    )}
                    {row.suggestion && <span className="block text-sm text-muted">on {row.background} reaches {row.suggestion.target}:1</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

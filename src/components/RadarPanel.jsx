/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from 'recharts';

/** Split into its own file so the charting library loads only when results are first shown. */
export default function RadarPanel({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} outerRadius="68%" accessibilityLayer={false}>
        <PolarGrid stroke="var(--c-line-strong)" strokeOpacity={0.5} />
        <PolarAngleAxis dataKey="label" tick={{ fill: 'var(--c-ink)', fontSize: 12 }} />
        <Radar dataKey="score" stroke="var(--c-brand)" strokeWidth={2} fill="var(--c-brand)" fillOpacity={0.25} isAnimationActive={false} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

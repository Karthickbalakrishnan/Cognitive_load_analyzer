/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { DEFAULT_PARAMS } from '../constants/options.js';
import { buildResult } from './analysisEngine.js';

/**
 * A built-in demo so the app is explorable without an API key.
 * The screenshot is a synthetic dashboard drawn as SVG, and the "model output" below is hand-written to
 * match it. It runs through the same buildResult() as a real analysis, but it is NOT produced by Claude,
 * and the UI labels it clearly as sample data.
 */

const FILTERS = [
  'Region', 'Country', 'City', 'Channel', 'Segment', 'Product line', 'SKU', 'Campaign',
  'Source', 'Medium', 'Device', 'Browser', 'Plan tier', 'Contract length', 'Sales rep', 'Team',
  'Quarter', 'Month', 'Week', 'Currency', 'Discount band', 'Payment method', 'Churn risk', 'Lifecycle stage',
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const BAR_HEIGHTS = [90, 110, 105, 130, 150, 140, 165, 170, 160, 185, 200, 215];

function buildSvg() {
  const filterRows = FILTERS.map((label, i) => {
    const y = 120 + i * 22;
    return `<rect x="24" y="${y - 10}" width="12" height="12" fill="#FFFFFF" stroke="#A5B2C6"/><text x="44" y="${y}" font-size="11" fill="#A5B2C6">${label}</text>`;
  }).join('');
  const bars = BAR_HEIGHTS.map((h, i) => {
    const x = 360 + i * 58;
    return `<rect x="${x}" y="${500 - h}" width="36" height="${h}" fill="#B3D4FF"/><text x="${x + 6}" y="522" font-size="10" fill="#C1C7D0">${MONTHS[i]}</text>`;
  }).join('');
  const kpis = [['Total revenue', '$4.82M'], ['Net new MRR', '$312K'], ['Churn rate', '2.7%']]
    .map(([label, value], i) => {
      const x = 330 + i * 260;
      return `<rect x="${x}" y="130" width="240" height="90" fill="#FFFFFF" stroke="#DFE1E6"/><text x="${x + 16}" y="158" font-size="12" fill="#6B778C">${label}</text><text x="${x + 16}" y="200" font-size="28" font-weight="700" fill="#172B4D">${value}</text>`;
    })
    .join('');
  const rows = [['North America', '$2.10M', '+4.2%', '43%'], ['EMEA', '$1.31M', '+1.9%', '27%'], ['APAC', '$0.92M', '+7.8%', '19%'], ['LATAM', '$0.49M', '-0.6%', '11%']]
    .map((r, i) => r.map((cell, c) => `<text x="${346 + c * 180}" y="${615 + i * 30}" font-size="12" fill="#42526E">${cell}</text>`).join(''))
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750" font-family="Helvetica, Arial, sans-serif">
<rect width="1200" height="750" fill="#FFFFFF"/>
<rect width="1200" height="56" fill="#0B2A5B"/>
<text x="24" y="35" font-size="18" font-weight="700" fill="#FFFFFF">Revenue Console</text>
<text x="240" y="34" font-size="14" fill="#FFFFFF">Overview</text>
<text x="340" y="34" font-size="14" fill="#5C7399">Reports</text>
<text x="430" y="34" font-size="14" fill="#5C7399">Segments</text>
<text x="535" y="34" font-size="14" fill="#5C7399">Forecast</text>
<text x="630" y="34" font-size="14" fill="#5C7399">Settings</text>
<rect y="56" width="300" height="694" fill="#F4F5F7"/>
<text x="24" y="86" font-size="14" font-weight="700" fill="#172B4D">Filters</text>
${filterRows}
<text x="330" y="106" font-size="22" font-weight="700" fill="#172B4D">Quarterly revenue</text>
<rect x="1010" y="84" width="80" height="24" rx="3" fill="#0052CC"/>
<text x="1030" y="100" font-size="11" fill="#FFFFFF">Export</text>
${kpis}
<rect x="330" y="240" width="760" height="300" fill="#FFFFFF" stroke="#DFE1E6"/>
${bars}
<rect x="330" y="560" width="760" height="170" fill="#FFFFFF" stroke="#DFE1E6"/>
<text x="346" y="585" font-size="12" font-weight="700" fill="#172B4D">Region</text>
<text x="526" y="585" font-size="12" font-weight="700" fill="#172B4D">Revenue</text>
<text x="706" y="585" font-size="12" font-weight="700" fill="#172B4D">QoQ</text>
<text x="886" y="585" font-size="12" font-weight="700" fill="#172B4D">Share</text>
${rows}
</svg>`;
}

export const SAMPLE_IMAGE = { width: 1200, height: 750 };
export const SAMPLE_IMAGE_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildSvg())}`;

const box = (x, y, w, h) => ({ x, y, w, h });

/** Stand-in for Claude's tool output, in exactly the schema the live API returns. */
const SAMPLE_RAW = {
  interface_summary:
    'A revenue analytics dashboard with a long filter sidebar, three KPI cards, a monthly revenue chart and a regional table.',
  executive_summary:
    'The content hierarchy of the main area is clear, but the 24-item filter column creates heavy choice overload and a lot of unstructured scanning. Several text colours (filter labels, inactive tabs, chart axes) fall well below WCAG AA, and the key Export action and filter checkboxes are small targets. Grouping the filters and lifting contrast would deliver the biggest gains.',
  strengths: [
    'KPI cards use large, high-contrast values that read at a glance.',
    'The main area has a consistent card pattern with clear separation between KPIs, chart and table.',
  ],
  frameworks: [
    { id: 'cognitive_load', score: 52, confidence: 'medium', evidence: ['24 filter labels compete with the KPIs and chart.', 'Chart has no legend or value labels, so values must be inferred from bar height.'], rationale: 'Extraneous load is driven by the dense filter column and the unlabeled chart.' },
    { id: 'millers_law', score: 38, confidence: 'high', evidence: ['Filter sidebar presents 24 items as one flat list.', 'About eleven separate regions are visible at once.'], rationale: 'The sidebar alone exceeds the 7 ± 2 guideline and has no chunking headings.' },
    { id: 'hicks_law', score: 34, confidence: 'high', evidence: ['24 filters are visible simultaneously with identical weight.', 'No defaults, search, or "more filters" disclosure is visible.'], rationale: 'A flat set of 24 choices should be reduced through grouping and progressive disclosure.' },
    { id: 'fitts_law', score: 49, confidence: 'medium', evidence: ['The Export button is about 80 × 24 px in the screenshot.', 'Filter checkboxes are about 12 px square and 22 px apart.'], rationale: 'Primary action and checkboxes are small relative to the recommended target size.' },
    { id: 'gestalt', score: 58, confidence: 'medium', evidence: ['KPI cards, chart and table sit in distinct bordered regions.', 'The sidebar rows are all evenly spaced with no sub-grouping.'], rationale: 'The main area groups well through common region; the sidebar does not.' },
    { id: 'wcag', score: 41, confidence: 'high', evidence: ['Filter labels are light grey on a light grey panel.', 'Chart axis labels are very pale on white.', 'Inactive navigation tabs are muted blue on navy.'], rationale: 'Multiple text elements are far below the 4.5:1 AA requirement for normal text.' },
  ],
  metrics: {
    visible_groups: 11,
    decision_groups: [
      { label: 'Filter checklist', choices: 24, bbox: box(0, 12.8, 25, 72.5) },
      { label: 'Top navigation', choices: 5, bbox: box(20, 2.4, 40, 3.5) },
    ],
    targets: [
      { label: 'Export button', kind: 'button', primary: true, bbox: box(84.17, 11.2, 6.67, 3.2) },
      { label: 'Filter checkbox', kind: 'checkbox', primary: false, bbox: box(2, 14.7, 1, 1.6) },
      { label: 'Reports tab', kind: 'tab', primary: false, bbox: box(28.3, 2.7, 5.8, 3) },
    ],
  },
  contrast_samples: [
    { element: 'Brand title', text_size: 'normal', bbox: box(2, 2.4, 11.7, 3.2), foreground_hex: '#FFFFFF', background_hex: '#0B2A5B' },
    { element: 'Inactive navigation tabs', text_size: 'normal', bbox: box(28.3, 2.7, 29.2, 3), foreground_hex: '#5C7399', background_hex: '#0B2A5B' },
    { element: 'Sidebar filter labels', text_size: 'normal', bbox: box(3.3, 14.7, 11.7, 25.3), foreground_hex: '#A5B2C6', background_hex: '#F4F5F7' },
    { element: 'KPI card labels', text_size: 'normal', bbox: box(28.8, 19.5, 8, 2.2), foreground_hex: '#6B778C', background_hex: '#FFFFFF' },
    { element: 'Chart axis labels', text_size: 'normal', bbox: box(30, 68.3, 58.3, 2.2), foreground_hex: '#C1C7D0', background_hex: '#FFFFFF' },
    { element: 'Export button label', text_size: 'normal', bbox: box(85.7, 11.9, 3.5, 1.8), foreground_hex: '#FFFFFF', background_hex: '#0052CC' },
    { element: 'Filter checkbox outline', text_size: 'ui_component', bbox: box(2, 14.7, 1, 1.6), foreground_hex: '#A5B2C6', background_hex: '#F4F5F7' },
  ],
  issues: [
    {
      title: 'Flat list of 24 filters causes choice overload',
      framework: 'hicks_law',
      severity: 'critical',
      bbox: box(0, 12.8, 25, 72.5),
      description: 'Expert users must scan 24 equally weighted checkboxes to find the filter they need, which slows every analysis task.',
      evidence: 'The sidebar lists Region through Lifecycle stage in one uninterrupted column with no headings, search or collapse.',
      recommendation: 'Group filters into 4–5 labelled, collapsible sections, show the 5 most-used first, and add a "Search filters" field.',
    },
    {
      title: 'Filter labels are nearly illegible',
      framework: 'wcag',
      severity: 'critical',
      bbox: box(3.3, 14.7, 11.7, 25.3),
      description: 'Light grey 11 px text on a light grey panel fails the AA text contrast requirement and is hard to read for anyone with reduced vision.',
      evidence: 'Labels appear as pale grey on a #F4F5F7-style background at roughly 11 px.',
      recommendation: 'Use a darker text colour of at least 4.5:1 against the panel and raise the label size to 14 px.',
    },
    {
      title: 'Inactive navigation tabs fail contrast',
      framework: 'wcag',
      severity: 'major',
      bbox: box(28.3, 2.7, 29.2, 3),
      description: 'Muted blue tab labels on the navy bar are hard to read, making secondary sections feel disabled.',
      evidence: 'Reports, Segments, Forecast and Settings render in a dim blue-grey against dark navy.',
      recommendation: 'Lighten inactive tab text to reach at least 4.5:1 and signal the active tab with weight or underline rather than colour alone.',
    },
    {
      title: 'Export action and checkboxes are undersized',
      framework: 'fitts_law',
      severity: 'major',
      bbox: box(84.17, 11.2, 6.67, 3.2),
      description: 'The main action is a small button and the 12 px checkboxes are tightly stacked, raising mis-click risk and acquisition time.',
      evidence: 'Export measures about 80 × 24 px; checkboxes are about 12 px square.',
      recommendation: 'Enlarge Export to at least 32 px high, make each filter row a full-width clickable target, and increase the checkbox size.',
    },
    {
      title: 'Chart values must be inferred from bar height',
      framework: 'cognitive_load',
      severity: 'major',
      bbox: box(27.5, 32, 63.3, 40),
      description: 'With pale axis labels and no value labels or legend, users must estimate revenue visually, adding unnecessary mental effort.',
      evidence: 'Bars carry no data labels and the month labels are very pale.',
      recommendation: 'Add direct value labels or a y-axis, darken axis text, and annotate the key trend.',
    },
    {
      title: 'Sidebar rows share identical spacing',
      framework: 'gestalt',
      severity: 'minor',
      bbox: box(0, 12.8, 25, 72.5),
      description: 'Because every row is spaced the same, related filters (e.g. geography, time) are not perceived as groups.',
      evidence: 'Region, Country and City sit at the same spacing as Currency and Payment method.',
      recommendation: 'Insert section headings and extra spacing between groups so proximity reflects meaning.',
    },
  ],
};

/** Build the sample result through the production pipeline. */
export function buildSampleResult(params = DEFAULT_PARAMS) {
  const sampleParams = { ...params, frameworks: [...DEFAULT_PARAMS.frameworks] };
  return buildResult({
    raw: SAMPLE_RAW,
    params: sampleParams,
    image: SAMPLE_IMAGE,
    pixels: null,
    meta: { name: 'Sample: revenue dashboard', sample: true },
  });
}

/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

/**
 * The six frameworks CogniScan scores every interface against.
 * One registry drives the prompt, the JSON schema, the UI and the scoring weights,
 * so adding or removing a framework is a single-file change.
 */
export const FRAMEWORKS = [
  {
    id: 'cognitive_load',
    label: 'Cognitive Load Theory',
    short: 'Cognitive load',
    family: 'Cognitive',
    weight: 1.5,
    principle: 'Working memory is limited; remove extraneous load so effort goes to the task.',
    focus:
      'Extraneous load: clutter, redundant or decorative elements, split attention (information that must be mentally combined), unclear hierarchy, jargon, and anything the user must remember rather than see.',
    high: 'Every element serves the task; hierarchy is obvious; nothing has to be held in memory.',
    low: 'Pervasive noise, competing focal points, or heavy memorisation and cross-referencing.',
  },
  {
    id: 'millers_law',
    label: "Miller's Law",
    short: "Miller's",
    family: 'Cognitive',
    weight: 1,
    principle: 'People hold roughly 7 ± 2 chunks in working memory.',
    focus:
      'How many separate groups or chunks compete for attention at once; whether long lists, menus, tables or forms are chunked into labelled sections.',
    high: 'About seven or fewer clearly labelled chunks; long content is broken into groups.',
    low: 'Fifteen or more ungrouped items, or dense walls of undifferentiated content.',
  },
  {
    id: 'hicks_law',
    label: "Hick's Law",
    short: "Hick's",
    family: 'Cognitive',
    weight: 1,
    principle: 'Decision time grows with the number and complexity of choices (T = b·log₂(n+1)).',
    focus:
      'Each decision point (menus, filters, calls to action, option sets): how many choices are shown at once, whether defaults, recommendations, progressive disclosure or a single dominant primary action reduce the choice set.',
    high: 'Small choice sets, a clear primary action, sensible defaults, advanced options tucked away.',
    low: 'Large flat option sets, several equally weighted calls to action, no defaults or disclosure.',
  },
  {
    id: 'fitts_law',
    label: "Fitts's Law",
    short: "Fitts's",
    family: 'Cognitive',
    weight: 1,
    principle: 'Time to hit a target grows with distance and shrinks with size (MT = a + b·log₂(D/W+1)).',
    focus:
      'Size and spacing of interactive targets, distance from where the pointer or thumb likely is, placement of the primary action, and risk of mis-taps on tightly packed targets.',
    high: 'Primary actions are large, close to the flow and generously spaced; touch targets ≥ 44 px.',
    low: 'Tiny or tightly packed targets, primary action small or far from the task.',
  },
  {
    id: 'gestalt',
    label: 'Gestalt Principles',
    short: 'Gestalt',
    family: 'Perceptual',
    weight: 1,
    principle: 'People perceive groups through proximity, similarity, common region, continuity and figure-ground.',
    focus:
      'Whether related items are visibly grouped (proximity, shared containers, alignment), whether similar things look similar and different things look different, and whether figure-ground separation is clear.',
    high: 'Related items cluster with consistent spacing; regions are clearly separated; alignment is strong.',
    low: 'Uniform spacing between unrelated items, inconsistent styling, weak or conflicting grouping cues.',
  },
  {
    id: 'wcag',
    label: 'WCAG 2.1 Accessibility',
    short: 'WCAG 2.1',
    family: 'Accessibility',
    weight: 1.5,
    principle: 'Content must be perceivable and operable by people with a wide range of abilities.',
    focus:
      'What is judgeable from a still image: text contrast (1.4.3), non-text contrast (1.4.11), text size and legibility, meaning conveyed by colour alone (1.4.1), target size (2.5.8), clear labelling, and visible structure.',
    high: 'Text and controls meet AA contrast, text is comfortably sized, colour is never the only signal.',
    low: 'Widespread low contrast, tiny text, colour-only status, unlabeled icon-only controls.',
  },
];

export const FRAMEWORK_IDS = FRAMEWORKS.map((f) => f.id);

export const getFramework = (id) => FRAMEWORKS.find((f) => f.id === id) ?? null;

export const SEVERITIES = ['critical', 'major', 'minor'];

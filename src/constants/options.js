/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { FRAMEWORK_IDS } from './frameworks.js';

export const CONTEXTS = [
  'Analytics dashboard',
  'Checkout / transactional flow',
  'Enterprise CRM / admin portal',
  'Emergency / control-room console',
  'Marketing landing page',
  'Mobile app screen',
  'Form or onboarding flow',
];

/** `expert` widens the tolerance of the Miller and Hick calculators. */
export const AUDIENCES = [
  {
    id: 'expert',
    label: 'Expert / power users',
    expert: true,
    guidance: 'Trained, frequent users who tolerate higher density and prefer speed over hand-holding.',
  },
  {
    id: 'general',
    label: 'General consumers',
    expert: false,
    guidance: 'Occasional users with average familiarity who expect conventional, uncluttered layouts.',
  },
  {
    id: 'novice',
    label: 'First-time / novice users',
    expert: false,
    guidance: 'Users with no prior knowledge of the product; penalise jargon, density and hidden functions.',
  },
  {
    id: 'low_vision',
    label: 'Older adults / low-vision users',
    expert: false,
    guidance: 'Users who need larger text, strong contrast and large targets; be strict on legibility.',
  },
];

/** `boosts` multiply a framework's weight in the overall score. */
export const GOALS = [
  {
    id: 'conversion',
    label: 'Increase conversion',
    boosts: { hicks_law: 1.3, fitts_law: 1.2 },
    guidance: 'The key outcome is users completing the primary action; weigh choice overload and CTA prominence.',
  },
  {
    id: 'speed',
    label: 'Minimise task time',
    boosts: { fitts_law: 1.3, millers_law: 1.2 },
    guidance: 'The key outcome is fast, repeatable task completion; weigh target ergonomics and scan efficiency.',
  },
  {
    id: 'errors',
    label: 'Reduce user errors',
    boosts: { cognitive_load: 1.3, gestalt: 1.2 },
    guidance: 'The key outcome is accuracy; weigh clarity, grouping and mis-tap risk.',
  },
  {
    id: 'learnability',
    label: 'Improve learnability',
    boosts: { millers_law: 1.2, gestalt: 1.2, cognitive_load: 1.2 },
    guidance: 'The key outcome is new users succeeding unaided; weigh chunking, grouping and clarity.',
  },
  {
    id: 'compliance',
    label: 'Meet accessibility compliance',
    boosts: { wcag: 1.8 },
    guidance: 'The key outcome is WCAG 2.1 AA conformance; be strict on contrast, size and colour-only cues.',
  },
];

/** `width` is the assumed CSS-pixel viewport width used to turn screenshot percentages into pixels. */
export const DEVICES = [
  { id: 'desktop', label: 'Desktop (≈1440 px wide)', width: 1440, minTarget: 32 },
  { id: 'tablet', label: 'Tablet (≈820 px wide)', width: 820, minTarget: 40 },
  { id: 'mobile', label: 'Mobile (≈390 px wide)', width: 390, minTarget: 44 },
];

export const MODELS = [
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 — balanced (default)' },
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 — most thorough' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 — fastest' },
];

export const DEFAULT_PARAMS = {
  context: CONTEXTS[0],
  audience: 'expert',
  goal: 'conversion',
  device: 'desktop',
  frameworks: [...FRAMEWORK_IDS],
};

export const DEFAULT_SETTINGS = {
  apiKey: '',
  remember: false,
  model: MODELS[0].id,
  baseUrl: 'https://api.anthropic.com',
};

export const byId = (list, id) => list.find((item) => item.id === id) ?? list[0];

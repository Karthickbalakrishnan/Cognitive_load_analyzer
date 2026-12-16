<!-- Copyright (c) 2026 Karthick Balakrishnan. Unauthorized copying, modification, distribution, or commercial use is prohibited. -->

# CogniScan: AI interface analyzer

Upload a UI screenshot. **Claude Vision** audits it, and CogniScan scores it against **six cognitive and accessibility frameworks**, pins numbered issues onto the image, measures WCAG contrast from the real pixels, and turns the findings into a reviewable checklist and report.

Live demo: https://karthickbalakrishnan.github.io/Cognitive_load_analyzer/ (use *Explore a sample analysis* to try it without an API key)

## The six frameworks

| Framework | Family | What is judged | Computed in code |
|---|---|---|---|
| Cognitive Load Theory | Cognitive | Extraneous load, split attention, hierarchy | – |
| Miller's Law | Cognitive | Chunking against 7 ± 2 | Group count → score |
| Hick's Law | Cognitive | Choice overload at each decision point | `T = b·log₂(n+1)` → time and score |
| Fitts's Law | Cognitive | Target size and distance | Real px sizes, `MT = a + b·log₂(D/W+1)` |
| Gestalt Principles | Perceptual | Proximity, similarity, common region | – |
| WCAG 2.1 | Accessibility | Contrast, text size, colour-only cues, target size | Contrast ratios from pixels |

Frameworks are defined once in `src/constants/frameworks.js`. Adding or removing one updates the prompt, JSON schema, UI and weights.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173/Cognitive_load_analyzer/
```

Open **Settings**, paste an Anthropic API key, then drop in a screenshot (or paste one with Ctrl/⌘+V).

```bash
npm run check        # lint + unit tests + production build
npm test             # unit tests only (Node's built-in runner, no extra dependencies)
npm run deploy       # build and publish to GitHub Pages (gh-pages)
```

### API key safety

This is a static site, so the key is used from the browser: it goes only to the API host in Settings and is kept in `sessionStorage` (cleared when the tab closes) unless you tick *Remember on this device*. Use a dedicated key with a low spend limit. For a shared or public deployment, set **Settings → Advanced → API base URL** to your own small backend that holds the key and forwards `POST /v1/messages`; no key is then needed in the browser and the browser-access header is not sent.

## How it works

```
screenshot ─► prepareImage        scale ≤ 1568 px, flatten to JPEG, keep raw pixels
          └─► RCTFR prompt        Role (system) + Context · Task · Format · Reasoning (user)
          └─► Claude Vision       forced tool call → schema-shaped JSON, not prose to parse
          └─► validate            clamp, trim, drop unknown frameworks, sort issues
          └─► measure             sample real pixel colours inside Claude's boxes → WCAG ratios
          └─► calculate           Miller · Hick · Fitts from Claude's counts and boxes
          └─► blend + grade       score = 50% Claude's rubric + 50% measured metric (where one exists)
          └─► UI / export         pins, radar, issues, contrast table, Markdown / JSON / print
```

### The RCTFR prompt (`src/services/prompt.js`)

| Letter | Section | Where | Purpose |
|---|---|---|---|
| **R** | Role | system prompt | Senior HCI researcher; evidence-only, calibrated, candid |
| **C** | Context | user message | Interface type, audience, goal, device, frameworks in scope, image size, and the limits of a static screenshot |
| **T** | Task | user message | Inventory → assess → measure → report, with count limits |
| **F** | Format | user message + tool schema | One `submit_audit` call; coordinates as % boxes; hex colours; enums built from the selected frameworks |
| **R** | Reasoning | user message | Per-framework rubric, scoring calibration, evidence rules, no fabricated precision, self-check before submit |

The image is sent before the text, as recommended for vision prompts. The tool schema is generated per run, so Claude can only return frameworks you selected.

### Why scores are blended

A language model is good at *seeing* (what is there, where, how many) and unreliable at arithmetic and exact colours. So Claude reports counts, boxes and a rubric score, and code does the maths. Where a measurable proxy exists, the final framework score is the mean of the two. Both numbers are shown on each card. If Claude's estimated colours disagree with the pixels in its own box by a large margin, the box probably missed and the model's colours are kept instead.

Overall score = weighted mean of framework scores. Weights come from the framework (Cognitive Load and WCAG 1.5, others 1.0) multiplied by the chosen **goal** (e.g. *Meet accessibility compliance* boosts WCAG ×1.8). Bands: 85+ Excellent, 70+ Good, 55+ Needs attention, below that Critical.

Constants (Hick `b = 0.155 s/bit`, Fitts `a = 0.1 s`, `b = 0.15 s/bit`) are illustrative textbook values, not measurements for your product.

## Project layout

```
src/
  App.jsx                    app shell and state
  constants/                 frameworks.js (six frameworks), options.js (contexts, audiences, goals, devices, models)
  services/                  prompt.js (RCTFR), visionApi.js, analysisEngine.js, sample.js
  utils/                     wcag.js, colorSampler.js, hciCalculators.js, scoring.js, validate.js,
                             pins.js, imageUtils.js, storage.js, report.js
  hooks/                     useAnalysis, useHistory, useSettings, useTheme
  components/                setup panel, results, screenshot viewer, issues, contrast table, settings dialog
  index.css                  design tokens (light and dark) and print styles
tests/                       46 unit tests, including a mocked end-to-end API run and a WCAG test of the app's own palette
```

## Design system

Atlassian-inspired tokens in CSS variables, light and dark, with a three-step type scale and no text below 12 px. `tests/tokens.test.js` checks every text/background pair in both themes against WCAG AA, so a palette change that breaks contrast fails the build. The app was also audited with axe-core in both themes with no violations. Keyboard operable throughout, visible focus, reduced-motion respected, print stylesheet for *Save as PDF*.

## Limitations

- One static screenshot: hover, focus, motion, flows and real user behaviour are not observed. Scores are review aids, not a replacement for usability testing or screen-reader checks.
- Bounding boxes are approximate. Contrast is measured from pixels only where the box lands on the element.
- History is stored in this browser (`localStorage`, newest 20, thumbnails only).

© 2026 Karthick Balakrishnan. All rights reserved.

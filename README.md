/*
Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, 
or commercial use is prohibited.
*/

# 🧠 CogniLoad - AI-Powered UX Cognitive Load Analyzer

> **Professional UX audit tool** that measures interface complexity, cognitive load, and accessibility compliance using advanced AI vision analysis and HCI principles.

**Live Demo:** https://karthickbalakrishnan.github.io/Cognitive_load_analyzer/

![React](https://img.shields.io/badge/React-19.2-blue?logo=react) ![Vite](https://img.shields.io/badge/Vite-8.1-purple?logo=vite) ![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-4.3-teal?logo=tailwindcss) ![Status](https://img.shields.io/badge/Status-Alpha-orange)

---

## 🎯 What is CogniLoad?

CogniLoad is an **intelligent UX cognitive load analyzer** that helps UX designers, researchers, and product teams:

✅ **Analyze UI complexity** from screenshots using AI vision  
✅ **Measure cognitive load** based on HCI principles (Miller's, Hick's, Fitts's Laws)  
✅ **Audit accessibility** with automatic WCAG 2.1 color contrast checking  
✅ **Identify usability issues** with actionable recommendations  
✅ **Track improvements** by comparing multiple design iterations  
✅ **Generate reports** for design review and stakeholder communication  

---

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/Karthickbalakrishnan/Cognitive_load_analyzer.git
cd Cognitive_load_analyzer

# Install dependencies
npm install

# Start development server
npm run dev
```

Open the printed URL (typically `http://localhost:5173/`) in your browser.

### Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🎨 User Interface Overview

### Main Sections

#### **1. Left Sidebar — Analysis Configuration**
- **Brand Header:** CogniLoad branding
- **Tab Selection:** 
  - `Analysis Input` — Upload new screenshots
  - `History Profile` — Access previous analyses
- **Audit Parameters:**
  - **Context:** Type of interface (Analytics Dashboard, Checkout Flow, CRM Portal)
  - **Audience:** Target users (Expert Users, General Consumers)
  - **Goal:** Primary objective (Revenue Filter, Minimize Input Delay)
- **Developer Credits:** Project information

#### **2. Main Content Area — Analysis Results**
- **Evaluation Result Card** — Status and current analysis index
- **Executive Summary** — Quick grade and overall assessment
- **Cognitive Heuristics Scores**
  - Overall Cognitive Load (Miller's Law)
  - Information Chunking (Gestalt Principles)
  - Decision Speed (Hick's Law)
- **Interaction Heuristics Canvas** — Image overlay with annotated issue pins
- **WCAG 2.1 Contrast Table** — Accessibility compliance matrix
- **Issues Checklist** — Actionable findings with acknowledgment tracking

---

## 🔬 Core Analysis Features

### 1. Cognitive Load Measurement
**Based on Multiple HCI Theories:**

| Principle | What It Measures | Good Score | Critical |
|-----------|------------------|-----------|----------|
| **Miller's Law** | Information chunking ability (7±2 items) | 6-7/10 | >8/10 |
| **Hick's Law** | Decision speed (log₂ of choices) | 6-7/10 | >8/10 |
| **Fitts's Law** | Target acquisition time (size × distance) | 7-8/10 | <5/10 |
| **Gestalt Principles** | Visual grouping & proximity | 7-8/10 | <5/10 |

**Example:**
```
Upload: Dashboard screenshot with 50 filters in sidebar
Analysis:
  • Miller's Law: 8.2/10 (Critical) — Exceeds 7±2 rule
  • Hick's Law: 9.1/10 (Critical) — Too many choices
  • Fitts's Law: 4.5/10 (Needs Attention) — Small filter buttons
  • Gestalt: 5.8/10 (Needs Attention) — Weak visual grouping

Recommendation: Reorganize filters into categories (max 7 per group)
```

### 2. WCAG 2.1 Accessibility Audit
**Automatic color contrast analysis:**

```
Element: "Revenue Text Display"
  Foreground: White (#FFFFFF)
  Background: Dark Blue (#0052CC)
  Ratio: 7.1:1
  Status: ✅ PASS AAA (Level AAA = 7:1 ratio)
  
Element: "Sidebar Navigation Label"
  Foreground: Light Gray (#A5B2C6)
  Background: White (#FFFFFF)
  Ratio: 2.4:1
  Status: ❌ FAIL AA (Level AA = 4.5:1 ratio required)
  Fix: Darken text to #42526E
```

### 3. Interactive Issue Mapping
**Visual pin markers on screenshots:**
```
1. Pin on element → Shows issue details
   • Target name
   • Violated principle
   • Parse time (how long users need to recognize)
   • Success rate
   • Recommended fix
```

### 4. Issue Tracking & Acknowledgment
**Convert findings into actionable tasks:**
```
Issue: "Choice Overload Complexity Burst"
  Pattern: Advanced Parameter Filter Grid
  Tracking Time: 1850ms decision delay
  Success Rate: 71%
  Severity: High (Hick's Law violation)
  
Action: ☐ Mark Reviewed (when acknowledged)
Status: Tracked for sprint backlog
```

---

## 📊 Analysis Pipeline

### How CogniLoad Works

```
┌─────────────────────────────────────────────────────────┐
│             User Uploads Screenshot                     │
└────────────────┬────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────┐
│      AI Vision Processing (Claude Vision API)           │
│  1. Extract UI elements from image                      │
│  2. Identify buttons, text, forms, navigation          │
│  3. Detect visual hierarchy & grouping                  │
│  4. Analyze color combinations                          │
└────────────────┬────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────┐
│         HCI Analysis Engine                             │
│  • Calculate Miller's Law (chunking > 7 items?)        │
│  • Calculate Hick's Law (decision time)                │
│  • Measure Fitts's Law (target size × distance)        │
│  • Assess Gestalt grouping effectiveness               │
│  • Evaluate visual hierarchy                           │
└────────────────┬────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────┐
│      Accessibility Audit (WCAG 2.1)                     │
│  • Extract colors for each element                      │
│  • Calculate contrast ratios                            │
│  • Check AA/AAA compliance                              │
│  • Suggest color fixes                                  │
└────────────────┬────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────┐
│      Generate Findings & Recommendations                │
│  • List issues by severity                              │
│  • Provide actionable fixes                             │
│  • Score overall cognitive load                         │
│  • Export report (PDF/JSON)                             │
└─────────────────────────────────────────────────────────┘
```

---

## 🏗️ Project Architecture

### Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 | UI components & state management |
| **Build Tool** | Vite 8 | Fast development & production builds |
| **Styling** | Tailwind CSS v4 | Utility-first CSS |
| **Icons** | Lucide React | Consistent icon library |
| **Charts** | Recharts | Data visualization |
| **Vision AI** | Claude Vision API* | Image analysis |
| **Deployment** | GitHub Pages | Free hosting with auto-deploy |

*Currently in development — see roadmap

### File Structure

```
src/
├── App.jsx                    # Main app (to be refactored into components)
├── main.jsx                   # React entry point
├── index.css                  # Global styles
│
├── components/                # (TO BE CREATED)
│   ├── Header.jsx             # Top navigation
│   ├── Sidebar.jsx            # Left configuration panel
│   ├── AnalysisCanvas.jsx     # Main analysis area
│   ├── MetricsPanel.jsx       # Cognitive load scores
│   ├── ImageViewer.jsx        # Screenshot with pin overlays
│   ├── ContrastTable.jsx      # WCAG compliance table
│   └── IssuesChecklist.jsx    # Findings & actions
│
├── hooks/                     # (TO BE CREATED)
│   ├── useImageAnalysis.js    # Vision API integration
│   ├── useCognitiveMetrics.js # HCI calculations
│   └── useAccessibilityAudit.js # WCAG analysis
│
├── utils/                     # (TO BE CREATED)
│   ├── hciCalculators.js      # Miller's, Hick's, Fitts's Laws
│   ├── wcagChecker.js         # Color contrast validator
│   ├── reportGenerator.js     # PDF/JSON export
│   └── storageManager.js      # LocalStorage persistence
│
└── services/                  # (TO BE CREATED)
    ├── visionApi.js           # Claude Vision API calls
    ├── analysisEngine.js      # Core analysis logic
    └── dataStore.js           # History & project management
```

---

## 🔧 Development & Improvement Roadmap

### **Phase 1: MVP — Core Analysis (Current)**
- [x] Basic UI layout
- [ ] **Refactor App.jsx into components** (URGENT)
- [ ] **Remove hardcoded mock data** (URGENT)
- [ ] **Implement actual image processing**
- [ ] **Replace fake metrics with real calculations**

### **Phase 2: AI Integration (Next)**
- [ ] Integrate Claude Vision API
  ```javascript
  // Example: Analyze image for UI elements
  async function analyzeUIElements(imageUrl) {
    const response = await claude.vision.analyze({
      image: imageUrl,
      prompt: "Extract all UI elements: buttons, text, forms, navigation. Return JSON with coordinates."
    });
    return response.elements; // [{type, coordinates, color, size}, ...]
  }
  ```

- [ ] Automatic element detection
- [ ] Color extraction from image
- [ ] Contrast ratio calculation
- [ ] Heuristic violation detection

### **Phase 3: Data Persistence (Q3)**
- [ ] LocalStorage for session history
- [ ] Backend database integration (Firebase/Supabase)
- [ ] Export to PDF with branded reports
- [ ] Project management (organize analyses)
- [ ] Version comparison (before/after)

### **Phase 4: Enhanced Features (Q4)**
- [ ] Dark mode support
- [ ] Team collaboration (share analyses)
- [ ] Design system integration (Figma API)
- [ ] Batch analysis (multiple screenshots)
- [ ] Custom scoring rules
- [ ] Benchmarking against industry standards

---

## 🚀 How to Improve (Step-by-Step)

### **Step 1: Refactor Components** ⚡ PRIORITY
**Current Issue:** 451 lines in single App.jsx

**Fix:** Split into logical components

```bash
# Create component structure
mkdir -p src/components
mkdir -p src/hooks
mkdir -p src/utils
mkdir -p src/services

# Files to create:
touch src/components/{Header,Sidebar,AnalysisCanvas,MetricsPanel,ImageViewer,ContrastTable,IssuesChecklist}.jsx
touch src/hooks/{useImageAnalysis,useCognitiveMetrics,useAccessibilityAudit}.js
touch src/utils/{hciCalculators,wcagChecker,reportGenerator,storageManager}.js
touch src/services/{visionApi,analysisEngine,dataStore}.js
```

**Example Refactor:**

```javascript
// Before: App.jsx (451 lines)
export default function App() {
  const [context, setContext] = useState(...);
  const [audience, setAudience] = useState(...);
  // ... 400 more lines
}

// After: Separated concerns
// App.jsx (50 lines - orchestration only)
export default function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [analysisData, setAnalysisData] = useState(null);
  
  return (
    <div className="flex">
      <Sidebar onAnalyze={setAnalysisData} />
      <main className="flex-1">
        {activeTab === 'upload' && <AnalysisCanvas onAnalysisComplete={setAnalysisData} />}
        {activeTab === 'results' && <ResultsPanel data={analysisData} />}
      </main>
    </div>
  );
}
```

### **Step 2: Replace Mock Data with Real Analysis**

**Current (Fake):**
```javascript
// Line 69 in App.jsx
const baseScore = customScoreOverride || 82;
setEvaluationPayload({
  globalScore: 82,
  overallCognitiveLoad: "7.1/10"  // ← Hardcoded
});
```

**Improved (Real):**
```javascript
// hooks/useCognitiveMetrics.js
export function useCognitiveMetrics(imageData, uiElements) {
  const calculateMillersLaw = (chunks) => {
    // Group UI elements into logical chunks
    // Calculate: n > 7 = bad
    const score = Math.max(0, 10 - (chunks.length / 7 * 5));
    return Math.round(score * 10) / 10;
  };

  const calculateHicksLaw = (choices) => {
    // Hick's Law: T = b × log₂(n + 1)
    // T = decision time, n = number of choices
    const decisionTime = 0.1 * Math.log2(choices + 1);
    const score = Math.max(0, 10 - (decisionTime * 5));
    return Math.round(score * 10) / 10;
  };

  const calculateFittsLaw = (buttons) => {
    // Fitts's Law: MT = a + b × log₂(D/W + 1)
    // D = distance, W = button width
    const times = buttons.map(btn => {
      const distance = Math.sqrt(btn.x**2 + btn.y**2);
      return 0.05 + 0.1 * Math.log2(distance / btn.width + 1);
    });
    const avgTime = times.reduce((a, b) => a + b) / times.length;
    const score = Math.max(0, 10 - (avgTime * 10));
    return Math.round(score * 10) / 10;
  };

  return {
    millersScore: calculateMillersLaw(uiElements.chunks),
    hicksScore: calculateHicksLaw(uiElements.choices),
    fittsScore: calculateFittsLaw(uiElements.buttons),
    overallLoad: (millersScore + hicksScore + fittsScore) / 3
  };
}
```

### **Step 3: Integrate Claude Vision API**

```javascript
// services/visionApi.js
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function analyzeUIScreenshot(imagePath) {
  const prompt = `Analyze this UI screenshot and provide:
  
  1. List all interactive elements (buttons, forms, inputs, navigation)
  2. For each element, provide:
     - Type (button, input, link, etc.)
     - Approximate screen coordinates (x%, y%)
     - Estimated size (width, height in pixels)
     - Text content
     - Visible colors (foreground, background)
  
  3. Identify information chunks/groups
  4. Count decision points (number of choices)
  5. Assess visual hierarchy
  
  Return as JSON:
  {
    elements: [{type, x, y, width, height, text, fgColor, bgColor}, ...],
    chunks: [["element1", "element2"], ...],
    choiceCount: number,
    hierarchy: "strong|moderate|weak",
    issues: [{location, description, severity}, ...]
  }`;

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/jpeg",
              data: imagePath.split(",")[1] // Remove data:image/jpeg;base64,
            }
          },
          {
            type: "text",
            text: prompt
          }
        ]
      }
    ]
  });

  return JSON.parse(response.content[0].text);
}
```

### **Step 4: Implement Real WCAG Checking**

```javascript
// utils/wcagChecker.js
export function getContrastRatio(foreground, background) {
  // Convert hex to RGB
  const rgbFg = hexToRgb(foreground);
  const rgbBg = hexToRgb(background);

  // Calculate luminance
  const lumFg = getRelativeLuminance(rgbFg);
  const lumBg = getRelativeLuminance(rgbBg);

  // Calculate contrast
  const lighter = Math.max(lumFg, lumBg);
  const darker = Math.min(lumFg, lumBg);
  const ratio = (lighter + 0.05) / (darker + 0.05);

  return {
    ratio: ratio.toFixed(2),
    passAA: ratio >= 4.5,
    passAAA: ratio >= 7,
    status: ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Fail",
    recommendation: ratio < 4.5 ? `Increase ratio to 4.5:1 (AA) or 7:1 (AAA)` : "Compliant"
  };
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

function getRelativeLuminance({ r, g, b }) {
  // WCAG 2.0 luminance formula
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}
```

### **Step 5: Add Data Persistence**

```javascript
// utils/storageManager.js
export class AnalysisStore {
  constructor() {
    this.storageKey = "cogniload_analyses";
  }

  saveAnalysis(analysis) {
    const existing = this.getAllAnalyses();
    const newAnalysis = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...analysis
    };
    existing.push(newAnalysis);
    localStorage.setItem(this.storageKey, JSON.stringify(existing));
    return newAnalysis;
  }

  getAllAnalyses() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  getAnalysisById(id) {
    return this.getAllAnalyses().find(a => a.id === id);
  }

  deleteAnalysis(id) {
    const existing = this.getAllAnalyses();
    const filtered = existing.filter(a => a.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(filtered));
  }

  exportAsJSON(id) {
    const analysis = this.getAnalysisById(id);
    return JSON.stringify(analysis, null, 2);
  }

  exportAsPDF(id) {
    // Use jsPDF library
    const analysis = this.getAnalysisById(id);
    // Generate PDF report
  }
}
```

### **Step 6: Improve UI/UX**

**Problems to fix:**
1. ❌ Too many small font sizes → Standardize to 3 sizes (12px, 14px, 16px)
2. ❌ Too many colors → Use consistent Atlassian/Jira palette
3. ❌ Cluttered layout → Use grid system
4. ❌ Responsive issues → Mobile-first design
5. ❌ Pin positions hardcoded → Calculate from actual element positions

**Before:**
```jsx
{evaluationPayload.telemetryNodes.map((node, i) => (
  <button
    key={node.id}
    style={{ top: `${25 + (i * 20)}%`, left: `${30 + (i * 18)}%` }}  // ← Fake
    className="absolute w-6 h-6 ..."
  >
    {i + 1}
  </button>
))}
```

**After:**
```jsx
{uiElements.issues.map((issue) => (
  <button
    key={issue.id}
    style={{ 
      top: `${issue.y}px`,  // ← Real coordinates from AI analysis
      left: `${issue.x}px`
    }}
    className="absolute w-6 h-6 ..."
  >
    {issue.severity}
  </button>
))}
```

---

## 📝 Updated README Structure

### What You Need to Add

```markdown
## 🔬 [Already covered above]

## 🚀 [Already covered above]

## 🛠️ Development Setup

### Prerequisites
- Node.js 16+
- npm or yarn

### Environment Variables
Create `.env.local`:
```
VITE_CLAUDE_API_KEY=your_api_key_here
VITE_API_BASE_URL=https://api.anthropic.com
```
```

### Local Development
```bash
npm run dev
```

## 🧪 Testing
```bash
npm run test          # Run unit tests
npm run test:coverage # Coverage report
npm run lint          # ESLint
```

### Code Quality
```bash
# Format code
npm run format

# Check accessibility
npm run a11y
```

## 📦 Production Build
```bash
npm run build
# Output: dist/
```

---

## 🐛 Known Limitations (Be Honest!)

### Current Status: **Alpha/MVP**

❌ **Not Yet Implemented:**
- [ ] Real AI vision analysis (coming in Phase 2)
- [ ] Batch analysis of multiple screenshots
- [ ] PDF export (coming in Phase 3)
- [ ] Team collaboration features
- [ ] Figma plugin integration
- [ ] Dark mode

✅ **Already Working:**
- [x] UI structure and layout
- [x] Parameter configuration
- [x] Basic metric visualization
- [x] Issue acknowledgment tracking

### Important Notes

1. **Vision Analysis:** Currently uses simulated data. Real Claude Vision integration in development.
2. **Accuracy:** Scores are educational estimates. Not for production UX decisions.
3. **WCAG Audit:** Manual color extraction recommended for critical audits.
4. **Browser Support:** Chrome, Firefox, Safari, Edge (latest versions)

---

## 🤝 Contributing

This is an active development project. Areas where help is welcome:

- [ ] Component refactoring (split App.jsx)
- [ ] Claude Vision API integration
- [ ] WCAG checker implementation
- [ ] PDF report generation
- [ ] Unit tests
- [ ] Accessibility improvements
- [ ] Performance optimization

---

## 📞 Support & Feedback

- **Issues:** [GitHub Issues](https://github.com/Karthickbalakrishnan/Cognitive_load_analyzer/issues)
- **Email:** karthick@example.com
- **LinkedIn:** [Profile](https://linkedin.com/in/karthickbalakrishnan)

---

## 📝 License

© 2026 Karthick Balakrishnan

**Unauthorized copying, modification, distribution, or commercial use is prohibited.**

---

## 🙏 Credits & Resources

**HCI Principles:**
- Miller's Law: "The Magical Number Seven, Plus or Minus Two"
- Hick's Law: Decision speed = b × log₂(n + 1)
- Fitts's Law: Movement time = a + b × log₂(D/W + 1)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

**Libraries & Tools:**
- React 19
- Vite
- Tailwind CSS v4
- Lucide React Icons
- Recharts
- Claude Vision API (Anthropic)

**Inspiration:**
- Figma Design Analysis Tools
- WebAIM Contrast Checker
- Lighthouse Accessibility Audits

---

**Status:** 🟠 Alpha — Active development. [View Roadmap](#phase-1-mvp--core-analysis-current)

**Last Updated:** 2026-09-16 | **Next Update:** 2026-10-15

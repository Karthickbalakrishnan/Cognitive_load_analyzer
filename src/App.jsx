/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Clock, MapPin, User } from 'lucide-react';
import AppHeader from './components/AppHeader.jsx';
import EmptyState from './components/EmptyState.jsx';
import ProgressPanel from './components/ProgressPanel.jsx';
import Results from './components/Results.jsx';
import SettingsDialog from './components/SettingsDialog.jsx';
import SetupPanel from './components/SetupPanel.jsx';
import { Alert, Button, Card } from './components/ui.jsx';
import { DEFAULT_PARAMS } from './constants/options.js';
import { useAnalysis } from './hooks/useAnalysis.js';
import { useHistory } from './hooks/useHistory.js';
import { useSettings } from './hooks/useSettings.js';
import { useTheme } from './hooks/useTheme.js';
import { buildSampleResult, SAMPLE_IMAGE_URL } from './services/sample.js';
import { ANTHROPIC_HOST } from './services/visionApi.js';
import { prepareImage } from './utils/imageUtils.js';

const sameParams = (a, b) =>
  a.context === b.context &&
  a.audience === b.audience &&
  a.goal === b.goal &&
  a.device === b.device &&
  a.frameworks.join() === b.frameworks.join();

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [settings, updateSettings] = useSettings();
  const history = useHistory();
  const analysis = useAnalysis(settings);

  const [tab, setTab] = useState('analyze');
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const [image, setImage] = useState(null);
  const [imageError, setImageError] = useState(null);
  const [current, setCurrent] = useState(null); // { result, imageUrl }
  const [settingsOpen, setSettingsOpen] = useState(false);

  const usingAnthropicDirect = (settings.baseUrl || ANTHROPIC_HOST).replace(/\/+$/, '') === ANTHROPIC_HOST;
  const needsKey = usingAnthropicDirect && !settings.apiKey;
  const running = analysis.status === 'running';
  const canRun = Boolean(image) && !needsKey && !running && params.frameworks.length > 0;

  const runHint = !image
    ? 'Add a screenshot to begin.'
    : needsKey
      ? 'Add your API key in Settings to run the analysis.'
      : `Uses ${settings.model}. Typically 15 to 40 seconds.`;

  const loadFile = useCallback(async (file) => {
    setImageError(null);
    try {
      setImage(await prepareImage(file));
    } catch (err) {
      setImageError(err?.userMessage ?? 'That image could not be read.');
    }
  }, []);

  // Paste a screenshot straight from the clipboard.
  useEffect(() => {
    const onPaste = (e) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        setTab('analyze');
        loadFile(file);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadFile]);

  // Move keyboard/screen-reader focus to the results, and scroll to them on narrow screens
  // where the setup form sits above them.
  const revealResults = () => {
    requestAnimationFrame(() => {
      const el = document.getElementById('results');
      el?.focus({ preventScroll: true });
      if (window.innerWidth < 1024) el?.scrollIntoView({ block: 'start' });
    });
  };

  const handleRun = async () => {
    const result = await analysis.run({ image, params });
    if (result) {
      setCurrent({ result, imageUrl: image.dataUrl });
      history.add(result, image.thumbnail);
      revealResults();
    }
  };

  const openHistory = (entry) => {
    const { thumbnail, ...result } = entry;
    setParams(result.params);
    setCurrent({ result, imageUrl: thumbnail });
    analysis.reset();
    revealResults();
  };

  const deleteHistory = (id) => {
    history.remove(id);
    if (current?.result.id === id) setCurrent(null);
  };

  const showSample = () => {
    setCurrent({ result: buildSampleResult(params), imageUrl: SAMPLE_IMAGE_URL });
    analysis.reset();
    revealResults();
  };

  const toggleIssue = (issueId) => {
    if (!current) return;
    const flip = (issues) => issues.map((i) => (i.id === issueId ? { ...i, acknowledged: !i.acknowledged } : i));
    setCurrent({ ...current, result: { ...current.result, issues: flip(current.result.issues) } });
    if (!current.result.sample) history.patch(current.result.id, (entry) => ({ issues: flip(entry.issues) }));
  };

  const stale = current && !current.result.sample && !sameParams(current.result.params, params);
  const announcement =
    analysis.status === 'running'
      ? 'Analysis started.'
      : analysis.status === 'error'
        ? `Analysis failed. ${analysis.error}`
        : current
          ? `Showing ${current.result.name}. Overall score ${current.result.overall.score} out of 100, ${current.result.overall.grade}.`
          : '';

  return (
    <div className="min-h-screen">
      <a href="#results" className="skip-link">
        Skip to results
      </a>
      <AppHeader theme={theme} onToggleTheme={toggleTheme} onOpenSettings={() => setSettingsOpen(true)} settings={settings} needsKey={needsKey} />

      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 lg:grid-cols-[360px_minmax(0,1fr)] lg:px-6 print-full">
        <aside className="no-print space-y-4" aria-label="Analysis setup">
          <SetupPanel
            tab={tab}
            onTab={setTab}
            image={image}
            imageError={imageError}
            onFile={loadFile}
            onClearImage={() => setImage(null)}
            params={params}
            onParams={setParams}
            running={running}
            canRun={canRun}
            runHint={runHint}
            onRun={handleRun}
            onCancel={analysis.cancel}
            history={history.items}
            selectedHistoryId={current?.result.id}
            onOpenHistory={openHistory}
            onDeleteHistory={deleteHistory}
            onClearHistory={() => {
              history.clear();
              if (current && !current.result.sample) setCurrent(null);
            }}
          />

          <Card as="div" className="space-y-1 text-sm">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <User aria-hidden="true" className="h-4 w-4 text-brand" /> Karthick Balakrishnan
            </p>
            <p className="flex items-center gap-2 text-muted">
              <Briefcase aria-hidden="true" className="h-4 w-4" /> HCI Researcher &amp; UX Tech Lead
            </p>
            <p className="flex items-center gap-2 text-muted">
              <Clock aria-hidden="true" className="h-4 w-4" /> 15+ years industry experience
            </p>
            <p className="flex items-center gap-2 text-muted">
              <MapPin aria-hidden="true" className="h-4 w-4" /> Chennai, India
            </p>
          </Card>
        </aside>

        <main id="results" tabIndex={-1} className="min-w-0 space-y-5 outline-none">
          <p className="sr-only" role="status" aria-live="polite">
            {announcement}
          </p>

          {analysis.status === 'error' && (
            <Alert
              tone="crit"
              title="The analysis could not be completed"
              action={
                <Button size="sm" onClick={analysis.reset}>
                  Dismiss
                </Button>
              }
            >
              {analysis.error}
              {needsKey && ' Open Settings to add your API key.'}
            </Alert>
          )}

          {stale && !running && (
            <Alert tone="warn" title="Settings changed since this analysis">
              The audit parameters no longer match the result shown. Run the analysis again to apply them.
            </Alert>
          )}

          {running ? (
            <ProgressPanel stage={analysis.stage} />
          ) : current ? (
            <Results key={current.result.id} result={current.result} imageUrl={current.imageUrl} onToggleIssue={toggleIssue} />
          ) : (
            <EmptyState needsKey={needsKey} onSample={showSample} onOpenSettings={() => setSettingsOpen(true)} />
          )}
        </main>
      </div>

      <SettingsDialog open={settingsOpen} settings={settings} onSave={updateSettings} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

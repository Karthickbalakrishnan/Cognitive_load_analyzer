/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { KeyRound, Moon, ScanEye, Settings, Sun } from 'lucide-react';
import { MODELS, byId } from '../constants/options.js';
import { Button } from './ui.jsx';

export default function AppHeader({ theme, onToggleTheme, onOpenSettings, settings, needsKey }) {
  const model = byId(MODELS, settings.model);
  const isDark = theme === 'dark';

  return (
    <header className="no-print border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand text-on-brand" aria-hidden="true">
            <ScanEye className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold leading-tight text-ink">CogniScan</h1>
            <p className="text-sm text-muted">AI interface analyzer · six cognitive and accessibility frameworks</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onOpenSettings} aria-haspopup="dialog">
            {needsKey ? <KeyRound aria-hidden="true" className="h-4 w-4" /> : <Settings aria-hidden="true" className="h-4 w-4" />}
            <span>{needsKey ? 'Add API key' : 'Settings'}</span>
            <span className="hidden text-muted md:inline">· {model.label.split(' — ')[0]}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {isDark ? <Sun aria-hidden="true" className="h-5 w-5" /> : <Moon aria-hidden="true" className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    </header>
  );
}

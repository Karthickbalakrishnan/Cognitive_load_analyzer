/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useCallback, useRef, useState } from 'react';
import { runAnalysis } from '../services/analysisEngine.js';

const IDLE = { status: 'idle', stage: null, error: null };

/**
 * Runs one analysis at a time and exposes honest progress:
 *   prepare → request (waiting on Claude) → measure (local calculations) → done
 * Resolves with the result, or null when the run failed or was cancelled.
 */
export function useAnalysis(settings) {
  const [state, setState] = useState(IDLE);
  const controllerRef = useRef(null);

  const run = useCallback(
    async ({ image, params }) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setState({ status: 'running', stage: 'prepare', error: null });
      try {
        const result = await runAnalysis({
          image,
          params,
          settings,
          name: image.name,
          signal: controller.signal,
          onStage: (stage) => setState((s) => (s.status === 'running' ? { ...s, stage } : s)),
        });
        setState({ status: 'done', stage: 'done', error: null });
        return result;
      } catch (err) {
        if (err?.code === 'aborted') {
          setState(IDLE);
        } else {
          setState({
            status: 'error',
            stage: null,
            error: err?.userMessage ?? 'Something went wrong while analysing the screenshot. Please try again.',
          });
        }
        return null;
      }
    },
    [settings],
  );

  const cancel = useCallback(() => controllerRef.current?.abort(), []);
  const reset = useCallback(() => setState(IDLE), []);

  return { ...state, run, cancel, reset };
}

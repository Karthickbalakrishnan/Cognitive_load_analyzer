/* Copyright (c) 2026 Karthick Balakrishnan

Unauthorized copying, modification, distribution, or commercial use is prohibited. */

import { useCallback, useState } from 'react';
import { loadHistory, saveHistory } from '../utils/storage.js';

/** Saved analyses, newest first, persisted to localStorage. Entries are results plus a thumbnail. */
export function useHistory() {
  const [items, setItems] = useState(loadHistory);

  const commit = useCallback((next) => {
    const stored = saveHistory(next);
    setItems(stored);
  }, []);

  const add = useCallback(
    (result, thumbnail) => commit([{ ...result, thumbnail }, ...items.filter((e) => e.id !== result.id)]),
    [items, commit],
  );

  const remove = useCallback((id) => commit(items.filter((e) => e.id !== id)), [items, commit]);

  const patch = useCallback(
    (id, change) => commit(items.map((e) => (e.id === id ? { ...e, ...change(e) } : e))),
    [items, commit],
  );

  const clear = useCallback(() => commit([]), [commit]);

  return { items, add, remove, patch, clear };
}

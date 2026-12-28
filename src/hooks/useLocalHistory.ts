import { useCallback, useEffect, useState } from 'react';
import type { HistoryEntry } from '../types/identifier';

const STORAGE_KEY = 'filesure_cin_checker_history_v1';
const MAX_HISTORY_ITEMS = 6;

function readInitialHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function useLocalHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(readInitialHistory);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history]);

  const addEntry = useCallback(
    (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const next: HistoryEntry = {
        ...entry,
        id,
        timestamp: new Date().toISOString(),
      };
      setHistory((prev) => [next, ...prev.filter((h) => h.rawInput.trim() !== entry.rawInput.trim())].slice(0, MAX_HISTORY_ITEMS));
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return { history, addEntry, clearHistory };
}

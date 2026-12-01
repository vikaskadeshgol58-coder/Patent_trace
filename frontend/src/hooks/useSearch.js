import { useState, useCallback, useEffect } from 'react';
import { searchApi } from '../services/api';

const HISTORY_STORAGE_KEY = 'patent_trace_search_history';

export function useSearch(initialQuery = '', initialMode = 'tfidf') {
  const [query, setQuery] = useState(initialQuery);
  const [searchMode, setSearchMode] = useState(initialMode);
  const [results, setResults] = useState([]);
  const [totalHits, setTotalHits] = useState(0);
  const [executionTimeMs, setExecutionTimeMs] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  // Load history on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Failed to read search history:', e);
    }
  }, []);

  const saveToHistory = useCallback((q, mode) => {
    if (!q || !q.trim()) return;
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.query.toLowerCase() !== q.toLowerCase());
      const updated = [{ query: q.trim(), mode, timestamp: Date.now() }, ...filtered].slice(0, 10);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch (e) {}
  }, []);

  const executeSearch = useCallback(
    async (overrideQuery, overrideMode) => {
      const activeQuery = (overrideQuery !== undefined ? overrideQuery : query).trim();
      const activeMode = overrideMode !== undefined ? overrideMode : searchMode;

      if (!activeQuery) return;

      setLoading(true);
      setError(null);

      try {
        let resp;
        if (activeMode === 'boolean') {
          resp = await searchApi.searchBoolean(activeQuery);
        } else {
          resp = await searchApi.searchTfidf(activeQuery, 20);
        }

        setResults(resp.results || []);
        setTotalHits(resp.total_hits || 0);
        setExecutionTimeMs(resp.execution_time_ms || 0);
        saveToHistory(activeQuery, activeMode);
      } catch (err) {
        setError(err.message || 'An error occurred while querying the search engine.');
        setResults([]);
        setTotalHits(0);
      } finally {
        setLoading(false);
      }
    },
    [query, searchMode, saveToHistory]
  );

  return {
    query,
    setQuery,
    searchMode,
    setSearchMode,
    results,
    totalHits,
    executionTimeMs,
    loading,
    error,
    history,
    clearHistory,
    executeSearch,
  };
}

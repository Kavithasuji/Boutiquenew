import { useState, useEffect, useRef } from 'react';
import { hybridSearch } from '../services/search.service';
import type { HybridSearchResult } from '../types/search';

export const useHybridSearch = (debounceMs: number = 300) => {
  const [results, setResults] = useState<HybridSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const search = (query: string) => {
    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Reset state for empty query
    if (!query.trim()) {
      setResults(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    // Debounce the search
    timeoutRef.current = setTimeout(async () => {
      try {
        // Create new AbortController for this request
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;
        
        const data = await hybridSearch(query, signal);
        setResults(data);
      } catch (err: any) {
        // Don't set error if request was aborted
        if (err.name !== 'AbortError' && err.code !== 'ERR_CANCELED') {
          setError(err.message || 'Search failed');
        }
      } finally {
        setLoading(false);
      }
    }, debounceMs);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    results,
    loading,
    error,
    search,
  };
};
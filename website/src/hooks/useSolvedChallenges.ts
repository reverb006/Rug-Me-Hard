import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'rug-me-hard-solved-v1';

export function useSolvedChallenges() {
  const [solvedIds, setSolvedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(solvedIds));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [solvedIds]);

  const toggleSolved = useCallback((id: string) => {
    setSolvedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const isSolved = useCallback((id: string) => solvedIds.includes(id), [solvedIds]);

  return {
    solvedIds,
    solvedCount: solvedIds.length,
    toggleSolved,
    isSolved,
  };
}

import { useEffect, useRef, useState } from 'react';

function useLocalStorage<T>(key: string, fallbackValue: T) {
  const initial = useRef(fallbackValue);
  const [value, setValue] = useState<T>(fallbackValue);
  const [loadedKey, setLoadedKey] = useState<string>();

  // Match the server on first render and never write the fallback over saved history.
  useEffect(() => {
    const fallback = initial.current;
    try {
      const stored = localStorage.getItem(key);
      const parsed = stored ? JSON.parse(stored) : fallback;
      setValue(
        Array.isArray(fallback) && !Array.isArray(parsed) ? fallback : parsed,
      );
    } catch {
      setValue(fallback);
    }
    setLoadedKey(key);
  }, [key]);

  useEffect(() => {
    if (loadedKey !== key) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, loadedKey, value]);

  return [value, setValue] as const;
}

export { useLocalStorage };

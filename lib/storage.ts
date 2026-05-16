'use client';
import { useState, useEffect, useRef } from 'react';

export function useLocalStorage<T>(key: string, initial: T): [T, (v: T) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [synced, setSynced] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialized = useRef(false);

  // On mount: load from DB first, fall back to localStorage
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/state/${key}`);
        if (res.ok) {
          const data = await res.json();
          if (data !== null) {
            setValue(data);
            localStorage.setItem(key, JSON.stringify(data));
            setSynced(true);
            initialized.current = true;
            return;
          }
        }
      } catch {}
      // Fall back to localStorage
      try {
        const stored = localStorage.getItem(key);
        if (stored) setValue(JSON.parse(stored));
      } catch {}
      setSynced(true);
      initialized.current = true;
    })();
  }, [key]);

  const set = (v: T) => {
    setValue(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
    // Debounce DB save by 800ms
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      fetch(`/api/state/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
      }).catch(() => {});
    }, 800);
  };

  return [value, set, synced];
}

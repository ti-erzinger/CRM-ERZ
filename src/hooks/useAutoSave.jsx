import { useEffect, useRef, useState } from "react";

/** Salva automaticamente `value` (debounce) sempre que ele muda, exceto na primeira renderização. */
export default function useAutoSave(value, save, { delay = 1200, enabled = true } = {}) {
  const [savedAt, setSavedAt] = useState(null);
  const [saving, setSaving] = useState(false);
  const last = useRef(JSON.stringify(value));

  useEffect(() => {
    const serialized = JSON.stringify(value);
    if (!enabled || serialized === last.current) return;
    const timer = setTimeout(async () => {
      last.current = serialized;
      setSaving(true);
      try {
        await save();
        setSavedAt(new Date());
      } finally {
        setSaving(false);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [value, enabled]);

  return { savedAt, saving };
}
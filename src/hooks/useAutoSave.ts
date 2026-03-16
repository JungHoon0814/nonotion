import { useCallback, useRef, useEffect } from "react";

interface UseAutoSaveOptions {
  pageId: string;
  version: number;
  onVersionUpdate: (newVersion: number) => void;
  debounceMs?: number;
}

export function useAutoSave({
  pageId,
  version,
  onVersionUpdate,
  debounceMs = 300,
}: UseAutoSaveOptions) {
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const versionRef = useRef(version);
  const isSaving = useRef(false);

  useEffect(() => {
    versionRef.current = version;
  }, [version]);

  const save = useCallback(
    async (content: any, title?: string) => {
      if (isSaving.current) return;
      isSaving.current = true;

      try {
        const res = await fetch(`/api/pages/${pageId}/content`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content,
            title,
            version: versionRef.current,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          versionRef.current = data.version;
          onVersionUpdate(data.version);
        } else if (res.status === 409) {
          console.warn("Version conflict — reload needed");
        }
      } catch (err) {
        console.error("Auto-save failed:", err);
      } finally {
        isSaving.current = false;
      }
    },
    [pageId, onVersionUpdate]
  );

  const debouncedSave = useCallback(
    (content: any, title?: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => save(content, title), debounceMs);
    },
    [save, debounceMs]
  );

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { debouncedSave, saveNow: save };
}

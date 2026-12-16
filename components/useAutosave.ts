"use client";

import type { Editor } from "@tiptap/react";
import { useCallback, useEffect, useRef, useState } from "react";

import { updateDocument } from "@/lib/api-client";

/** "pending" = edits waiting for the debounce; "saving" = request in flight. */
export type SaveStatus = "saved" | "pending" | "saving" | "error";

type Tracker = {
  title: string; // latest typed title
  savedTitle: string;
  edits: number; // content edits so far
  savedEdits: number; // edit count included in the last successful save
};

/**
 * What changed since the last save. Content is serialized only when it was
 * actually edited (not on every keystroke), and an empty title is never sent.
 */
function collect(t: Tracker, editor: Editor | null) {
  const changes: { title?: string; content?: string } = {};
  const title = t.title.trim();
  if (title && title !== t.savedTitle) changes.title = title;
  if (editor && t.edits !== t.savedEdits) changes.content = editor.getHTML();
  return changes;
}

const hasChanges = (changes: object) => Object.keys(changes).length > 0;

/**
 * Saves title/content edits ~1s after typing stops, one request at a time.
 * Edits made while a save is in flight are sent right after it finishes.
 * Last write wins: there is no merging with other people's edits.
 */
export function useAutosave(documentId: string, initialTitle: string, editor: Editor | null, delayMs = 1000) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [error, setError] = useState<string | null>(null);
  const tracker = useRef<Tracker>({ title: initialTitle, savedTitle: initialTitle, edits: 0, savedEdits: 0 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inFlight = useRef(false);

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    if (inFlight.current) return; // the running save checks for newer edits when it finishes

    const t = tracker.current;
    const sentEdits = t.edits;
    const changes = collect(t, editor);
    if (!hasChanges(changes)) return setStatus("saved");

    inFlight.current = true;
    setStatus("saving");
    const result = await updateDocument(documentId, changes);
    inFlight.current = false;

    if (!result.ok) {
      setError(result.error);
      return setStatus("error");
    }
    if (changes.title) t.savedTitle = changes.title;
    t.savedEdits = sentEdits;
    setError(null);
    if (hasChanges(collect(t, editor))) void save();
    else setStatus("saved");
  }, [documentId, editor]);

  const schedule = useCallback(() => {
    setStatus("pending");
    clearTimeout(timer.current);
    timer.current = setTimeout(save, delayMs);
  }, [save, delayMs]);

  const titleChanged = useCallback(
    (title: string) => {
      tracker.current.title = title;
      schedule();
    },
    [schedule],
  );

  const contentChanged = useCallback(() => {
    tracker.current.edits += 1;
    schedule();
  }, [schedule]);

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (status === "saved") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  // Leaving the editor inside the app (e.g. "Documents"): send unsaved edits.
  // keepalive lets the request finish after this page is gone.
  useEffect(() => {
    const timerRef = timer;
    const trackerRef = tracker;
    return () => {
      clearTimeout(timerRef.current);
      const changes = collect(trackerRef.current, editor);
      if (!hasChanges(changes)) return;
      fetch(`/api/documents/${documentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
        keepalive: true,
      }).catch(() => {});
    };
  }, [documentId, editor]);

  return {
    status,
    error,
    titleChanged,
    contentChanged,
    saveNow: save,
    savedTitle: () => tracker.current.savedTitle,
  };
}

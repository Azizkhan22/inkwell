"use client";

import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { CheckIcon, ChevronLeftIcon, ShareIcon } from "@/components/icons";
import { ShareDialog } from "@/components/ShareDialog";
import { Toolbar } from "@/components/Toolbar";
import { useAutosave, type SaveStatus } from "@/components/useAutosave";
import { MAX_TITLE_LENGTH } from "@/lib/config";
import type { DocumentDetail, User } from "@/lib/types";

type DocumentEditorProps = {
  document: DocumentDetail;
  isOwner: boolean;
  /** Every user, for the share dialog's email suggestions. */
  users: User[];
};

export function DocumentEditor({ document, isOwner, users }: DocumentEditorProps) {
  const [title, setTitle] = useState(document.title);
  const [sharing, setSharing] = useState(false);

  const editor = useEditor({
    extensions: [
      // Tiptap's schema drops tags it doesn't know, so stored/imported HTML is sanitized on load.
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false } }),
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: document.content,
    immediatelyRender: false, // avoid SSR hydration mismatches
    editorProps: {
      attributes: { class: "doc-content", "aria-label": "Document content" },
    },
  });

  const autosave = useAutosave(document.id, document.title, editor);
  const { contentChanged, saveNow } = autosave;

  useEffect(() => {
    if (!editor) return;
    editor.on("update", contentChanged);
    return () => {
      editor.off("update", contentChanged);
    };
  }, [editor, contentChanged]);

  // Ctrl/⌘+S saves right away instead of opening the browser's "Save page" dialog.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveNow();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveNow]);

  return (
    <>
      <div className="sticky top-14 z-[9] border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-12 max-w-5xl items-center gap-2 px-2 sm:gap-4 sm:px-6">
          <Link
            href="/"
            className="flex h-9 shrink-0 items-center gap-1 rounded-lg pr-2 pl-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-line/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            <ChevronLeftIcon className="size-4" />
            <span className="hidden sm:inline">Documents</span>
            <span className="sr-only sm:hidden">Back to documents</span>
          </Link>
          <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {editor && <Toolbar editor={editor} />}
          </div>
          <SaveIndicator status={autosave.status} error={autosave.error} onRetry={saveNow} />
          {isOwner && (
            <button
              type="button"
              onClick={() => setSharing(true)}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3"
            >
              <ShareIcon className="size-4" />
              <span className="hidden sm:inline">Share</span>
              <span className="sr-only sm:hidden">Share</span>
            </button>
          )}
        </div>
      </div>

      {isOwner && (
        <ShareDialog
          documentId={document.id}
          owner={document.owner}
          users={users}
          open={sharing}
          onClose={() => setSharing(false)}
        />
      )}

      <main id="main" className="mx-auto max-w-3xl px-3 pt-6 pb-24 sm:px-6 sm:pt-10">
        {!isOwner && (
          <p className="mb-4 flex items-center gap-2 text-sm text-ink-muted">
            <Avatar name={document.owner.name} seed={document.owner.id} size="sm" />
            <span>
              Shared with you by <span className="font-medium text-ink">{document.owner.name}</span>
            </span>
          </p>
        )}

        <article className="rounded-2xl border border-line bg-surface px-5 py-8 shadow-sm sm:px-14 sm:py-14">
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              autosave.titleChanged(event.target.value);
            }}
            onBlur={() => {
              // A title can't be empty: put the last saved one back.
              if (!title.trim()) {
                setTitle(autosave.savedTitle());
                autosave.titleChanged(autosave.savedTitle());
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                editor?.commands.focus("start");
              }
            }}
            maxLength={MAX_TITLE_LENGTH}
            placeholder="Untitled document"
            aria-label="Document title"
            autoComplete="off"
            className="w-full bg-transparent font-display text-3xl leading-tight font-semibold text-ink outline-none placeholder:text-ink-subtle sm:text-4xl"
          />
          <div className="mt-6 border-t border-line pt-6">
            {editor ? <EditorContent editor={editor} /> : <div className="doc-content" aria-hidden="true" />}
          </div>
        </article>
      </main>
    </>
  );
}

function SaveIndicator({ status, error, onRetry }: { status: SaveStatus; error: string | null; onRetry: () => void }) {
  return (
    <p role="status" className="flex shrink-0 items-center gap-1.5 pr-2 text-sm whitespace-nowrap text-ink-muted">
      {status === "saved" && (
        <>
          <CheckIcon className="size-4" />
          Saved
        </>
      )}
      {(status === "pending" || status === "saving") && "Saving…"}
      {status === "error" && (
        <>
          <span className="text-danger" title={error ?? undefined}>
            Couldn&apos;t save
          </span>{" "}
          <button
            type="button"
            onClick={onRetry}
            className="rounded font-medium text-accent underline underline-offset-2 hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-accent"
          >
            Retry
          </button>
        </>
      )}
    </p>
  );
}

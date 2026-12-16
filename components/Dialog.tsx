"use client";

import { useEffect, useId, useRef } from "react";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** While true, Escape and backdrop clicks don't close the dialog. */
  busy?: boolean;
  children: React.ReactNode;
};

/**
 * Modal built on the native <dialog>: the browser handles focus trapping,
 * Escape, the backdrop, and returning focus to the trigger on close.
 */
export function Dialog({ open, onClose, title, busy = false, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => busy && event.preventDefault()}
      onClick={(event) => {
        // A click on the <dialog> element itself (not its content) is on the backdrop.
        if (event.target === event.currentTarget && !busy) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-ink/35"
    >
      <div className="p-6">
        <h2 id={titleId} className="font-display text-2xl font-medium">
          {title}
        </h2>
        {open && children}
      </div>
    </dialog>
  );
}

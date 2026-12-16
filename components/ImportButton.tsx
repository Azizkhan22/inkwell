"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { Button } from "@/components/Button";
import { UploadIcon } from "@/components/icons";
import { importFile } from "@/lib/api-client";
import { extensionOf, IMPORT_HINT, MAX_IMPORT_BYTES, SUPPORTED_EXTENSIONS } from "@/lib/import-rules";

/** Picks a .txt/.md/.docx file, imports it as a new document, and opens it. */
export function ImportButton() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // so picking the same file again still fires
    if (!file) return;

    // Quick checks here for fast feedback; the server checks everything again.
    if (!(SUPPORTED_EXTENSIONS as readonly string[]).includes(extensionOf(file.name))) {
      return setError(`Unsupported file type. ${IMPORT_HINT}.`);
    }
    if (file.size === 0) return setError("This file is empty.");
    if (file.size > MAX_IMPORT_BYTES) return setError("This file is too large. Maximum size is 2 MB.");

    setError(null);
    startTransition(async () => {
      const result = await importFile(file);
      if (!result.ok) return setError(result.error);
      startTransition(() => router.push(`/docs/${result.data.document.id}`));
    });
  }

  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <input
        ref={input}
        type="file"
        accept={SUPPORTED_EXTENSIONS.join(",")}
        onChange={handleFile}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose a file to import"
      />
      <Button variant="secondary" pending={pending} onClick={() => input.current?.click()}>
        {!pending && <UploadIcon className="size-4" />}
        Import file
      </Button>
      <p className="text-xs text-ink-muted">{IMPORT_HINT}</p>
      {error && (
        <p role="alert" className="max-w-xs text-sm text-danger sm:text-right">
          {error}
        </p>
      )}
    </div>
  );
}

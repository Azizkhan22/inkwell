"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/Button";
import { PlusIcon } from "@/components/icons";
import { createDocument } from "@/lib/api-client";

/** Creates a blank document and opens it in the editor. */
export function NewDocumentButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await createDocument();
      if (!result.ok) return setError(result.error);
      startTransition(() => router.push(`/docs/${result.data.document.id}`));
    });
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <Button pending={pending} onClick={handleClick}>
        {!pending && <PlusIcon className="size-4" />}
        New document
      </Button>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

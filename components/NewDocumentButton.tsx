"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/Button";
import { PlusIcon } from "@/components/icons";
import { createDocument } from "@/lib/api-client";

export function NewDocumentButton({ variant = "primary" }: { variant?: "primary" | "secondary" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const failure = await createDocument();
      if (failure) return setError(failure);
      startTransition(() => router.refresh());
    });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button variant={variant} pending={pending} onClick={handleClick}>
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

// Shared domain types. Safe to import from both server and client components.

import type { Permissions } from "@/lib/access";

export type User = {
  id: string;
  email: string;
  name: string;
};

/** A document without its content, for lists. */
export type DocumentSummary = {
  id: string;
  title: string;
  owner: User;
  createdAt: string;
  updatedAt: string;
};

/** A document with its content and what the current user may do with it. */
export type DocumentDetail = DocumentSummary & {
  content: string;
  permissions: Permissions;
};

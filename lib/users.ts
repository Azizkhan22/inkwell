import "server-only";

import { db } from "@/lib/db";
import type { User } from "@/lib/types";

const USER_COLUMNS = "id, email, name";

export async function listUsers(): Promise<User[]> {
  const { data, error } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .order("name", { ascending: true });

  if (error) throw new Error(`Failed to load users: ${error.message}`);
  return data ?? [];
}

/** Returns null when no user has this id. `id` must already be a valid UUID. */
export async function getUserById(id: string): Promise<User | null> {
  const { data, error } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Failed to load user: ${error.message}`);
  return data;
}

/** Returns null when no user has this email. `email` must already be lowercased. */
export async function findUserByEmail(email: string): Promise<User | null> {
  const { data, error } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .eq("email", email)
    .maybeSingle();

  if (error) throw new Error(`Failed to look up user: ${error.message}`);
  return data;
}

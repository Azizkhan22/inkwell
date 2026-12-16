import { describe, expect, it } from "vitest";

import {
  createDocumentSchema,
  documentIdSchema,
  loginSchema,
  MAX_CONTENT_BYTES,
  resolveShareTarget,
  shareSchema,
  titleSchema,
  updateDocumentSchema,
} from "@/lib/validation";

const alice = { id: "00000000-0000-4000-8000-000000000001", email: "alice@ajaia.test", name: "Alice" };
const bob = { id: "00000000-0000-4000-8000-000000000002", email: "bob@ajaia.test", name: "Bob" };

describe("titleSchema", () => {
  it("trims whitespace", () => {
    expect(titleSchema.parse("  Q1 plan  ")).toBe("Q1 plan");
  });

  it("rejects an empty title", () => {
    expect(titleSchema.safeParse("").success).toBe(false);
  });

  it("rejects a title that is only whitespace", () => {
    const result = titleSchema.safeParse("   ");
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Title can't be empty.");
  });

  it("accepts 200 characters and rejects 201", () => {
    expect(titleSchema.safeParse("x".repeat(200)).success).toBe(true);
    expect(titleSchema.safeParse("x".repeat(201)).success).toBe(false);
  });
});

describe("createDocumentSchema", () => {
  it("allows no title (the database default is used)", () => {
    expect(createDocumentSchema.parse({})).toEqual({});
  });

  it("rejects an invalid title", () => {
    expect(createDocumentSchema.safeParse({ title: " " }).success).toBe(false);
  });
});

describe("updateDocumentSchema", () => {
  it("accepts a title, content, or both", () => {
    expect(updateDocumentSchema.safeParse({ title: "New" }).success).toBe(true);
    expect(updateDocumentSchema.safeParse({ content: "<p>Hi</p>" }).success).toBe(true);
    expect(updateDocumentSchema.safeParse({ title: "New", content: "" }).success).toBe(true);
  });

  it("rejects an empty update", () => {
    expect(updateDocumentSchema.safeParse({}).success).toBe(false);
  });

  it("rejects content over 500 KB", () => {
    expect(updateDocumentSchema.safeParse({ content: "a".repeat(MAX_CONTENT_BYTES) }).success).toBe(true);
    expect(updateDocumentSchema.safeParse({ content: "a".repeat(MAX_CONTENT_BYTES + 1) }).success).toBe(false);
  });

  it("measures content size in bytes, not characters", () => {
    // 300,000 two-byte characters = 600,000 bytes.
    expect(updateDocumentSchema.safeParse({ content: "é".repeat(300_000) }).success).toBe(false);
  });

  it("rejects non-string values", () => {
    expect(updateDocumentSchema.safeParse({ content: 42 }).success).toBe(false);
  });
});

describe("shareSchema", () => {
  it("trims and lowercases the email", () => {
    expect(shareSchema.parse({ email: "  Bob@Ajaia.TEST " }).email).toBe("bob@ajaia.test");
  });

  it("rejects values that aren't emails", () => {
    expect(shareSchema.safeParse({ email: "bob" }).success).toBe(false);
    expect(shareSchema.safeParse({ email: "" }).success).toBe(false);
    expect(shareSchema.safeParse({}).success).toBe(false);
  });
});

describe("resolveShareTarget", () => {
  it("rejects sharing with yourself", () => {
    const result = resolveShareTarget(alice.id, alice);
    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("rejects an email with no account", () => {
    expect(resolveShareTarget(alice.id, null)).toMatchObject({ ok: false, status: 404 });
  });

  it("accepts another existing user", () => {
    expect(resolveShareTarget(alice.id, bob)).toEqual({ ok: true, user: bob });
  });
});

describe("ids", () => {
  it("documentIdSchema only accepts UUIDs", () => {
    expect(documentIdSchema.safeParse(alice.id).success).toBe(true);
    expect(documentIdSchema.safeParse("not-a-uuid").success).toBe(false);
  });

  it("loginSchema only accepts a UUID user id", () => {
    expect(loginSchema.safeParse({ userId: bob.id }).success).toBe(true);
    expect(loginSchema.safeParse({ userId: "bob" }).success).toBe(false);
  });
});

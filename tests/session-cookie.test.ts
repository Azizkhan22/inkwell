import { describe, expect, it } from "vitest";

import { safeRedirectPath } from "@/lib/session-cookie";

describe("safeRedirectPath", () => {
  it("keeps normal same-site paths", () => {
    expect(safeRedirectPath("/docs/123")).toBe("/docs/123");
    expect(safeRedirectPath("/docs/123?x=1")).toBe("/docs/123?x=1");
  });

  it("falls back to / for missing values", () => {
    expect(safeRedirectPath(undefined)).toBe("/");
    expect(safeRedirectPath(null)).toBe("/");
    expect(safeRedirectPath("")).toBe("/");
  });

  it("blocks open redirects to other sites", () => {
    expect(safeRedirectPath("//evil.com")).toBe("/");
    expect(safeRedirectPath("/\\evil.com")).toBe("/");
    expect(safeRedirectPath("https://evil.com")).toBe("/");
    expect(safeRedirectPath("javascript:alert(1)")).toBe("/");
  });

  it("never redirects back to the login page", () => {
    expect(safeRedirectPath("/login")).toBe("/");
    expect(safeRedirectPath("/login?next=/")).toBe("/");
  });
});

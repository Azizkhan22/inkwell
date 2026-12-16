import { describe, expect, it } from "vitest";

import { canDelete, canEdit, canShare, canView, permissionsFor, roleFor } from "@/lib/access";

const OWNER = "owner-id";
const COLLABORATOR = "collaborator-id";
const STRANGER = "stranger-id";

describe("roleFor", () => {
  it("makes the document's owner the owner", () => {
    expect(roleFor(OWNER, OWNER, false)).toBe("owner");
  });

  it("makes someone it's shared with a collaborator", () => {
    expect(roleFor(OWNER, COLLABORATOR, true)).toBe("collaborator");
  });

  it("gives everyone else no role", () => {
    expect(roleFor(OWNER, STRANGER, false)).toBeNull();
  });

  it("keeps the owner an owner even if a share row exists for them", () => {
    expect(roleFor(OWNER, OWNER, true)).toBe("owner");
  });
});

describe("owner", () => {
  it("can do everything", () => {
    expect(permissionsFor("owner")).toEqual({ canView: true, canEdit: true, canShare: true, canDelete: true });
  });
});

describe("shared user (collaborator)", () => {
  it("can view and edit", () => {
    expect(canView("collaborator")).toBe(true);
    expect(canEdit("collaborator")).toBe(true);
  });

  it("can't share or delete", () => {
    expect(canShare("collaborator")).toBe(false);
    expect(canDelete("collaborator")).toBe(false);
  });
});

describe("stranger", () => {
  it("can do nothing", () => {
    expect(permissionsFor(null)).toEqual({ canView: false, canEdit: false, canShare: false, canDelete: false });
  });
});

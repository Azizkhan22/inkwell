// Who may do what with a document. Pure functions: no I/O, easy to unit test.
//
// | Action             | Owner | Collaborator (shared) | Anyone else |
// |--------------------|-------|-----------------------|-------------|
// | View               |  yes  |          yes          |     no      |
// | Edit title/content |  yes  |          yes          |     no      |
// | Share / unshare    |  yes  |          no           |     no      |
// | Delete             |  yes  |          no           |     no      |
//
// API routes answer 404 (not 403) to users who can't view a document, so
// they can't tell whether a document id exists.

export type DocumentRole = "owner" | "collaborator";

export type Permissions = {
  canView: boolean;
  canEdit: boolean;
  canShare: boolean;
  canDelete: boolean;
};

export function roleFor(ownerId: string, userId: string, isSharedWithUser: boolean): DocumentRole | null {
  if (ownerId === userId) return "owner";
  return isSharedWithUser ? "collaborator" : null;
}

export const canView = (role: DocumentRole | null) => role !== null;
export const canEdit = (role: DocumentRole | null) => role !== null;
export const canShare = (role: DocumentRole | null) => role === "owner";
export const canDelete = (role: DocumentRole | null) => role === "owner";

export function permissionsFor(role: DocumentRole | null): Permissions {
  return {
    canView: canView(role),
    canEdit: canEdit(role),
    canShare: canShare(role),
    canDelete: canDelete(role),
  };
}

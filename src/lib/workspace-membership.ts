export const WORKSPACE_ROLES = ["owner", "admin", "member"] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export const MANAGEABLE_WORKSPACE_ROLES = ["admin", "member"] as const;
export type ManageableWorkspaceRole = (typeof MANAGEABLE_WORKSPACE_ROLES)[number];

export const WORKSPACE_ROLE_LABELS: Record<WorkspaceRole, string> = {
  owner: "소유자",
  admin: "관리자",
  member: "멤버",
};

export function normalizeWorkspaceRole(role?: string | null): WorkspaceRole {
  if (role === "owner" || role === "admin" || role === "member") {
    return role;
  }

  return "member";
}

export function canManageWorkspace(role?: string | null) {
  const normalized = normalizeWorkspaceRole(role);
  return normalized === "owner" || normalized === "admin";
}

export function canChangeMemberRole(role?: string | null) {
  return normalizeWorkspaceRole(role) === "owner";
}

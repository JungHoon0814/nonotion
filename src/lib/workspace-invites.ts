import type { WorkspaceInvite } from "@prisma/client";
import { normalizeWorkspaceRole } from "@/lib/workspace-membership";

export type WorkspaceInviteStatus = "pending" | "expired" | "revoked" | "accepted";

export function getWorkspaceInviteStatus(invite: Pick<WorkspaceInvite, "acceptedAt" | "revokedAt" | "expiresAt">): WorkspaceInviteStatus {
  if (invite.acceptedAt) {
    return "accepted";
  }

  if (invite.revokedAt) {
    return "revoked";
  }

  if (invite.expiresAt.getTime() <= Date.now()) {
    return "expired";
  }

  return "pending";
}

export function buildWorkspaceInviteUrl(requestUrl: string, token: string) {
  const origin = new URL(requestUrl).origin;
  return `${origin}/invite/${token}`;
}

export function serializeWorkspaceInvite(
  invite: Pick<WorkspaceInvite, "id" | "token" | "role" | "expiresAt" | "acceptedAt" | "revokedAt" | "createdAt">,
  requestUrl: string
) {
  return {
    id: invite.id,
    token: invite.token,
    role: normalizeWorkspaceRole(invite.role),
    status: getWorkspaceInviteStatus(invite),
    expiresAt: invite.expiresAt,
    createdAt: invite.createdAt,
    url: buildWorkspaceInviteUrl(requestUrl, invite.token),
  };
}

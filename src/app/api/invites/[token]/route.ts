import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { normalizeWorkspaceRole } from "@/lib/workspace-membership";
import { getWorkspaceInviteStatus } from "@/lib/workspace-invites";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const invite = await prisma.workspaceInvite.findUnique({
    where: { token },
    select: {
      id: true,
      role: true,
      expiresAt: true,
      acceptedAt: true,
      revokedAt: true,
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
      invitedBy: {
        select: {
          name: true,
          email: true,
        },
      },
      acceptedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!invite) {
    return NextResponse.json({ error: "Invite not found" }, { status: 404 });
  }

  return NextResponse.json({
    workspaceId: invite.workspace.id,
    workspaceName: invite.workspace.name,
    role: normalizeWorkspaceRole(invite.role),
    status: getWorkspaceInviteStatus(invite),
    expiresAt: invite.expiresAt,
    invitedBy: invite.invitedBy.name || invite.invitedBy.email,
    acceptedBy: invite.acceptedBy,
  });
}

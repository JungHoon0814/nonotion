import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { getWorkspaceInviteStatus } from "@/lib/workspace-invites";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const { token } = await params;

  const invite = await prisma.workspaceInvite.findUnique({
    where: { token },
    select: {
      id: true,
      role: true,
      expiresAt: true,
      acceptedAt: true,
      revokedAt: true,
      workspaceId: true,
    },
  });

  if (!invite) {
    return NextResponse.json({ error: "Invite not found" }, { status: 404 });
  }

  const status = getWorkspaceInviteStatus(invite);
  if (status !== "pending") {
    return NextResponse.json({ error: `Invite is ${status}` }, { status: 400 });
  }

  const existingMembership = await prisma.membership.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId: invite.workspaceId,
      },
    },
    select: {
      userId: true,
    },
  });

  await prisma.$transaction(async (tx) => {
    if (!existingMembership) {
      await tx.membership.create({
        data: {
          workspaceId: invite.workspaceId,
          userId,
          role: invite.role,
        },
      });
    }

    await tx.workspaceInvite.update({
      where: { id: invite.id },
      data: {
        acceptedAt: new Date(),
        acceptedById: userId,
      },
    });
  });

  return NextResponse.json({
    success: true,
    alreadyMember: Boolean(existingMembership),
    workspaceId: invite.workspaceId,
  });
}

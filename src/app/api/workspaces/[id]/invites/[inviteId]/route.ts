import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { assertWorkspaceRole, isAccessError } from "@/lib/permissions";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string; inviteId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const actorId = (session.user as any).id;
    const { id, inviteId } = await params;
    await assertWorkspaceRole(id, actorId, ["owner", "admin"]);

    const invite = await prisma.workspaceInvite.findFirst({
      where: {
        id: inviteId,
        workspaceId: id,
      },
      select: {
        acceptedAt: true,
        revokedAt: true,
      },
    });

    if (!invite) {
      return NextResponse.json({ error: "Invite not found" }, { status: 404 });
    }

    if (invite.acceptedAt) {
      return NextResponse.json({ error: "Accepted invite cannot be revoked" }, { status: 400 });
    }

    if (invite.revokedAt) {
      return NextResponse.json({ success: true });
    }

    await prisma.workspaceInvite.update({
      where: { id: inviteId },
      data: {
        revokedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

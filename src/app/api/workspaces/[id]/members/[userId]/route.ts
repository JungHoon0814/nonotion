import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { assertWorkspaceRole, isAccessError } from "@/lib/permissions";
import {
  MANAGEABLE_WORKSPACE_ROLES,
  normalizeWorkspaceRole,
} from "@/lib/workspace-membership";

const updateMemberSchema = z.object({
  role: z.enum(MANAGEABLE_WORKSPACE_ROLES),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const actorId = (session.user as any).id;
    const { id, userId } = await params;
    await assertWorkspaceRole(id, actorId, ["owner"]);
    const parsed = updateMemberSchema.parse(await req.json());

    const membership = await prisma.membership.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId: id,
        },
      },
      select: {
        role: true,
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    if (normalizeWorkspaceRole(membership.role) === "owner") {
      return NextResponse.json({ error: "Owner role cannot be changed" }, { status: 400 });
    }

    const updated = await prisma.membership.update({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId: id,
        },
      },
      data: {
        role: parsed.role,
      },
      select: {
        role: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({
      role: normalizeWorkspaceRole(updated.role),
      joinedAt: updated.createdAt,
      user: updated.user,
    });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const actorId = (session.user as any).id;
    const { id, userId } = await params;
    await assertWorkspaceRole(id, actorId, ["owner"]);

    if (actorId === userId) {
      return NextResponse.json({ error: "Owner cannot remove themselves" }, { status: 400 });
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId: id,
        },
      },
      select: {
        role: true,
      },
    });

    if (!membership) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    if (normalizeWorkspaceRole(membership.role) === "owner") {
      return NextResponse.json({ error: "Owner cannot be removed" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.pageAccess.deleteMany({
        where: {
          userId,
          page: {
            workspaceId: id,
          },
        },
      });

      await tx.page.updateMany({
        where: {
          workspaceId: id,
          assigneeId: userId,
        },
        data: {
          assigneeId: null,
        },
      });

      await tx.membership.delete({
        where: {
          userId_workspaceId: {
            userId,
            workspaceId: id,
          },
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

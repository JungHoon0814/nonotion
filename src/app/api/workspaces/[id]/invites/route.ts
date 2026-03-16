import { nanoid } from "nanoid";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { assertWorkspaceRole, isAccessError } from "@/lib/permissions";
import {
  MANAGEABLE_WORKSPACE_ROLES,
} from "@/lib/workspace-membership";
import { serializeWorkspaceInvite } from "@/lib/workspace-invites";

const createInviteSchema = z.object({
  role: z.enum(MANAGEABLE_WORKSPACE_ROLES).default("member"),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const actorId = (session.user as any).id;
    const { id } = await params;
    await assertWorkspaceRole(id, actorId, ["owner", "admin"]);

    const invites = await prisma.workspaceInvite.findMany({
      where: {
        workspaceId: id,
        acceptedAt: null,
        revokedAt: null,
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        token: true,
        role: true,
        expiresAt: true,
        acceptedAt: true,
        revokedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      invites: invites.map((invite) => serializeWorkspaceInvite(invite, req.url)),
    });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const actorId = (session.user as any).id;
    const { id } = await params;
    await assertWorkspaceRole(id, actorId, ["owner", "admin"]);
    const parsed = createInviteSchema.parse(await req.json().catch(() => ({})));

    const invite = await prisma.workspaceInvite.create({
      data: {
        token: nanoid(32),
        role: parsed.role,
        workspaceId: id,
        invitedById: actorId,
        expiresAt: new Date(Date.now() + parsed.expiresInDays * 24 * 60 * 60 * 1000),
      },
      select: {
        id: true,
        token: true,
        role: true,
        expiresAt: true,
        acceptedAt: true,
        revokedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json(serializeWorkspaceInvite(invite, req.url), { status: 201 });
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

import { PageAccessRole, PageVisibility } from "@prisma/client";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { assertPageAccess, isAccessError } from "@/lib/permissions";

const shareSchema = z
  .object({
    visibility: z.nativeEnum(PageVisibility).optional(),
    accesses: z
      .array(
        z.object({
          userId: z.string().min(1),
          role: z.nativeEnum(PageAccessRole),
        })
      )
      .optional(),
  })
  .refine(
    (value) => value.visibility !== undefined || value.accesses !== undefined,
    "visibility or accesses is required"
  );

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { id } = await params;
    await assertPageAccess(id, userId, "share");

    const page = await prisma.page.findUnique({
      where: { id },
      select: {
        id: true,
        visibility: true,
        accesses: {
          select: {
            role: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    if (!page) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { id } = await params;
    const { workspaceId, createdById } = await assertPageAccess(id, userId, "share");
    const parsed = shareSchema.parse(await req.json());

    const dedupedAccesses = parsed.accesses
      ? Array.from(
          new Map(parsed.accesses.map((access) => [access.userId, access])).values()
        )
      : undefined;

    if (dedupedAccesses?.some((access) => access.userId === createdById)) {
      return NextResponse.json(
        { error: "owner does not need explicit page access" },
        { status: 400 }
      );
    }

    if (dedupedAccesses && dedupedAccesses.length > 0) {
      const memberships = await prisma.membership.findMany({
        where: {
          workspaceId,
          userId: { in: dedupedAccesses.map((access) => access.userId) },
        },
        select: { userId: true },
      });

      if (memberships.length !== dedupedAccesses.length) {
        return NextResponse.json(
          { error: "all shared users must belong to the workspace" },
          { status: 400 }
        );
      }
    }

    const resolvedVisibility =
      parsed.visibility ??
      (dedupedAccesses
        ? dedupedAccesses.length > 0
          ? PageVisibility.SHARED
          : PageVisibility.PRIVATE
        : undefined);

    await prisma.$transaction(async (tx) => {
      if (resolvedVisibility !== undefined) {
        await tx.page.update({
          where: { id },
          data: { visibility: resolvedVisibility },
        });
      }

      if (dedupedAccesses !== undefined) {
        await tx.pageAccess.deleteMany({
          where: { pageId: id },
        });

        if (dedupedAccesses.length > 0) {
          await tx.pageAccess.createMany({
            data: dedupedAccesses.map((access) => ({
              pageId: id,
              userId: access.userId,
              role: access.role,
              grantedById: userId,
            })),
          });
        }
      }
    });

    const page = await prisma.page.findUnique({
      where: { id },
      select: {
        id: true,
        visibility: true,
        accesses: {
          select: {
            role: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    return NextResponse.json(page);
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

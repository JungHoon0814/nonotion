import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { assertPageAccess, isAccessError } from "@/lib/permissions";

// GET: 페이지 콘텐츠 로드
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
    await assertPageAccess(id, userId, "read");

    const page = await prisma.page.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        icon: true,
        coverImage: true,
        section: true,
        pageType: true,
        status: true,
        dueDate: true,
        assigneeId: true,
        propertiesVisible: true,
        assignee: {
          select: {
            id: true,
            name: true,
          },
        },
        content: true,
        version: true,
        visibility: true,
        updatedAt: true,
        workspace: {
          select: {
            memberships: {
              select: {
                user: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!page) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...page,
      members: page.workspace.memberships.map((membership) => membership.user),
    });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PUT: 페이지 콘텐츠 저장 (자동저장)
export async function PUT(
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
    const { content, title, version } = await req.json();

    if (typeof version !== "number") {
      return NextResponse.json({ error: "version is required" }, { status: 400 });
    }

    await assertPageAccess(id, userId, "edit");

    const updated = await prisma.page.updateMany({
      where: { id, version },
      data: {
        ...(content !== undefined && { content }),
        ...(title !== undefined && { title }),
        version: { increment: 1 },
      },
    });

    if (updated.count === 0) {
      const current = await prisma.page.findUnique({
        where: { id },
        select: { version: true },
      });
      if (current && current.version !== version) {
        return NextResponse.json(
          { error: "Conflict", currentVersion: current.version },
          { status: 409 }
        );
      }

      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, version: version + 1 });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

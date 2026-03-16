import { PageVisibility } from "@prisma/client";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_PAGE_TITLE,
  PAGE_TYPES,
  getDefaultPageType,
} from "@/lib/page-metadata";
import {
  assertPageAccess,
  assertWorkspaceMember,
  isAccessError,
} from "@/lib/permissions";
import { z } from "zod";

const createPageSchema = z.object({
  workspaceId: z.string().min(1),
  title: z.string().trim().optional(),
  parentId: z.string().min(1).nullable().optional(),
  section: z.enum(["personal", "team"]).optional(),
  pageType: z.enum(PAGE_TYPES).optional(),
  icon: z.string().trim().max(16).optional(),
});

// GET: 워크스페이스의 페이지 목록 (트리)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const workspaceId = searchParams.get("workspaceId");

    if (!workspaceId) {
      return NextResponse.json({ error: "workspaceId required" }, { status: 400 });
    }

    const userId = (session.user as any).id;
    await assertWorkspaceMember(workspaceId, userId);

    const pages = await prisma.page.findMany({
      where: {
        workspaceId,
        workspace: {
          memberships: { some: { userId } },
        },
        OR: [
          { createdById: userId },
          {
            section: "TEAM",
            OR: [
              { visibility: "WORKSPACE" },
              { accesses: { some: { userId } } },
            ],
          },
          {
            section: null,
            OR: [
              { visibility: "WORKSPACE" },
              { accesses: { some: { userId } } },
            ],
          },
        ],
      },
      select: {
        id: true,
        title: true,
        icon: true,
        pageType: true,
        parentId: true,
        sortOrder: true,
        section: true,
        visibility: true,
        updatedAt: true,
      },
      orderBy: [
        { parentId: "asc" },
        { sortOrder: "asc" },
      ],
    });

    return NextResponse.json(pages);
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST: 새 페이지 생성
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const parsed = createPageSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid page payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      workspaceId,
      title,
      parentId,
      section = "personal",
      pageType,
      icon,
    } = parsed.data;

    await assertWorkspaceMember(workspaceId, userId);

    if (parentId) {
      const parent = await assertPageAccess(parentId, userId, "edit");
      if (parent.workspaceId !== workspaceId) {
        return NextResponse.json(
          { error: "parent page must belong to the same workspace" },
          { status: 400 }
        );
      }
    }

    const lastPage = await prisma.page.findFirst({
      where: { workspaceId, parentId: parentId || null },
      orderBy: { sortOrder: "desc" },
    });

    const resolvedPageType = pageType ?? getDefaultPageType(section);

    const page = await prisma.page.create({
      data: {
        title: title || DEFAULT_PAGE_TITLE,
        icon: icon || null,
        pageType: resolvedPageType,
        propertiesVisible: resolvedPageType !== "NOTE",
        workspaceId,
        createdById: userId,
        parentId: parentId || null,
        section: section === "team" ? "TEAM" : "PERSONAL",
        visibility:
          section === "team" ? PageVisibility.WORKSPACE : PageVisibility.PRIVATE,
        sortOrder: (lastPage?.sortOrder ?? 0) + 1,
      },
    });

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

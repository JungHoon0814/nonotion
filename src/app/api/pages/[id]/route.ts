import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { assertPageAccess, isAccessError } from "@/lib/permissions";
import { PAGE_STATUSES, PAGE_TYPES } from "@/lib/page-metadata";
import { z } from "zod";

const patchPageSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  icon: z.string().trim().max(16).nullable().optional(),
  coverImage: z.string().trim().max(2048).nullable().optional(),
  pageType: z.enum(PAGE_TYPES).optional(),
  status: z.enum(PAGE_STATUSES).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  assigneeId: z.string().min(1).nullable().optional(),
  propertiesVisible: z.boolean().optional(),
});

// PATCH: 페이지 정보 업데이트 (제목, 아이콘 등)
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
    const parsed = patchPageSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid page payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const context = await assertPageAccess(id, userId, "edit");
    const {
      title,
      icon,
      coverImage,
      pageType,
      status,
      dueDate,
      assigneeId,
      propertiesVisible,
    } = parsed.data;

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title;
    if (icon !== undefined) updateData.icon = icon;
    if (coverImage !== undefined) updateData.coverImage = coverImage;
    if (pageType !== undefined) updateData.pageType = pageType;
    if (status !== undefined) updateData.status = status;
    if (propertiesVisible !== undefined) updateData.propertiesVisible = propertiesVisible;
    if (dueDate !== undefined) {
      updateData.dueDate = dueDate ? new Date(`${dueDate}T12:00:00.000Z`) : null;
    }
    if (assigneeId !== undefined) {
      if (assigneeId === null) {
        updateData.assigneeId = null;
      } else {
        const membership = await prisma.membership.findUnique({
          where: {
            userId_workspaceId: {
              userId: assigneeId,
              workspaceId: context.workspaceId,
            },
          },
          select: { userId: true },
        });

        if (!membership) {
          return NextResponse.json({ error: "유효한 담당자가 아닙니다." }, { status: 400 });
        }

        updateData.assigneeId = assigneeId;
      }
    }

    const page = await prisma.page.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(page);
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE: 페이지 삭제
export async function DELETE(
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
    await assertPageAccess(id, userId, "delete");

    await prisma.page.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (isAccessError(error)) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

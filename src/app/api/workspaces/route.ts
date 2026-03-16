import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

// GET: 내 워크스페이스 목록
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const workspaces = await prisma.workspace.findMany({
    where: {
      memberships: { some: { userId } },
    },
    include: {
      memberships: {
        select: {
          role: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      _count: { select: { pages: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(workspaces);
}

// POST: 워크스페이스 생성
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const { name } = await req.json();

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  const workspace = await prisma.workspace.create({
    data: {
      name,
      memberships: {
        create: { userId, role: "owner" },
      },
    },
  });

  return NextResponse.json(workspace, { status: 201 });
}

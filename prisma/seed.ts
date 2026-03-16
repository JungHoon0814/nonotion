import { hash } from "bcryptjs";
import { PageVisibility, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const seedName = process.env.SEED_USER_NAME || "Local Admin";
  const seedEmail = (process.env.SEED_USER_EMAIL || "local-admin@example.com").toLowerCase();
  const seedPassword = process.env.SEED_USER_PASSWORD || "ChangeMe123!";
  const password = await hash(seedPassword, 12);

  const user = await prisma.user.upsert({
    where: { email: seedEmail },
    update: {
      name: seedName,
      password,
    },
    create: {
      name: seedName,
      email: seedEmail,
      password,
    },
  });

  let membership = await prisma.membership.findFirst({
    where: { userId: user.id },
    select: { workspaceId: true },
  });

  if (!membership) {
    const workspace = await prisma.workspace.create({
      data: {
        name: `${seedName} Workspace`,
        memberships: {
          create: {
            userId: user.id,
            role: "owner",
          },
        },
      },
      select: { id: true },
    });

    membership = { workspaceId: workspace.id };
  }

  const existingPage = await prisma.page.findFirst({
    where: {
      workspaceId: membership.workspaceId,
      createdById: user.id,
    },
    select: { id: true },
  });

  if (!existingPage) {
    await prisma.page.create({
      data: {
        workspaceId: membership.workspaceId,
        createdById: user.id,
        title: "보안 운영 시작 문서",
        visibility: PageVisibility.WORKSPACE,
        content: [
          { type: "heading", content: "보안 운영 시작 문서", props: { level: 1 } },
          { type: "paragraph", content: "이 문서는 로컬 시드로 생성되었습니다." },
          { type: "checkListItem", content: "권한 모델 점검", props: { checked: false } },
          { type: "checkListItem", content: "공유 정책 정의", props: { checked: false } },
        ],
      },
    });
  }

  console.log(`Seeded ${seedEmail}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

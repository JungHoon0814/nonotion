import { PageAccessRole, PageVisibility } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { type AppPageSection, normalizePageSection } from "@/lib/page-sections";
import {
  type WorkspaceRole,
  normalizeWorkspaceRole,
} from "@/lib/workspace-membership";

export type PageAction = "read" | "edit" | "delete" | "share";

export class AccessError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "AccessError";
    this.status = status;
  }
}

export interface PagePermissionContext {
  pageId: string;
  workspaceId: string;
  createdById: string;
  section: AppPageSection;
  visibility: PageVisibility;
  membershipRole: string;
  pageAccessRole: PageAccessRole | null;
  canRead: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canShare: boolean;
}

export function isAccessError(error: unknown): error is AccessError {
  return error instanceof AccessError;
}

export async function assertWorkspaceMember(workspaceId: string, userId: string) {
  const membership = await prisma.membership.findUnique({
    where: {
      userId_workspaceId: {
        userId,
        workspaceId,
      },
    },
    select: {
      role: true,
      workspaceId: true,
      userId: true,
    },
  });

  if (!membership) {
    throw new AccessError(404, "Workspace not found");
  }

  return membership;
}

export async function assertWorkspaceRole(
  workspaceId: string,
  userId: string,
  allowedRoles: WorkspaceRole[]
) {
  const membership = await assertWorkspaceMember(workspaceId, userId);
  const normalizedRole = normalizeWorkspaceRole(membership.role);

  if (!allowedRoles.includes(normalizedRole)) {
    throw new AccessError(403, "You do not have workspace access");
  }

  return {
    ...membership,
    role: normalizedRole,
  };
}

export async function getPagePermissionContext(
  pageId: string,
  userId: string
): Promise<PagePermissionContext | null> {
  const page = await prisma.page.findUnique({
    where: { id: pageId },
    select: {
      id: true,
      workspaceId: true,
      createdById: true,
      section: true,
      visibility: true,
      accesses: {
        where: { userId },
        select: { role: true },
        take: 1,
      },
      workspace: {
        select: {
          memberships: {
            where: { userId },
            select: { role: true },
            take: 1,
          },
        },
      },
    },
  });

  if (!page) {
    return null;
  }

  const membershipRole = page.workspace.memberships[0]?.role;
  if (!membershipRole) {
    return null;
  }

  const pageAccessRole = page.accesses[0]?.role ?? null;
  const isOwner = page.createdById === userId;
  const normalizedSection = normalizePageSection(page.section, page.visibility);
  const canRead =
    isOwner ||
    (normalizedSection === "TEAM" &&
      (page.visibility === PageVisibility.WORKSPACE ||
        pageAccessRole === PageAccessRole.EDITOR ||
        pageAccessRole === PageAccessRole.VIEWER));
  const canEdit =
    isOwner ||
    (normalizedSection === "TEAM" && pageAccessRole === PageAccessRole.EDITOR);

  return {
    pageId: page.id,
    workspaceId: page.workspaceId,
    createdById: page.createdById,
    section: normalizedSection,
    visibility: page.visibility,
    membershipRole,
    pageAccessRole,
    canRead,
    canEdit,
    canDelete: isOwner,
    canShare: isOwner && normalizedSection === "TEAM",
  };
}

export async function assertPageAccess(
  pageId: string,
  userId: string,
  action: PageAction
) {
  const context = await getPagePermissionContext(pageId, userId);

  if (!context) {
    throw new AccessError(404, "Page not found");
  }

  if (action === "read" && !context.canRead) {
    throw new AccessError(404, "Page not found");
  }

  if (action !== "read" && !context.canRead) {
    throw new AccessError(404, "Page not found");
  }

  if (action === "edit" && !context.canEdit) {
    throw new AccessError(403, "You do not have edit access");
  }

  if (action === "delete" && !context.canDelete) {
    throw new AccessError(403, "You do not have delete access");
  }

  if (action === "share" && !context.canShare) {
    if (context.section === "PERSONAL") {
      throw new AccessError(403, "개인 페이지는 공유할 수 없습니다.");
    }

    throw new AccessError(403, "You do not have share access");
  }

  return context;
}

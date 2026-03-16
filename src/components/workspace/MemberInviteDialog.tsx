"use client";

import { useEffect, useState } from "react";
import { Copy, Link2, Trash2, UserPlus, X } from "lucide-react";
import {
  type ManageableWorkspaceRole,
  type WorkspaceRole,
  WORKSPACE_ROLE_LABELS,
} from "@/lib/workspace-membership";

interface MemberInviteDialogProps {
  workspaceId: string;
  open: boolean;
  onClose: () => void;
}

interface WorkspaceMember {
  role: WorkspaceRole;
  joinedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
}

interface MembersResponse {
  workspaceId: string;
  workspaceName: string;
  currentUserRole: WorkspaceRole;
  members: WorkspaceMember[];
}

interface InviteItem {
  id: string;
  token: string;
  role: WorkspaceRole;
  status: "pending" | "expired" | "revoked" | "accepted";
  expiresAt: string;
  createdAt: string;
  url: string;
}

const INVITE_ROLE_OPTIONS: ManageableWorkspaceRole[] = ["member", "admin"];

export default function MemberInviteDialog({
  workspaceId,
  open,
  onClose,
}: MemberInviteDialogProps) {
  const [workspaceName, setWorkspaceName] = useState("워크스페이스");
  const [currentUserRole, setCurrentUserRole] = useState<WorkspaceRole>("member");
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [invites, setInvites] = useState<InviteItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [inviteRole, setInviteRole] = useState<ManageableWorkspaceRole>("member");
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [flashMessage, setFlashMessage] = useState("");

  const canManageInvites = currentUserRole === "owner" || currentUserRole === "admin";
  const canManageRoles = currentUserRole === "owner";

  useEffect(() => {
    if (!open) {
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");

      const [membersRes, invitesRes] = await Promise.all([
        fetch(`/api/workspaces/${workspaceId}/members`),
        fetch(`/api/workspaces/${workspaceId}/invites`),
      ]);

      const membersData = await membersRes.json().catch(() => null);
      const invitesData = await invitesRes.json().catch(() => null);

      if (!membersRes.ok) {
        setError(membersData?.error || "멤버 정보를 불러오지 못했습니다.");
        setLoading(false);
        return;
      }

      setWorkspaceName(membersData.workspaceName);
      setCurrentUserRole(membersData.currentUserRole);
      setMembers(membersData.members);

      if (invitesRes.ok) {
        setInvites(invitesData.invites || []);
      } else {
        setInvites([]);
      }

      setLoading(false);
    };

    void load();
  }, [open, workspaceId]);

  useEffect(() => {
    if (!flashMessage) {
      return;
    }

    const timer = window.setTimeout(() => setFlashMessage(""), 2500);
    return () => window.clearTimeout(timer);
  }, [flashMessage]);

  if (!open) {
    return null;
  }

  const copyText = async (value: string, message = "복사되었습니다.") => {
    try {
      await navigator.clipboard.writeText(value);
      setFlashMessage(message);
    } catch {
      setFlashMessage("클립보드 복사에 실패했습니다.");
    }
  };

  const handleCreateInvite = async () => {
    setCreatingInvite(true);
    setError("");

    const res = await fetch(`/api/workspaces/${workspaceId}/invites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: inviteRole }),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      setError(data?.error || "초대 링크 생성에 실패했습니다.");
      setCreatingInvite(false);
      return;
    }

    setInvites((prev) => [data, ...prev]);
    setCreatingInvite(false);
    await copyText(data.url, "초대 링크를 복사했습니다.");
  };

  const handleRevokeInvite = async (inviteId: string) => {
    const res = await fetch(`/api/workspaces/${workspaceId}/invites/${inviteId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error || "초대를 취소하지 못했습니다.");
      return;
    }

    setInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
  };

  const handleRoleChange = async (userId: string, role: ManageableWorkspaceRole) => {
    const res = await fetch(`/api/workspaces/${workspaceId}/members/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      setError(data?.error || "역할 변경에 실패했습니다.");
      return;
    }

    setMembers((prev) =>
      prev.map((member) =>
        member.user.id === userId
          ? { ...member, role: data.role }
          : member
      )
    );
  };

  const handleRemoveMember = async (userId: string) => {
    if (!window.confirm("이 멤버를 워크스페이스에서 제거할까요?")) {
      return;
    }

    const res = await fetch(`/api/workspaces/${workspaceId}/members/${userId}`, {
      method: "DELETE",
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      setError(data?.error || "멤버 제거에 실패했습니다.");
      return;
    }

    setMembers((prev) => prev.filter((member) => member.user.id !== userId));
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 px-4" onClick={onClose}>
      <div
        className="w-full max-w-[720px] rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
              Workspace Members
            </p>
            <h2 className="mt-1 text-[22px] font-semibold tracking-tight">{workspaceName}</h2>
            <p className="mt-1 text-[13px] text-[var(--muted)]">
              팀원을 초대하고 역할을 관리합니다.
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-md p-2 text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 px-5 py-5">
          {flashMessage ? (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-[12px] text-emerald-400">
              {flashMessage}
            </div>
          ) : null}

          {error ? (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-[12px] text-red-400">
              {error}
            </div>
          ) : null}

          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[14px] font-medium">초대 링크</h3>
                <p className="mt-1 text-[12px] text-[var(--muted)]">
                  링크를 복사해 팀원에게 전달하세요. 기본 만료 기간은 7일입니다.
                </p>
              </div>

              {canManageInvites ? (
                <div className="flex items-center gap-2">
                  <select
                    value={inviteRole}
                    onChange={(event) => setInviteRole(event.target.value as ManageableWorkspaceRole)}
                    className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[13px] outline-none"
                  >
                    {INVITE_ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {WORKSPACE_ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => void handleCreateInvite()}
                    disabled={creatingInvite}
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--foreground)] px-3 py-2 text-[13px] font-medium text-[var(--background)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <UserPlus size={14} />
                    링크 생성
                  </button>
                </div>
              ) : null}
            </div>

            <div className="mt-4 space-y-2">
              {invites.length === 0 ? (
                <p className="text-[12px] text-[var(--muted)]">
                  활성 초대 링크가 없습니다.
                </p>
              ) : (
                invites.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{invite.url}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                        {WORKSPACE_ROLE_LABELS[invite.role]} · 만료 {new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(invite.expiresAt))}
                      </p>
                    </div>
                    <button
                      onClick={() => void copyText(invite.url)}
                      className="rounded-md border border-[var(--border)] px-2.5 py-1.5 text-[12px] transition hover:bg-[var(--sidebar-hover)]"
                    >
                      <Copy size={13} className="inline-block mr-1" />
                      복사
                    </button>
                    {canManageInvites ? (
                      <button
                        onClick={() => void handleRevokeInvite(invite.id)}
                        className="rounded-md border border-[var(--border)] px-2.5 py-1.5 text-[12px] text-red-400 transition hover:bg-red-500/10"
                      >
                        취소
                      </button>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[14px] font-medium">멤버</h3>
                <p className="mt-1 text-[12px] text-[var(--muted)]">
                  현재 워크스페이스에 참여 중인 팀원 목록입니다.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--background)] px-3 py-1 text-[12px] text-[var(--muted)]">
                <Link2 size={13} />
                {members.length}명
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {loading ? (
                <p className="text-[12px] text-[var(--muted)]">불러오는 중...</p>
              ) : (
                members.map((member) => {
                  const isOwner = member.role === "owner";
                  const canEditRole = canManageRoles && !isOwner;

                  return (
                    <div
                      key={member.user.id}
                      className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        {member.user.image ? (
                          <img src={member.user.image} alt="" className="h-9 w-9 rounded-full" />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[13px] font-semibold text-white">
                            {(member.user.name || member.user.email)[0]?.toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium">
                            {member.user.name || "이름 없음"}
                          </p>
                          <p className="truncate text-[11px] text-[var(--muted)]">
                            {member.user.email}
                          </p>
                        </div>
                      </div>

                      {canEditRole ? (
                        <select
                          value={member.role}
                          onChange={(event) =>
                            void handleRoleChange(
                              member.user.id,
                              event.target.value as ManageableWorkspaceRole
                            )
                          }
                          className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[12px] outline-none"
                        >
                          {INVITE_ROLE_OPTIONS.map((role) => (
                            <option key={role} value={role}>
                              {WORKSPACE_ROLE_LABELS[role]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="rounded-full border border-[var(--border)] px-3 py-1 text-[11px] font-medium text-[var(--muted)]">
                          {WORKSPACE_ROLE_LABELS[member.role]}
                        </span>
                      )}

                      {canEditRole ? (
                        <button
                          onClick={() => void handleRemoveMember(member.user.id)}
                          className="rounded-md p-2 text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-400"
                          title="멤버 제거"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { WORKSPACE_ROLE_LABELS, type WorkspaceRole } from "@/lib/workspace-membership";

interface InviteResponse {
  workspaceId: string;
  workspaceName: string;
  role: WorkspaceRole;
  status: "pending" | "expired" | "revoked" | "accepted";
  expiresAt: string;
  invitedBy: string;
  acceptedBy?: {
    id: string;
    name: string | null;
    email: string;
  } | null;
}

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const token = params.token as string;
  const callbackUrl = `/invite/${token}`;
  const [invite, setInvite] = useState<InviteResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    const loadInvite = async () => {
      setLoading(true);
      setError("");

      const res = await fetch(`/api/invites/${token}`);
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || "초대 정보를 불러올 수 없습니다.");
        setLoading(false);
        return;
      }

      setInvite(await res.json());
      setLoading(false);
    };

    void loadInvite();
  }, [token]);

  const handleAccept = async () => {
    setAccepting(true);
    setError("");

    const res = await fetch(`/api/invites/${token}/accept`, {
      method: "POST",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error || "초대 수락에 실패했습니다.");
      setAccepting(false);
      return;
    }

    const data = await res.json();
    router.push(`/${data.workspaceId}`);
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] text-[var(--muted)]">
        초대 정보를 불러오는 중...
      </div>
    );
  }

  if (error && !invite) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
        <div className="w-full max-w-[420px] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center">
          <h1 className="text-[20px] font-semibold">초대를 열 수 없습니다</h1>
          <p className="mt-3 text-[14px] text-[var(--muted)]">{error}</p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-lg bg-[var(--foreground)] px-4 py-2.5 text-[14px] font-medium text-[var(--background)]"
          >
            로그인으로 이동
          </Link>
        </div>
      </div>
    );
  }

  const acceptedLabel = invite?.acceptedBy?.name || invite?.acceptedBy?.email;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-[460px] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <div className="mb-6">
          <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
            Team Workspace Invite
          </p>
          <h1 className="mt-2 text-[28px] font-semibold tracking-tight">
            {invite?.workspaceName}
          </h1>
          <p className="mt-2 text-[14px] text-[var(--muted)]">
            {invite?.invitedBy} 님이 회원님을 {WORKSPACE_ROLE_LABELS[invite?.role || "member"]} 권한으로 초대했습니다.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-[13px]">
          <p className="text-[var(--muted)]">권한</p>
          <p className="mt-1 font-medium">{WORKSPACE_ROLE_LABELS[invite?.role || "member"]}</p>
          <p className="mt-4 text-[var(--muted)]">만료</p>
          <p className="mt-1 font-medium">{invite ? new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(invite.expiresAt)) : "-"}</p>
        </div>

        {error ? (
          <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-[12px] text-red-500">
            {error}
          </p>
        ) : null}

        {invite?.status === "accepted" ? (
          <div className="mt-6 space-y-3">
            <p className="text-[13px] text-[var(--muted)]">
              이미 수락된 초대입니다{acceptedLabel ? ` (${acceptedLabel})` : ""}.
            </p>
            <button
              onClick={() => router.push(`/${invite.workspaceId}`)}
              className="w-full rounded-lg bg-[var(--foreground)] px-4 py-2.5 text-[14px] font-medium text-[var(--background)]"
            >
              워크스페이스 열기
            </button>
          </div>
        ) : invite?.status === "expired" || invite?.status === "revoked" ? (
          <p className="mt-6 text-[13px] text-[var(--muted)]">
            이 초대는 현재 사용할 수 없습니다.
          </p>
        ) : sessionStatus !== "authenticated" ? (
          <div className="mt-6 space-y-3">
            <p className="text-[13px] text-[var(--muted)]">
              초대를 수락하려면 먼저 로그인하거나 회원가입해야 합니다.
            </p>
            <div className="flex gap-3">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                className="flex-1 rounded-lg bg-[var(--foreground)] px-4 py-2.5 text-center text-[14px] font-medium text-[var(--background)]"
              >
                로그인
              </Link>
              <Link
                href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                className="flex-1 rounded-lg border border-[var(--border)] px-4 py-2.5 text-center text-[14px] font-medium"
              >
                회원가입
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <p className="text-[13px] text-[var(--muted)]">
              {session?.user?.email} 계정으로 이 초대를 수락합니다.
            </p>
            <button
              onClick={() => void handleAccept()}
              disabled={accepting}
              className="w-full rounded-lg bg-[var(--foreground)] px-4 py-2.5 text-[14px] font-medium text-[var(--background)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              워크스페이스 참여하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

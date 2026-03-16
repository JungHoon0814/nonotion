"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [message, setMessage] = useState("워크스페이스 준비 중...");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status !== "authenticated") return;

    // 워크스페이스 확인 → 없으면 자동 생성 → 리다이렉트
    const init = async () => {
      const res = await fetch("/api/workspaces");
      const workspaces = await res.json();

      if (workspaces.length > 0) {
        router.replace(`/${workspaces[0].id}`);
        return;
      }

      // 첫 로그인: 기본 워크스페이스 자동 생성
      setMessage("워크스페이스를 만들고 있습니다...");
      const name = session?.user?.name
        ? `${session.user.name}의 워크스페이스`
        : "내 워크스페이스";

      const createRes = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (createRes.ok) {
        const ws = await createRes.json();
        router.replace(`/${ws.id}`);
      }
    };

    init();
  }, [status, session, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
        <p className="text-[13px] text-[var(--muted)]">{message}</p>
      </div>
    </div>
  );
}

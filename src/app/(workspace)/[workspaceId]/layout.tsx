"use client";

import { useState } from "react";
import Sidebar from "@/components/sidebar/Sidebar";
import { useParams } from "next/navigation";
import { Menu } from "lucide-react";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const workspaceId = params.workspaceId as string;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen">
      {/* 사이드바 — 데스크톱 항상 표시, 모바일 토글 */}
      <Sidebar
        workspaceId={workspaceId}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* 메인 콘텐츠 */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {/* 모바일 헤더 — lg 이하에서만 표시 */}
        <div className="flex items-center border-b border-[var(--border)] px-3 py-2 lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-1.5 transition hover:bg-[var(--sidebar-hover)]"
          >
            <Menu size={18} />
          </button>
          <span className="ml-2 text-[13px] font-medium">Team Workspace</span>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}

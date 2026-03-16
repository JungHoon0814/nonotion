"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "@/components/ThemeProvider";
import {
  type AppPageType,
  DEFAULT_PAGE_TITLE,
  getPageDisplayIcon,
} from "@/lib/page-metadata";
import { normalizePageSection } from "@/lib/page-sections";
import {
  Plus,
  Sun,
  Moon,
  LogOut,
  ChevronDown,
  Settings,
  Search,
  Home,
  Users,
  Trash2,
  Clock,
  UserPlus,
  X,
} from "lucide-react";
import MemberInviteDialog from "@/components/workspace/MemberInviteDialog";

interface PageItem {
  id: string;
  title: string;
  icon: string | null;
  pageType: AppPageType;
  parentId: string | null;
  sortOrder: number;
  section?: "PERSONAL" | "TEAM" | null;
  visibility: "PRIVATE" | "SHARED" | "WORKSPACE";
}

interface SidebarProps {
  workspaceId: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ workspaceId, isOpen = true, onClose }: SidebarProps) {
  const router = useRouter();
  const params = useParams();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const currentPageId = params.pageId as string | undefined;
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [showMemberInviteDialog, setShowMemberInviteDialog] = useState(false);
  const [createError, setCreateError] = useState("");

  const fetchPages = async () => {
    const res = await fetch(`/api/pages?workspaceId=${workspaceId}`);
    if (res.ok) setPages(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchPages();
  }, [workspaceId]);

  // 페이지 메타데이터 변경 이벤트 수신 — 제목/아이콘/타입이 즉시 반영되도록 유지
  useEffect(() => {
    const handler = (e: Event) => {
      const { pageId, title, icon, pageType } = (e as CustomEvent).detail;
      setPages((prev) =>
        prev.map((p) => (
          p.id === pageId
            ? {
                ...p,
                ...(title !== undefined ? { title } : {}),
                ...(icon !== undefined ? { icon } : {}),
                ...(pageType !== undefined ? { pageType } : {}),
              }
            : p
        ))
      );
    };
    window.addEventListener("page-changed", handler);
    return () => window.removeEventListener("page-changed", handler);
  }, []);

  // 드롭다운 외부 클릭 감지 — 메인 영역 포함 어디든 클릭 시 닫힘
  useEffect(() => {
    if (!showMenu) return;
    const handler = () => setShowMenu(false);
    // 같은 클릭으로 즉시 닫히는 것 방지
    const timer = setTimeout(() => document.addEventListener("click", handler), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handler);
    };
  }, [showMenu]);

  const handleNewPage = async (section: "personal" | "team") => {
    setCreateError("");
    const res = await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workspaceId, section }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setCreateError(data?.error || "페이지 생성에 실패했습니다.");
      return;
    }

    const page = await res.json();
    setPages((prev) => [...prev, page]);
    router.push(`/${workspaceId}/${page.id}`);
    onClose?.();
  };

  const handleDeletePage = async (pageId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("이 페이지를 삭제하시겠습니까?")) return;

    const res = await fetch(`/api/pages/${pageId}`, { method: "DELETE" });
    if (res.ok) {
      setPages((prev) => prev.filter((p) => p.id !== pageId));
      // 현재 보고 있는 페이지를 삭제했으면 홈으로
      if (currentPageId === pageId) {
        router.push(`/${workspaceId}`);
      }
    }
  };

  const navigateTo = (path: string) => {
    router.push(path);
    onClose?.();
  };

  const rootPages = pages.filter((p) => !p.parentId);
  const personalPages = rootPages.filter(
    (page) => normalizePageSection(page.section, page.visibility) === "PERSONAL"
  );
  const teamPages = rootPages.filter(
    (page) => normalizePageSection(page.section, page.visibility) === "TEAM"
  );
  const userName = session?.user?.name || "사용자";
  const userImage = (session?.user as any)?.image;
  const workspaceName = `${userName}의 워크스페이스`;

  return (
    <>
      {/* 모바일 오버레이 */}
      {isOpen && onClose && (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col border-r border-[var(--border)] bg-[var(--sidebar-bg)] transition-transform lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* ── 워크스페이스 헤더 ── */}
        <div className="relative border-b border-[var(--border)] p-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex flex-1 min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] font-medium transition hover:bg-[var(--sidebar-hover)]"
            >
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--accent)] text-[10px] font-bold text-white">
                {userName[0]?.toUpperCase()}
              </div>
              <span className="flex-1 truncate">{workspaceName}</span>
              <ChevronDown size={14} className="shrink-0 text-[var(--muted)]" />
            </button>
            {/* 모바일 닫기 */}
            {onClose && (
              <button onClick={onClose} className="rounded p-1 lg:hidden hover:bg-[var(--sidebar-hover)]">
                <X size={16} className="text-[var(--muted)]" />
              </button>
            )}
          </div>

          {/* 드롭다운 메뉴 */}
          {showMenu && (
              <div className="absolute left-3 right-3 top-14 z-[60] rounded-lg border border-[var(--border)] bg-[var(--background)] p-1 shadow-xl">
                {/* 유저 정보 */}
                <div className="flex items-center gap-2 border-b border-[var(--border)] px-3 py-2.5">
                  {userImage ? (
                    <img src={userImage} alt="" className="h-7 w-7 rounded-full" />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-[11px] font-bold text-white">
                      {userName[0]}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-medium">{userName}</p>
                    <p className="truncate text-[11px] text-[var(--muted)]">{session?.user?.email}</p>
                  </div>
                </div>
                {/* 테마 */}
                <button onClick={() => { toggleTheme(); setShowMenu(false); }}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[12px] transition hover:bg-[var(--sidebar-hover)]">
                  {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                  {theme === "dark" ? "라이트 모드" : "다크 모드"}
                </button>
                {/* 로그아웃 */}
                <button onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[12px] text-[var(--destructive)] transition hover:bg-[var(--sidebar-hover)]">
                  <LogOut size={14} /> 로그아웃
                </button>
              </div>
          )}
        </div>

        {/* ── 퀵 액션 ── */}
        <div className="space-y-0.5 p-2">
          <SidebarItem icon={<Search size={16} />} label="검색" disabled hint="⌘K · 준비 중" />
          <SidebarItem icon={<Home size={16} />} label="홈"
            onClick={() => navigateTo(`/${workspaceId}`)}
            active={!currentPageId} />
          <SidebarItem icon={<Clock size={16} />} label="최근 항목" disabled hint="준비 중" />
        </div>

        {/* ── 스크롤 영역 ── */}
        <div className="flex-1 overflow-y-auto">
          {createError ? (
            <div className="px-3 pt-3">
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-[11px] text-red-400">
                {createError}
              </div>
            </div>
          ) : null}

          {/* 개인 페이지 섹션 */}
          <div className="p-2 pb-0">
            <div className="mb-1 flex items-center justify-between px-2">
              <span className="text-[11px] font-medium text-[var(--muted)]">
                개인 페이지
              </span>
              <button onClick={() => handleNewPage("personal")}
                className="rounded p-0.5 text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)]"
                title="새 개인 페이지">
                <Plus size={14} />
              </button>
            </div>

            {loading ? (
              <p className="px-2 py-1 text-[12px] text-[var(--muted)]">불러오는 중...</p>
            ) : personalPages.length === 0 ? (
              <button onClick={() => handleNewPage("personal")}
                className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-4 text-[12px] text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)]">
                <Plus size={14} /> 첫 번째 개인 페이지를 만들어보세요
              </button>
            ) : (
              personalPages.map((page) => (
                <div key={page.id} className="group/page relative flex items-center">
                  <button
                  onClick={() => navigateTo(`/${workspaceId}/${page.id}`)}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition ${
                      currentPageId === page.id
                        ? "bg-[var(--sidebar-hover)] text-[var(--foreground)]"
                        : "text-[var(--muted-foreground)] hover:bg-[var(--sidebar-hover)]"
                    }`}>
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[15px]">
                      {getPageDisplayIcon(page.icon, page.pageType)}
                    </span>
                    <span className="flex-1 truncate">{getDisplayTitle(page.title)}</span>
                  </button>
                  {/* hover 시 삭제 버튼 */}
                  <button
                    onClick={(e) => handleDeletePage(page.id, e)}
                    className="absolute right-1 hidden rounded p-1 text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)] hover:text-[var(--destructive)] group-hover/page:block"
                    title="삭제"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* 팀스페이스 섹션 */}
          <div className="mt-2 p-2 pt-1">
            <div className="mb-1 flex items-center justify-between px-2">
              <span className="text-[11px] font-medium text-[var(--muted)]">
                팀스페이스
              </span>
              <button
                onClick={() => handleNewPage("team")}
                className="rounded p-0.5 text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)]"
                title="새 팀 페이지"
              >
                <Plus size={14} />
              </button>
            </div>

            {loading ? (
              <p className="px-2 py-1 text-[12px] text-[var(--muted)]">불러오는 중...</p>
            ) : teamPages.length === 0 ? (
              <button
                onClick={() => handleNewPage("team")}
                className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-4 text-[12px] text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)]"
              >
                <Users size={14} /> 팀과 함께 볼 첫 페이지를 만들어보세요
              </button>
            ) : (
              <div className="space-y-1 pt-1">
                {teamPages.map((page) => (
                  <div key={page.id} className="group/page relative flex items-center">
                    <button
                      onClick={() => navigateTo(`/${workspaceId}/${page.id}`)}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition ${
                        currentPageId === page.id
                          ? "bg-[var(--sidebar-hover)] text-[var(--foreground)]"
                          : "text-[var(--muted-foreground)] hover:bg-[var(--sidebar-hover)]"
                      }`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[15px]">
                        {getPageDisplayIcon(page.icon, page.pageType)}
                      </span>
                      <span className="flex-1 truncate">{getDisplayTitle(page.title)}</span>
                      <VisibilityPill visibility={page.visibility} />
                    </button>
                    <button
                      onClick={(e) => handleDeletePage(page.id, e)}
                      className="absolute right-1 hidden rounded p-1 text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)] hover:text-[var(--destructive)] group-hover/page:block"
                      title="삭제"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── 하단 메뉴 ── */}
        <div className="border-t border-[var(--border)] p-2 space-y-0.5">
          <SidebarItem icon={<Settings size={15} />} label="설정" disabled hint="준비 중" />
          <SidebarItem icon={<Trash2 size={15} />} label="휴지통" disabled hint="준비 중" />
          <SidebarItem icon={<Clock size={15} />} label="버전 관리" disabled hint="유료 기능 · 준비 중" />
        </div>

        {/* ── 멤버 초대 배너 ── */}
        <div className="border-t border-[var(--border)] p-3">
          <button
            onClick={() => setShowMemberInviteDialog(true)}
            className="flex w-full items-center gap-2 rounded-lg bg-[var(--card)] px-3 py-2.5 text-left text-[12px] transition hover:bg-[var(--card-hover)]"
          >
            <UserPlus size={14} className="shrink-0 text-[var(--accent)]" />
            <div className="flex-1">
              <p className="font-medium">멤버 초대</p>
              <p className="text-[11px] text-[var(--muted)]">팀원들과 협업하세요</p>
            </div>
          </button>
        </div>

        {/* ── 새 페이지 버튼 ── */}
        <div className="border-t border-[var(--border)] p-2">
          <button onClick={() => handleNewPage("personal")}
            className="flex w-full items-center justify-center gap-2 rounded-md py-2 text-[12px] text-[var(--muted)] transition hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)]">
            <Plus size={14} /> 새 개인 페이지
          </button>
        </div>
      </aside>

      <MemberInviteDialog
        workspaceId={workspaceId}
        open={showMemberInviteDialog}
        onClose={() => setShowMemberInviteDialog(false)}
      />
    </>
  );
}

function VisibilityPill({
  visibility,
}: {
  visibility: PageItem["visibility"];
}) {
  if (visibility !== "SHARED") {
    return null;
  }

  return (
    <span className="rounded bg-[var(--card)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
      공유
    </span>
  );
}

function getDisplayTitle(title: string) {
  if (!title || title === "Untitled") {
    return DEFAULT_PAGE_TITLE;
  }

  return title;
}

/* ── 사이드바 아이템 컴포넌트 ── */
function SidebarItem({
  icon,
  label,
  onClick,
  active = false,
  disabled = false,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={`group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] transition ${
        disabled
          ? "cursor-default text-[var(--muted)] opacity-60"
          : active
            ? "bg-[var(--sidebar-hover)] font-medium text-[var(--foreground)]"
            : "text-[var(--muted-foreground)] hover:bg-[var(--sidebar-hover)]"
      }`}
      title={hint}
    >
      <span className="shrink-0">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {disabled && hint && (
        <span className="hidden text-[10px] text-[var(--muted)] group-hover:inline">
          {hint.split("·").pop()?.trim()}
        </span>
      )}
    </button>
  );
}

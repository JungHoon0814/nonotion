"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import {
  FileText,
  Users,
  Sparkles,
  ArrowRight,
  BookOpen,
  ListTodo,
  Lock,
  UsersRound,
} from "lucide-react";
import { useState } from "react";

const TEMPLATES = [
  {
    id: "blank",
    section: "personal",
    icon: <FileText size={20} />,
    pageIcon: "📝",
    pageType: "NOTE",
    color: "blue",
    title: "개인 메모",
    desc: "나만 보는 메모와 초안을 빠르게 정리하세요",
    content: undefined,
  },
  {
    id: "todo",
    section: "personal",
    icon: <ListTodo size={20} />,
    pageIcon: "✅",
    pageType: "TASK",
    color: "violet",
    title: "개인 할 일",
    desc: "오늘 해야 할 업무를 개인 체크리스트로 관리하세요",
    content: [
      { type: "heading", content: "✅ 개인 할 일", props: { level: 1 } },
      { type: "paragraph", content: "" },
      { type: "heading", content: "오늘 할 일", props: { level: 2 } },
      { type: "checkListItem", content: "", props: { checked: false } },
      { type: "checkListItem", content: "", props: { checked: false } },
      { type: "checkListItem", content: "", props: { checked: false } },
      { type: "paragraph", content: "" },
      { type: "heading", content: "메모", props: { level: 2 } },
      { type: "bulletListItem", content: "" },
      { type: "paragraph", content: "" },
    ],
  },
  {
    id: "meeting",
    section: "team",
    icon: <BookOpen size={20} />,
    pageIcon: "🗒️",
    pageType: "MEETING",
    color: "emerald",
    title: "팀 회의록",
    desc: "회의 내용과 결정 사항을 팀과 바로 공유하세요",
    content: [
      { type: "heading", content: "📋 팀 회의록", props: { level: 1 } },
      { type: "paragraph", content: "" },
      { type: "heading", content: "참석자", props: { level: 2 } },
      { type: "bulletListItem", content: "" },
      { type: "paragraph", content: "" },
      { type: "heading", content: "안건", props: { level: 2 } },
      { type: "numberedListItem", content: "" },
      { type: "paragraph", content: "" },
      { type: "heading", content: "결정 사항", props: { level: 2 } },
      { type: "checkListItem", content: "", props: { checked: false } },
      { type: "paragraph", content: "" },
      { type: "heading", content: "다음 단계", props: { level: 2 } },
      { type: "checkListItem", content: "", props: { checked: false } },
    ],
  },
  {
    id: "project",
    section: "team",
    icon: <UsersRound size={20} />,
    pageIcon: "🚀",
    pageType: "PROJECT",
    color: "amber",
    title: "팀 작업 보드",
    desc: "함께 진행하는 작업 상태를 한 문서에서 관리하세요",
    content: [
      { type: "heading", content: "🧩 팀 작업 보드", props: { level: 1 } },
      { type: "paragraph", content: "" },
      { type: "heading", content: "이번 주 우선순위", props: { level: 2 } },
      { type: "checkListItem", content: "", props: { checked: false } },
      { type: "checkListItem", content: "", props: { checked: false } },
      { type: "paragraph", content: "" },
      { type: "heading", content: "막힌 이슈", props: { level: 2 } },
      { type: "bulletListItem", content: "" },
    ],
  },
];

const colorMap: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-500",
  emerald: "bg-emerald-500/10 text-emerald-500",
  violet: "bg-violet-500/10 text-violet-500",
  amber: "bg-amber-500/10 text-amber-500",
};

export default function WorkspaceIndexPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { workspaceId } = useParams();
  const firstName = session?.user?.name?.split(" ")[0] || "반갑습니다";
  const [creating, setCreating] = useState<string | null>(null);
  const [createError, setCreateError] = useState("");

  const handleCreateFromTemplate = async (template: (typeof TEMPLATES)[0]) => {
    if (creating) return;
    setCreating(template.id);
    setCreateError("");

    const body = {
      workspaceId,
      title: template.id === "blank" ? "제목 없음" : template.title,
      section: template.section,
      pageType: template.pageType,
      icon: template.pageIcon,
    };

    const res = await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setCreateError(data?.error || "페이지 생성에 실패했습니다.");
      setCreating(null);
      return;
    }

    const page = await res.json();
    if (template.content) {
      const contentRes = await fetch(`/api/pages/${page.id}/content`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: template.content, version: 1 }),
      });

      if (!contentRes.ok) {
        const data = await contentRes.json().catch(() => null);
        setCreateError(data?.error || "페이지 내용 초기화에 실패했습니다.");
      }
    }

    router.push(`/${workspaceId}/${page.id}`);
    setCreating(null);
  };

  const personalTemplates = TEMPLATES.filter((template) => template.section === "personal");
  const teamTemplates = TEMPLATES.filter((template) => template.section === "team");

  return (
    <div className="flex h-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-[760px]">
        {/* 인사 */}
        <div className="mb-10">
          <span className="text-[40px]">👋</span>
          <h1 className="mt-3 text-[28px] font-bold tracking-tight">
            {firstName}님, 환영합니다!
          </h1>
          <p className="mt-2 text-[15px] text-[var(--muted)]">
            Team Workspace에서 문서를 작성하고, 프로젝트를 관리하고, 팀과 협업하세요.
          </p>
        </div>

        {/* 템플릿으로 시작 */}
        <div className="grid gap-6 md:grid-cols-2">
          <SectionCard
            eyebrow="개인 페이지"
            title="나만 보는 메모와 작업"
            description="초안, 개인 TODO, 개인 연구 메모처럼 혼자 정리하는 문서를 분리합니다."
            icon={<Lock size={16} />}
            templates={personalTemplates}
            creating={creating}
            onCreate={handleCreateFromTemplate}
            colorMap={colorMap}
          />

          <SectionCard
            eyebrow="팀 워크스페이스"
            title="함께 보는 실행 문서"
            description="회의록, 프로젝트 보드, 팀 운영 문서를 따로 쌓아서 현재 작업 상태를 모두가 같이 봅니다."
            icon={<Users size={16} />}
            templates={teamTemplates}
            creating={creating}
            onCreate={handleCreateFromTemplate}
            colorMap={colorMap}
          />
        </div>

        {createError ? (
          <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-[13px] text-red-400">
            {createError}
          </div>
        ) : null}

        {/* 힌트 */}
        <div className="mt-8 flex items-center gap-2 text-[12px] text-[var(--muted)]">
          <Sparkles size={12} />
          <span>
            왼쪽 사이드바에서도 개인 페이지와 팀스페이스 문서가 각각 분리되어 표시됩니다
          </span>
        </div>
      </div>
    </div>
  );
}

function SectionCard({
  eyebrow,
  title,
  description,
  icon,
  templates,
  creating,
  onCreate,
  colorMap,
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  templates: (typeof TEMPLATES)[number][];
  creating: string | null;
  onCreate: (template: (typeof TEMPLATES)[number]) => void;
  colorMap: Record<string, string>;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="mb-5">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--muted)]">
          {icon}
          {eyebrow}
        </div>
        <h2 className="text-[20px] font-semibold tracking-tight">{title}</h2>
        <p className="mt-2 text-[13px] leading-6 text-[var(--muted)]">{description}</p>
      </div>

      <div className="space-y-3">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onCreate(template)}
            disabled={!!creating}
            className="group flex w-full items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-left transition hover:border-[var(--accent)] hover:bg-[var(--card-hover)] disabled:opacity-50"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colorMap[template.color]}`}>
              {template.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[14px] font-medium">{template.title}</p>
              <p className="text-[12px] text-[var(--muted)]">{template.desc}</p>
            </div>
            <ArrowRight size={16} className="shrink-0 text-[var(--muted)] opacity-0 transition group-hover:opacity-100" />
          </button>
        ))}
      </div>
    </div>
  );
}

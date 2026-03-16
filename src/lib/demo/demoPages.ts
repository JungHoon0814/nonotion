import { PartialBlock } from "@blocknote/core";

export interface DemoPageData {
  id: string;
  title: string;
  icon?: string;
  content: PartialBlock[];
  children?: DemoPageData[];
}

export const demoPages: DemoPageData[] = [
  {
    id: "welcome",
    title: "시작하기",
    icon: "👋",
    content: [
      { type: "heading", content: "Team Workspace에 오신 것을 환영합니다 👋" },
      { type: "paragraph", content: "이 에디터를 자유롭게 체험해보세요." },
      { type: "heading", props: { level: 2 }, content: "✨ 사용해보기" },
      { type: "bulletListItem", content: "슬래시(/)를 눌러 새로운 블록을 추가해보세요" },
      { type: "bulletListItem", content: "블록 왼쪽의 핸들을 드래그해서 순서를 바꿔보세요" },
      { type: "bulletListItem", content: "텍스트를 선택하면 서식 툴바가 나타납니다" },
      { type: "heading", props: { level: 2 }, content: "📋 체크리스트" },
      { type: "checkListItem", content: "블록 에디터 체험하기" },
      { type: "checkListItem", content: "드래그 앤 드롭 시도하기" },
      { type: "checkListItem", content: "팀 워크스페이스 가입하기" },
      { type: "paragraph", content: "" },
    ],
    children: [
      {
        id: "team-intro",
        title: "팀 소개",
        content: [
          { type: "heading", content: "팀 소개" },
          { type: "paragraph", content: "우리 팀은 빠르게 움직이며 좋은 제품을 만듭니다." },
          { type: "heading", props: { level: 2 }, content: "팀 구성" },
          { type: "bulletListItem", content: "PM — 제품 방향성과 우선순위 결정" },
          { type: "bulletListItem", content: "Frontend — React/TypeScript 기반 UI 개발" },
          { type: "bulletListItem", content: "Backend — API 설계 및 인프라 관리" },
          { type: "paragraph", content: "" },
        ],
      },
      {
        id: "onboarding",
        title: "온보딩 가이드",
        content: [
          { type: "heading", content: "온보딩 가이드" },
          { type: "paragraph", content: "새로운 팀원을 위한 시작 가이드입니다." },
          { type: "checkListItem", content: "워크스페이스 초대 수락" },
          { type: "checkListItem", content: "팀 소개 문서 읽기" },
          { type: "checkListItem", content: "개발 환경 세팅" },
          { type: "paragraph", content: "" },
        ],
      },
    ],
  },
  {
    id: "project",
    title: "프로젝트 현황",
    icon: "📊",
    content: [
      { type: "heading", content: "프로젝트 현황" },
      { type: "paragraph", content: "현재 진행 중인 프로젝트의 전체 상태입니다." },
      { type: "checkListItem", content: "MVP 블록 에디터 — 완료" },
      { type: "checkListItem", content: "사이드바 네비게이션 — 진행 중" },
      { type: "checkListItem", content: "실시간 협업 (Yjs) — 예정" },
      { type: "paragraph", content: "" },
    ],
    children: [
      {
        id: "milestone",
        title: "Q1 마일스톤",
        content: [
          { type: "heading", content: "Q1 마일스톤" },
          { type: "heading", props: { level: 2 }, content: "1월" },
          { type: "checkListItem", content: "프로젝트 킥오프 및 기술 스택 확정" },
          { type: "heading", props: { level: 2 }, content: "2월" },
          { type: "checkListItem", content: "블록 에디터 MVP" },
          { type: "checkListItem", content: "데모 페이지 공개" },
          { type: "heading", props: { level: 2 }, content: "3월" },
          { type: "checkListItem", content: "베타 런칭" },
          { type: "paragraph", content: "" },
        ],
      },
      {
        id: "tech-stack",
        title: "기술 스택 정리",
        content: [
          { type: "heading", content: "기술 스택" },
          { type: "heading", props: { level: 2 }, content: "Frontend" },
          { type: "bulletListItem", content: "Next.js 15 + React 19 + TypeScript" },
          { type: "bulletListItem", content: "BlockNote (ProseMirror 기반)" },
          { type: "heading", props: { level: 2 }, content: "Backend" },
          { type: "bulletListItem", content: "Next.js API Routes + PostgreSQL + Prisma" },
          { type: "paragraph", content: "" },
        ],
      },
      {
        id: "api-docs",
        title: "API 문서",
        content: [
          { type: "heading", content: "API 문서" },
          { type: "codeBlock", props: { language: "typescript" }, content: "GET /api/pages/:id/content\nPUT /api/pages/:id/content\n{ content: JSON, version: number }" },
          { type: "paragraph", content: "" },
        ],
      },
    ],
  },
  {
    id: "meeting",
    title: "회의록",
    icon: "📝",
    content: [
      { type: "heading", content: "회의록" },
      { type: "heading", props: { level: 2 }, content: "2025-02-18 스프린트 회의" },
      { type: "paragraph", content: "참석: PM, Frontend, Backend, Design" },
      { type: "numberedListItem", content: "데모 페이지 피드백 검토" },
      { type: "numberedListItem", content: "사이드바 UX 개선 방향 논의" },
      { type: "heading", props: { level: 3 }, content: "Action Items" },
      { type: "checkListItem", content: "사이드바 페이지 전환 구현 — Frontend" },
      { type: "checkListItem", content: "⌘K 커맨드 팔레트 설계 — Design" },
      { type: "paragraph", content: "" },
    ],
  },
  {
    id: "design-system",
    title: "디자인 시스템",
    icon: "🎨",
    content: [
      { type: "heading", content: "디자인 시스템" },
      { type: "heading", props: { level: 2 }, content: "컬러" },
      { type: "bulletListItem", content: "Background: #0a0a0a / Sidebar: #111111" },
      { type: "bulletListItem", content: "Accent: #2563eb (Blue-600)" },
      { type: "heading", props: { level: 2 }, content: "타이포그래피" },
      { type: "bulletListItem", content: "Font: Inter (에디터), System (UI)" },
      { type: "bulletListItem", content: "Size: 13px (UI), 16px (본문)" },
      { type: "paragraph", content: "" },
    ],
  },
  {
    id: "deploy",
    title: "배포 가이드",
    icon: "🚀",
    content: [
      { type: "heading", content: "배포 가이드" },
      { type: "codeBlock", props: { language: "bash" }, content: "git clone repo && cd workspace\nnpm install && npm run dev" },
      { type: "heading", props: { level: 2 }, content: "프로덕션" },
      { type: "numberedListItem", content: "환경 변수 설정 (.env.production)" },
      { type: "numberedListItem", content: "npm run build && npm start" },
      { type: "paragraph", content: "" },
    ],
  },
];

export function findPageById(id: string): DemoPageData | undefined {
  for (const page of demoPages) {
    if (page.id === id) return page;
    if (page.children) {
      const child = page.children.find((c) => c.id === id);
      if (child) return child;
    }
  }
  return undefined;
}

import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* ─── Navbar ─── */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/[0.06] bg-[#09090b]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[13px] font-bold text-black">
                T
              </div>
              <span className="text-[15px] font-semibold tracking-tight">
                Team Workspace
              </span>
            </Link>
            <div className="hidden items-center gap-6 text-[13px] text-zinc-500 md:flex">
              <Link href="/demo" className="transition hover:text-zinc-200">
                기능
              </Link>
              <span className="cursor-default text-zinc-700">가격</span>
              <span className="cursor-default text-zinc-700">문서</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-[13px] text-zinc-400 transition hover:text-white"
            >
              로그인
            </Link>
            <Link
              href="/demo"
              className="rounded-lg bg-white px-3.5 py-1.5 text-[13px] font-medium text-black transition hover:bg-zinc-200"
            >
              시작하기
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="relative flex flex-col items-center px-6 pt-32 pb-20">
        {/* 배지 */}
        <div className="mb-6 flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="text-[12px] text-zinc-400">
            현재 Early Access 진행 중
          </span>
        </div>

        <h1 className="max-w-2xl text-center text-[44px] font-bold leading-[1.1] tracking-tight sm:text-[56px]">
          문서 작업,{" "}
          <span className="bg-gradient-to-r from-zinc-200 to-zinc-500 bg-clip-text text-transparent">
            더 빠르게
          </span>
        </h1>

        <p className="mt-5 max-w-lg text-center text-[17px] leading-relaxed text-zinc-400">
          블록 에디터 기반의 팀 워크스페이스.{" "}
          <br className="hidden sm:block" />
          느린 로딩, 과한 기능 대신{" "}
          <span className="text-zinc-300">빠른 편집과 깔끔한 구조</span>에
          집중합니다.
        </p>

        <div className="mt-8 flex items-center gap-3">
          <Link
            href="/demo"
            className="rounded-lg bg-white px-5 py-2.5 text-[14px] font-semibold text-black transition hover:bg-zinc-200"
          >
            데모 체험하기
          </Link>
          <Link
            href="/signup"
            className="rounded-lg border border-zinc-800 px-5 py-2.5 text-[14px] font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white"
          >
            무료로 시작
          </Link>
        </div>

        {/* ─── Product Screenshot (CSS Mock) ─── */}
        <div className="relative mt-16 w-full max-w-4xl">
          {/* 글로우 효과 */}
          <div className="absolute -inset-x-20 -top-20 h-72 bg-gradient-to-b from-blue-500/[0.07] via-transparent to-transparent blur-3xl" />

          <div className="relative overflow-hidden rounded-xl border border-zinc-800/80 bg-[#111113] shadow-2xl shadow-black/50">
            {/* 윈도우 타이틀 바 */}
            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
              <div className="flex gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <div className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              </div>
              <div className="ml-4 flex-1">
                <div className="mx-auto w-48 rounded-md bg-zinc-800/60 px-3 py-1 text-center text-[11px] text-zinc-500">
                  app.teamworkspace.io
                </div>
              </div>
            </div>

            {/* 앱 UI 목업 */}
            <div className="flex h-[380px] sm:h-[440px]">
              {/* 미니 사이드바 */}
              <div className="hidden w-[200px] flex-shrink-0 border-r border-white/[0.06] bg-[#0f0f11] p-3 sm:block">
                <div className="mb-3 flex items-center gap-2">
                  <div className="h-5 w-5 rounded bg-gradient-to-br from-blue-500 to-blue-700 text-center text-[9px] font-bold leading-5 text-white">
                    T
                  </div>
                  <span className="text-[12px] font-medium text-zinc-300">
                    Team Workspace
                  </span>
                </div>
                <div className="mb-4 rounded bg-zinc-800/40 px-2 py-1 text-[11px] text-zinc-600">
                  검색 ⌘K
                </div>
                <div className="space-y-0.5 text-[12px]">
                  <SidebarItem active>📋 프로젝트 현황</SidebarItem>
                  <SidebarItem indent>Q1 마일스톤</SidebarItem>
                  <SidebarItem indent>기술 스택 정리</SidebarItem>
                  <SidebarItem>📝 회의록</SidebarItem>
                  <SidebarItem>🎨 디자인 시스템</SidebarItem>
                  <SidebarItem>🚀 배포 가이드</SidebarItem>
                </div>
              </div>

              {/* 에디터 영역 */}
              <div className="flex-1 overflow-hidden p-6 sm:p-8">
                <div className="max-w-lg">
                  <h2 className="mb-1 text-[22px] font-bold text-white sm:text-[26px]">
                    프로젝트 현황
                  </h2>
                  <p className="mb-5 text-[13px] text-zinc-500">
                    현재 진행 중인 프로젝트의 전체 상태를 확인합니다.
                  </p>

                  <div className="space-y-2.5">
                    <CheckItem done>MVP 블록 에디터 구현</CheckItem>
                    <CheckItem done>사이드바 네비게이션</CheckItem>
                    <CheckItem done>한국어 로컬라이제이션</CheckItem>
                    <CheckItem>실시간 협업 (Yjs 연동)</CheckItem>
                    <CheckItem>권한 관리 시스템</CheckItem>
                  </div>

                  <div className="mt-6 rounded-lg border border-zinc-800/60 bg-zinc-900/40 p-3">
                    <code className="text-[12px] leading-relaxed text-zinc-400">
                      <span className="text-blue-400">GET</span>{" "}
                      /api/pages/:id/content
                      <br />
                      <span className="text-emerald-400">PUT</span>{" "}
                      /api/pages/:id/content
                    </code>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Why Section ─── */}
      <section className="mx-auto max-w-4xl px-6 py-20">
        <div className="grid gap-12 sm:grid-cols-3 sm:gap-8">
          <WhyItem
            number="01"
            title="즉시 반응"
            desc="모든 인터랙션이 150ms 이내. 블록 생성, 드래그, 슬래시 명령 — 타이핑 속도를 따라갑니다."
          />
          <WhyItem
            number="02"
            title="팀에 집중"
            desc="워크스페이스, 페이지 트리, 권한 관리. 팀 문서에 필요한 것만 넣었습니다."
          />
          <WhyItem
            number="03"
            title="개발자 친화"
            desc="마크다운 호환, 코드 블록 하이라이팅, 키보드 중심 조작. API를 통한 연동도 지원합니다."
          />
        </div>
      </section>

      {/* ─── Built With Section ─── */}
      <section className="border-t border-zinc-800/60 py-16">
        <div className="mx-auto max-w-4xl px-6">
          <p className="mb-6 text-center text-[12px] uppercase tracking-widest text-zinc-600">
            기반 기술
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[13px] text-zinc-500">
            <span>Next.js 15</span>
            <span className="text-zinc-800">·</span>
            <span>React 19</span>
            <span className="text-zinc-800">·</span>
            <span>BlockNote</span>
            <span className="text-zinc-800">·</span>
            <span>PostgreSQL</span>
            <span className="text-zinc-800">·</span>
            <span>Prisma</span>
            <span className="text-zinc-800">·</span>
            <span>TypeScript</span>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20">
        <div className="mx-auto max-w-lg px-6 text-center">
          <h2 className="text-[28px] font-bold tracking-tight sm:text-[32px]">
            지금 바로 체험해보세요
          </h2>
          <p className="mt-3 text-[15px] text-zinc-500">
            가입 없이 데모에서 에디터를 직접 사용해볼 수 있습니다.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link
              href="/demo"
              className="rounded-lg bg-white px-6 py-2.5 text-[14px] font-semibold text-black transition hover:bg-zinc-200"
            >
              데모 열기 →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-zinc-800/60 py-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 text-[12px] text-zinc-600">
          <span>© 2025 Team Workspace by Dexon</span>
          <div className="flex gap-4">
            <span className="cursor-default">이용약관</span>
            <span className="cursor-default">개인정보처리방침</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ─── Sub Components ─── */

function SidebarItem({
  children,
  active,
  indent,
}: {
  children: React.ReactNode;
  active?: boolean;
  indent?: boolean;
}) {
  return (
    <div
      className={`rounded px-2 py-1 ${indent ? "ml-4" : ""} ${
        active
          ? "bg-white/[0.08] text-zinc-200"
          : "text-zinc-500"
      }`}
    >
      {children}
    </div>
  );
}

function CheckItem({
  children,
  done,
}: {
  children: React.ReactNode;
  done?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5 text-[13px]">
      <div
        className={`flex h-4 w-4 items-center justify-center rounded border ${
          done
            ? "border-blue-500/40 bg-blue-500/20 text-blue-400"
            : "border-zinc-700 bg-transparent"
        }`}
      >
        {done && (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path
              d="M2 5L4 7L8 3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <span className={done ? "text-zinc-400 line-through" : "text-zinc-300"}>
        {children}
      </span>
    </div>
  );
}

function WhyItem({
  number,
  title,
  desc,
}: {
  number: string;
  title: string;
  desc: string;
}) {
  return (
    <div>
      <span className="text-[12px] font-medium text-zinc-600">{number}</span>
      <h3 className="mt-1 text-[16px] font-semibold text-zinc-100">
        {title}
      </h3>
      <p className="mt-2 text-[14px] leading-relaxed text-zinc-500">{desc}</p>
    </div>
  );
}

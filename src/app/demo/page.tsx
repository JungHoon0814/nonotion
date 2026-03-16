"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { DemoSidebar } from "@/components/sidebar/DemoSidebar";
import { findPageById, demoPages } from "@/lib/demo/demoPages";
import {
  AlignCenter,
  AlignJustify,
  Maximize2,
} from "lucide-react";

const DemoEditor = dynamic(
  () => import("@/components/editor/DemoEditor"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-gray-600 text-[13px]">
        에디터 로딩 중...
      </div>
    ),
  }
);

type PageWidth = "compact" | "standard" | "wide";

const widthConfig: Record<PageWidth, { max: string; label: string }> = {
  compact:  { max: "max-w-[660px]",  label: "좁게" },
  standard: { max: "max-w-[860px]",  label: "표준" },
  wide:     { max: "max-w-full",     label: "넓게" },
};

export default function DemoPage() {
  const [activePageId, setActivePageId] = useState("welcome");
  const [pageWidth, setPageWidth] = useState<PageWidth>("standard");

  const activePage = useMemo(
    () => findPageById(activePageId) ?? demoPages[0],
    [activePageId]
  );

  const breadcrumb = useMemo(() => {
    for (const page of demoPages) {
      if (page.id === activePageId) return [page.title];
      const child = page.children?.find((c) => c.id === activePageId);
      if (child) return [page.title, child.title];
    }
    return [activePage.title];
  }, [activePageId, activePage]);

  const widthClass = widthConfig[pageWidth].max;

  return (
    <div className="flex h-screen bg-[#0a0a0a]">
      <DemoSidebar
        activePageId={activePageId}
        onPageChange={setActivePageId}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* ─── 상단 바 ─── */}
        <header className="flex h-11 flex-shrink-0 items-center justify-between border-b border-white/[0.06] px-4">
          {/* 브레드크럼 */}
          <div className="flex items-center gap-1 text-[13px] text-zinc-500">
            {breadcrumb.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span className="text-zinc-700">/</span>}
                <span className={i === breadcrumb.length - 1 ? "text-zinc-300" : ""}>
                  {crumb}
                </span>
              </span>
            ))}
          </div>

          {/* 우측 컨트롤 */}
          <div className="flex items-center gap-2">
            {/* 폭 토글 */}
            <div className="flex items-center rounded-md border border-white/[0.06] bg-white/[0.02]">
              {(Object.keys(widthConfig) as PageWidth[]).map((w) => (
                <button
                  key={w}
                  onClick={() => setPageWidth(w)}
                  className={`px-2 py-1 text-[11px] transition-colors ${
                    pageWidth === w
                      ? "text-zinc-200"
                      : "text-zinc-600 hover:text-zinc-400"
                  }`}
                  title={widthConfig[w].label}
                >
                  {w === "compact" && <AlignCenter size={13} />}
                  {w === "standard" && <AlignJustify size={13} />}
                  {w === "wide" && <Maximize2 size={13} />}
                </button>
              ))}
            </div>

            <div className="mx-1 h-4 w-px bg-white/[0.06]" />

            <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-medium text-blue-400">
              데모
            </span>
            <span className="hidden text-[11px] text-zinc-600 lg:block">
              저장되지 않음
            </span>
            <a
              href="/login"
              className="rounded-md bg-white px-2.5 py-1 text-[12px] font-medium text-black transition hover:bg-zinc-200"
            >
              시작하기
            </a>
          </div>
        </header>

        {/* ─── 에디터 = 페이지 전체 ─── */}
        <main className="flex-1 overflow-y-auto">
          <div
            className={`mx-auto ${widthClass} px-8 py-10 transition-[max-width] duration-200 ease-out`}
          >
            <DemoEditor key={activePageId} content={activePage.content} />
          </div>
        </main>
      </div>
    </div>
  );
}

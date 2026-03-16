"use client";

import { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  FileText,
  Plus,
  Search,
  MoreHorizontal,
} from "lucide-react";
import { demoPages, DemoPageData } from "@/lib/demo/demoPages";

interface Props {
  activePageId: string;
  onPageChange: (pageId: string) => void;
}

export function DemoSidebar({ activePageId, onPageChange }: Props) {
  return (
    <aside className="flex h-screen w-[260px] flex-shrink-0 flex-col border-r border-white/[0.06] bg-[#111111]">
      {/* 워크스페이스 헤더 */}
      <div className="flex items-center justify-between px-3 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-gradient-to-br from-blue-500 to-blue-700 text-[11px] font-bold text-white">
            T
          </div>
          <span className="text-[13px] font-medium text-gray-200">
            Team Workspace
          </span>
        </div>
        <button className="rounded p-1 text-gray-500 hover:bg-white/[0.06] hover:text-gray-300">
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* 검색 */}
      <div className="px-2 pb-1">
        <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-gray-500 hover:bg-white/[0.06]">
          <Search size={14} />
          <span>검색</span>
          <kbd className="ml-auto rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-gray-600">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* 페이지 트리 */}
      <div className="flex-1 overflow-y-auto px-2 py-1">
        <div className="mb-1 px-2 pt-3 text-[11px] font-medium uppercase tracking-wider text-gray-600">
          페이지
        </div>
        {demoPages.map((page) => (
          <PageItem
            key={page.id}
            page={page}
            depth={0}
            activePageId={activePageId}
            onPageChange={onPageChange}
          />
        ))}
      </div>

      {/* 새 페이지 버튼 */}
      <div className="border-t border-white/[0.06] px-2 py-2">
        <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-gray-500 hover:bg-white/[0.06] hover:text-gray-300">
          <Plus size={14} />
          <span>새 페이지</span>
        </button>
      </div>
    </aside>
  );
}

function PageItem({
  page,
  depth,
  activePageId,
  onPageChange,
}: {
  page: DemoPageData;
  depth: number;
  activePageId: string;
  onPageChange: (id: string) => void;
}) {
  const hasChildren = page.children && page.children.length > 0;
  const hasActiveChild = page.children?.some((c) => c.id === activePageId);
  const [expanded, setExpanded] = useState(depth === 0 || !!hasActiveChild);
  const isActive = page.id === activePageId;

  const handleClick = () => {
    onPageChange(page.id);
    if (hasChildren && !expanded) {
      setExpanded(true);
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(!expanded);
  };

  return (
    <div>
      <div
        className={`group flex items-center gap-1 rounded-md px-2 py-[5px] text-[13px] cursor-pointer transition-colors duration-100 ${
          isActive
            ? "bg-white/[0.08] text-white"
            : "text-gray-400 hover:bg-white/[0.04] hover:text-gray-200"
        }`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        onClick={handleClick}
      >
        {/* 토글 화살표 */}
        <span
          className="flex h-4 w-4 items-center justify-center"
          onClick={hasChildren ? handleToggle : undefined}
        >
          {hasChildren ? (
            expanded ? (
              <ChevronDown size={12} className="text-gray-600" />
            ) : (
              <ChevronRight size={12} className="text-gray-600" />
            )
          ) : null}
        </span>

        {/* 아이콘 */}
        <span className="flex h-5 w-5 items-center justify-center text-[14px]">
          {page.icon || <FileText size={14} className="text-gray-600" />}
        </span>

        {/* 제목 */}
        <span className="flex-1 truncate">{page.title}</span>

        {/* 호버 시 액션 */}
        <span className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
          <button
            className="rounded p-0.5 hover:bg-white/[0.08]"
            onClick={(e) => e.stopPropagation()}
          >
            <Plus size={12} className="text-gray-500" />
          </button>
          <button
            className="rounded p-0.5 hover:bg-white/[0.08]"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreHorizontal size={12} className="text-gray-500" />
          </button>
        </span>
      </div>

      {/* 자식 페이지 */}
      {expanded && hasChildren && (
        <div>
          {page.children!.map((child) => (
            <PageItem
              key={child.id}
              page={child}
              depth={depth + 1}
              activePageId={activePageId}
              onPageChange={onPageChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}

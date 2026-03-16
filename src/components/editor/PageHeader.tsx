"use client";

import { useEffect, useRef, useState } from "react";
import { Share2, MoreHorizontal, MessageSquare, Clock, Star, ChevronDown, Plus } from "lucide-react";
import {
  type AppPageStatus,
  type AppPageType,
  DEFAULT_PAGE_TITLE,
  PAGE_COVER_OPTIONS,
  PAGE_ICON_OPTIONS,
  PAGE_STATUS_OPTIONS,
  PAGE_TYPE_OPTIONS,
  formatDueDateValue,
  getCoverStyle,
  getPageTypeLabel,
} from "@/lib/page-metadata";
import { getPageSectionLabel, normalizePageSection } from "@/lib/page-sections";
import { PAGE_TEMPLATE_EVENT } from "@/lib/page-templates";

interface WorkspaceMember {
  id: string;
  name: string | null;
}

interface PageHeaderProps {
  pageId: string;
  initialTitle: string;
  initialIcon?: string | null;
  initialCoverImage?: string | null;
  initialPageType?: AppPageType;
  initialStatus?: AppPageStatus;
  initialDueDate?: string | null;
  initialAssigneeId?: string | null;
  initialPropertiesVisible?: boolean;
  members?: WorkspaceMember[];
  section?: "PERSONAL" | "TEAM" | null;
  visibility?: "PRIVATE" | "SHARED" | "WORKSPACE";
  onPageChange: (updates: Record<string, unknown>) => void;
}

export default function PageHeader({
  pageId,
  initialTitle,
  initialIcon,
  initialCoverImage,
  initialPageType = "NOTE",
  initialStatus = "NONE",
  initialDueDate,
  initialAssigneeId,
  initialPropertiesVisible = false,
  members = [],
  section,
  visibility = "PRIVATE",
  onPageChange,
}: PageHeaderProps) {
  const [title, setTitle] = useState(getDisplayTitle(initialTitle));
  const [icon, setIcon] = useState(initialIcon?.trim() || "");
  const [coverImage, setCoverImage] = useState(initialCoverImage || "");
  const [pageType, setPageType] = useState<AppPageType>(initialPageType);
  const [status, setStatus] = useState<AppPageStatus>(initialStatus);
  const [dueDate, setDueDate] = useState(formatDueDateValue(initialDueDate));
  const [assigneeId, setAssigneeId] = useState(initialAssigneeId || "");
  const [propertiesVisible, setPropertiesVisible] = useState(initialPropertiesVisible);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout>(null);

  useEffect(() => {
    setTitle(getDisplayTitle(initialTitle));
  }, [initialTitle]);

  useEffect(() => {
    setPageType(initialPageType);
    setIcon(initialIcon?.trim() || "");
  }, [initialIcon, initialPageType]);

  useEffect(() => {
    setCoverImage(initialCoverImage || "");
  }, [initialCoverImage]);

  useEffect(() => {
    setStatus(initialStatus);
  }, [initialStatus]);

  useEffect(() => {
    setDueDate(formatDueDateValue(initialDueDate));
  }, [initialDueDate]);

  useEffect(() => {
    setAssigneeId(initialAssigneeId || "");
  }, [initialAssigneeId]);

  useEffect(() => {
    setPropertiesVisible(initialPropertiesVisible);
  }, [initialPropertiesVisible]);

  const persistPage = async (updates: Record<string, unknown>) => {
    const res = await fetch(`/api/pages/${pageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    if (res.ok) {
      onPageChange(updates);
    }

    return res.ok;
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    const nextTitle = nextValue.trim() || DEFAULT_PAGE_TITLE;
    setTitle(nextValue);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void persistPage({ title: nextTitle });
    }, 500);
  };

  const handleIconChange = async (nextIcon: string) => {
    setIcon(nextIcon);
    setShowIconPicker(false);
    await persistPage({ icon: nextIcon });
  };

  const handleIconRemove = async () => {
    setIcon("");
    setShowIconPicker(false);
    await persistPage({ icon: null });
  };

  const handleCoverChange = async (nextCoverImage: string | null) => {
    setCoverImage(nextCoverImage || "");
    setShowCoverPicker(false);
    await persistPage({ coverImage: nextCoverImage });
  };

  const handleCoverUrlAdd = async () => {
    const nextUrl = window.prompt("커버 이미지 URL을 입력하세요");
    if (!nextUrl) {
      return;
    }

    const sanitizedUrl = nextUrl.trim();
    if (!sanitizedUrl) {
      return;
    }

    await handleCoverChange(sanitizedUrl);
  };

  const handlePageTypeChange = async (nextPageType: AppPageType) => {
    setPageType(nextPageType);
    const persisted = await persistPage({ pageType: nextPageType });
    if (persisted && nextPageType !== "NOTE") {
      requestTemplateApply(nextPageType);
    }
  };

  const handleStatusChange = async (nextStatus: AppPageStatus) => {
    setStatus(nextStatus);
    await persistPage({ status: nextStatus });
  };

  const handleDueDateChange = async (nextDueDate: string) => {
    setDueDate(nextDueDate);
    await persistPage({ dueDate: nextDueDate || null });
  };

  const handleAssigneeChange = async (nextAssigneeId: string) => {
    setAssigneeId(nextAssigneeId);
    await persistPage({ assigneeId: nextAssigneeId || null });
  };

  const hasFilledProperties =
    pageType !== "NOTE" ||
    status !== "NONE" ||
    Boolean(assigneeId) ||
    Boolean(dueDate);
  const canHideProperties = pageType === "NOTE" && !hasFilledProperties;
  const shouldShowProperties = propertiesVisible || hasFilledProperties;
  const coverStyle = getCoverStyle(coverImage);
  const normalizedSection = normalizePageSection(section, visibility);
  const isPersonalPage = normalizedSection === "PERSONAL";

  const handlePropertiesToggle = async () => {
    const nextVisible = canHideProperties ? !propertiesVisible : true;
    setPropertiesVisible(nextVisible);
    await persistPage({ propertiesVisible: nextVisible });
  };

  const requestTemplateApply = (nextPageType: AppPageType, force = false) => {
    window.dispatchEvent(new CustomEvent(PAGE_TEMPLATE_EVENT, {
      detail: {
        pageId,
        pageType: nextPageType,
        force,
      },
    }));
  };

  return (
    <div className="w-full pb-4 pt-3">
      <div className="flex items-center justify-between gap-4 px-6 md:px-10">
        <div className="flex min-w-0 items-center gap-2 text-[14px] font-medium text-[var(--muted)]">
          <PageLocationBadge section={section} visibility={visibility} />
          <span aria-hidden>/</span>
          <span>{getPageTypeLabel(pageType)}</span>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <HeaderButton icon={<Star size={16} />} hint="즐겨찾기 · 준비 중" disabled />
          <HeaderButton icon={<Clock size={16} />} hint="버전 기록 · 준비 중" disabled />
          <HeaderButton icon={<MessageSquare size={16} />} hint="댓글 · 준비 중" disabled />
          <button
            disabled={isPersonalPage}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[15px] font-medium transition ${
              isPersonalPage
                ? "cursor-not-allowed text-[var(--muted)] opacity-50"
                : "text-[var(--muted)] hover:bg-[var(--sidebar-hover)]"
            }`}
            title={isPersonalPage ? "개인 페이지는 공유할 수 없습니다." : "공유 · 준비 중"}
          >
            <Share2 size={14} /> 공유
          </button>
          <HeaderButton icon={<MoreHorizontal size={15} />} hint="더보기" />
        </div>
      </div>

      {coverStyle ? (
        <button
          onClick={() => setShowCoverPicker((prev) => !prev)}
          className="mt-3 flex h-[300px] w-full overflow-hidden border-y border-[var(--border)]"
          title="커버 변경"
        >
          <div className="h-full w-full" style={{ background: coverStyle }} />
        </button>
      ) : null}

      <div className="px-6 md:px-10">
        {icon ? (
          <button
            onClick={() => {
              setShowIconPicker((prev) => !prev);
              setShowCoverPicker(false);
            }}
            className={`flex h-12 w-12 items-center justify-center rounded-[18px] border border-[var(--border)] bg-[var(--card)] text-[26px] shadow-[0_8px_20px_rgba(0,0,0,0.18)] transition hover:border-[var(--accent)] hover:bg-[var(--card-hover)] ${
              coverStyle ? "-mt-6 mb-4" : "mb-4 mt-5"
            }`}
            title="페이지 아이콘"
          >
            {icon}
          </button>
        ) : (
          <div className={coverStyle ? "pt-5" : "pt-5"} />
        )}

        <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[16px] text-[var(--muted)]">
          {!icon ? (
            <GhostAction
              label="아이콘 추가"
              onClick={() => {
                setShowIconPicker((prev) => !prev);
                setShowCoverPicker(false);
              }}
            />
          ) : null}
          <GhostAction
            label={coverImage ? "커버 변경" : "커버 추가"}
            onClick={() => {
              setShowCoverPicker((prev) => !prev);
              setShowIconPicker(false);
            }}
          />
          <GhostAction
            label={shouldShowProperties && canHideProperties ? "속성 숨기기" : "속성 추가"}
            onClick={() => void handlePropertiesToggle()}
          />
          {pageType !== "NOTE" ? (
            <GhostAction
              label="템플릿 적용"
              onClick={() => requestTemplateApply(pageType, true)}
            />
          ) : null}
          <GhostAction label="댓글 추가" icon={<MessageSquare size={14} />} disabled />
        </div>

        {showIconPicker ? (
          <PickerTray className="mb-4 grid-cols-6">
            {PAGE_ICON_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => void handleIconChange(emoji)}
                className="flex h-11 items-center justify-center rounded-xl border border-transparent text-[22px] transition hover:border-[var(--accent)] hover:bg-[var(--card)]"
                title={`아이콘 ${emoji}`}
              >
                {emoji}
              </button>
            ))}
            <button
              onClick={() => void handleIconRemove()}
              className="col-span-6 rounded-xl border border-[var(--border)] px-3 py-2 text-[12px] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
            >
              아이콘 제거
            </button>
          </PickerTray>
        ) : null}

        {showCoverPicker ? (
          <PickerTray className="mb-5 grid-cols-2 md:grid-cols-5">
            {PAGE_COVER_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => void handleCoverChange(option.value)}
                className="overflow-hidden rounded-2xl border border-[var(--border)] text-left transition hover:border-[var(--accent)]"
                title={option.label}
              >
                <div className="h-20 w-full" style={{ background: option.background }} />
                <div className="px-3 py-2 text-[12px] font-medium text-[var(--muted)]">
                  {option.label}
                </div>
              </button>
            ))}
            <button
              onClick={() => void handleCoverUrlAdd()}
              className="rounded-2xl border border-dashed border-[var(--border)] px-3 py-2 text-[12px] font-medium text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
            >
              이미지 URL 추가
            </button>
            <button
              onClick={() => void handleCoverChange(null)}
              className="rounded-2xl border border-[var(--border)] px-3 py-2 text-[12px] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--foreground)]"
            >
              커버 제거
            </button>
          </PickerTray>
        ) : null}

        <input
          value={title}
          onChange={handleTitleChange}
          placeholder={DEFAULT_PAGE_TITLE}
          className="w-full bg-transparent text-[36px] font-bold leading-[1.08] tracking-tight outline-none placeholder:text-[var(--muted)] md:text-[44px]"
        />

        {shouldShowProperties ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <InlineProperty label="문서 타입">
              <select
                value={pageType}
                onChange={(e) => void handlePageTypeChange(e.target.value as AppPageType)}
                className="w-full bg-transparent text-[13px] font-medium outline-none"
              >
                {PAGE_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </InlineProperty>

            <InlineProperty label="상태">
              <select
                value={status}
                onChange={(e) => void handleStatusChange(e.target.value as AppPageStatus)}
                className="w-full bg-transparent text-[13px] font-medium outline-none"
              >
                {PAGE_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </InlineProperty>

            <InlineProperty label="담당자">
              <select
                value={assigneeId}
                onChange={(e) => void handleAssigneeChange(e.target.value)}
                className="w-full bg-transparent text-[13px] font-medium outline-none"
              >
                <option value="">담당자 없음</option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name || "이름 없음"}
                  </option>
                ))}
              </select>
            </InlineProperty>

            <InlineProperty label="마감일">
              <div className="relative">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => void handleDueDateChange(e.target.value)}
                  className="w-full bg-transparent pr-5 text-[13px] font-medium outline-none"
                />
                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
              </div>
            </InlineProperty>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function PageLocationBadge({
  section,
  visibility,
}: {
  section?: "PERSONAL" | "TEAM" | null;
  visibility: "PRIVATE" | "SHARED" | "WORKSPACE";
}) {
  return <span>{getPageSectionLabel(section, visibility)}</span>;
}

function InlineProperty({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-[148px] rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2">
      <p className="mb-1 text-[11px] font-medium text-[var(--muted)]">{label}</p>
      {children}
    </div>
  );
}

function GhostAction({
  label,
  icon = <Plus size={14} />,
  disabled = false,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={`inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-[15px] font-medium transition ${
        disabled
          ? "cursor-default text-[var(--muted)] opacity-50"
          : "text-[var(--muted)] hover:text-[var(--foreground)]"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function PickerTray({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`grid gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-4 ${className}`}>
      {children}
    </div>
  );
}

function getDisplayTitle(title: string) {
  if (!title || title === "Untitled") {
    return DEFAULT_PAGE_TITLE;
  }

  return title;
}

function HeaderButton({
  icon,
  hint,
  disabled = false,
  onClick,
}: {
  icon: React.ReactNode;
  hint?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={`rounded-md p-2 transition ${
        disabled
          ? "cursor-default text-[var(--muted)] opacity-50"
          : "text-[var(--muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--foreground)]"
      }`}
      title={hint}
    >
      {icon}
    </button>
  );
}

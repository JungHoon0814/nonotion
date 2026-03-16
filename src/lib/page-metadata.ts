export const DEFAULT_PAGE_TITLE = "제목 없음";

export const PAGE_TYPES = ["NOTE", "MEETING", "TASK", "WIKI", "PROJECT"] as const;
export type AppPageType = (typeof PAGE_TYPES)[number];

export const PAGE_STATUSES = [
  "NONE",
  "TODO",
  "IN_PROGRESS",
  "REVIEW",
  "DONE",
] as const;
export type AppPageStatus = (typeof PAGE_STATUSES)[number];

export const PAGE_TYPE_OPTIONS: Array<{
  value: AppPageType;
  label: string;
  defaultIcon: string;
}> = [
  { value: "NOTE", label: "메모", defaultIcon: "📝" },
  { value: "MEETING", label: "회의록", defaultIcon: "🗒️" },
  { value: "TASK", label: "작업 문서", defaultIcon: "✅" },
  { value: "WIKI", label: "위키", defaultIcon: "📚" },
  { value: "PROJECT", label: "프로젝트", defaultIcon: "🚀" },
];

export const PAGE_STATUS_OPTIONS: Array<{
  value: AppPageStatus;
  label: string;
}> = [
  { value: "NONE", label: "상태 없음" },
  { value: "TODO", label: "할 일" },
  { value: "IN_PROGRESS", label: "진행 중" },
  { value: "REVIEW", label: "검토 중" },
  { value: "DONE", label: "완료" },
];

export const PAGE_ICON_OPTIONS = [
  "📝",
  "📌",
  "✅",
  "📚",
  "🚀",
  "💡",
  "📅",
  "🧩",
  "📊",
  "🗂️",
  "🧠",
  "🗒️",
] as const;

export function getDefaultPageType(section?: "personal" | "team"): AppPageType {
  return "NOTE";
}

export const PAGE_COVER_OPTIONS = [
  {
    value: "sand",
    label: "샌드",
    background:
      "linear-gradient(135deg, rgba(196,151,74,0.95), rgba(116,82,32,0.92))",
  },
  {
    value: "forest",
    label: "포레스트",
    background:
      "linear-gradient(135deg, rgba(32,87,76,0.98), rgba(10,33,32,0.95))",
  },
  {
    value: "ocean",
    label: "오션",
    background:
      "linear-gradient(135deg, rgba(37,99,235,0.95), rgba(15,23,42,0.95))",
  },
  {
    value: "sunset",
    label: "선셋",
    background:
      "linear-gradient(135deg, rgba(249,115,22,0.95), rgba(127,29,29,0.92))",
  },
  {
    value: "graphite",
    label: "그래파이트",
    background:
      "linear-gradient(135deg, rgba(64,64,64,0.98), rgba(15,15,15,0.95))",
  },
] as const;

export function getCoverStyle(coverImage?: string | null) {
  if (!coverImage) {
    return null;
  }

  const preset = PAGE_COVER_OPTIONS.find((option) => option.value === coverImage);
  if (preset) {
    return preset.background;
  }

  return `linear-gradient(rgba(15, 15, 15, 0.22), rgba(15, 15, 15, 0.28)), url("${coverImage}") center / cover no-repeat`;
}

export function getPageTypeLabel(type?: string | null) {
  return PAGE_TYPE_OPTIONS.find((option) => option.value === type)?.label || "메모";
}

export function getPageStatusLabel(status?: string | null) {
  return PAGE_STATUS_OPTIONS.find((option) => option.value === status)?.label || "상태 없음";
}

export function getDefaultPageIcon(type?: string | null) {
  return PAGE_TYPE_OPTIONS.find((option) => option.value === type)?.defaultIcon || "📝";
}

export function getPageDisplayIcon(icon?: string | null, type?: string | null) {
  return icon?.trim() || getDefaultPageIcon(type);
}

export function formatDueDateValue(value?: string | Date | null) {
  if (!value) {
    return "";
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

export function formatDueDateLabel(value?: string | Date | null) {
  if (!value) {
    return "날짜 없음";
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "날짜 없음";
  }

  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
  }).format(date);
}

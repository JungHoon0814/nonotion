export const PAGE_SECTIONS = ["PERSONAL", "TEAM"] as const;
export type AppPageSection = (typeof PAGE_SECTIONS)[number];

export function normalizePageSection(
  section?: string | null,
  visibility?: string | null
): AppPageSection {
  if (section === "PERSONAL" || section === "TEAM") {
    return section;
  }

  return visibility === "PRIVATE" ? "PERSONAL" : "TEAM";
}

export function getPageSectionLabel(
  section?: string | null,
  visibility?: string | null
) {
  return normalizePageSection(section, visibility) === "PERSONAL"
    ? "개인 페이지"
    : "팀스페이스";
}

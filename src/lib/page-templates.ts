import type { PartialBlock } from "@blocknote/core";
import type { AppPageType } from "@/lib/page-metadata";

export const PAGE_TEMPLATE_EVENT = "page-template-request";

export interface PageTemplateEventDetail {
  pageId: string;
  pageType: AppPageType;
  force?: boolean;
}

function textBlock(text: string) {
  return [{ type: "text" as const, text, styles: {} }];
}

export function getPageTemplateBlocks(pageType: AppPageType): PartialBlock[] {
  switch (pageType) {
    case "MEETING":
      return [
        { type: "heading", props: { level: 2 }, content: textBlock("회의 개요") },
        { type: "bulletListItem", content: textBlock("일시: ") },
        { type: "bulletListItem", content: textBlock("참석자: ") },
        { type: "bulletListItem", content: textBlock("목적: ") },
        { type: "heading", props: { level: 2 }, content: textBlock("안건") },
        { type: "numberedListItem", content: textBlock("안건 1") },
        { type: "heading", props: { level: 2 }, content: textBlock("결정 사항") },
        { type: "bulletListItem", content: textBlock("결정 내용을 정리하세요") },
        { type: "heading", props: { level: 2 }, content: textBlock("다음 액션") },
        { type: "checkListItem", props: { checked: false }, content: textBlock("담당자와 마감일을 정리하세요") },
      ];
    case "TASK":
      return [
        { type: "heading", props: { level: 2 }, content: textBlock("작업 목표") },
        { type: "paragraph", content: textBlock("이번 작업에서 달성해야 할 내용을 간단히 적어두세요.") },
        { type: "heading", props: { level: 2 }, content: textBlock("진행 체크리스트") },
        { type: "checkListItem", props: { checked: false }, content: textBlock("첫 번째 작업") },
        { type: "checkListItem", props: { checked: false }, content: textBlock("리뷰할 항목") },
        { type: "heading", props: { level: 2 }, content: textBlock("의존성 / 메모") },
        { type: "bulletListItem", content: textBlock("관련 문서 또는 선행 작업") },
      ];
    case "WIKI":
      return [
        { type: "heading", props: { level: 2 }, content: textBlock("요약") },
        { type: "paragraph", content: textBlock("이 문서의 핵심 내용을 한두 문장으로 정리하세요.") },
        { type: "heading", props: { level: 2 }, content: textBlock("핵심 내용") },
        { type: "bulletListItem", content: textBlock("핵심 포인트 1") },
        { type: "bulletListItem", content: textBlock("핵심 포인트 2") },
        { type: "heading", props: { level: 2 }, content: textBlock("관련 문서") },
        { type: "bulletListItem", content: textBlock("참고 문서 링크 또는 관련 페이지") },
      ];
    case "PROJECT":
      return [
        { type: "heading", props: { level: 2 }, content: textBlock("프로젝트 개요") },
        { type: "paragraph", content: textBlock("프로젝트 목적과 배경을 정리하세요.") },
        { type: "heading", props: { level: 2 }, content: textBlock("목표") },
        { type: "bulletListItem", content: textBlock("핵심 목표 1") },
        { type: "bulletListItem", content: textBlock("핵심 목표 2") },
        { type: "heading", props: { level: 2 }, content: textBlock("주요 일정") },
        { type: "checkListItem", props: { checked: false }, content: textBlock("마일스톤 1") },
        { type: "checkListItem", props: { checked: false }, content: textBlock("마일스톤 2") },
        { type: "heading", props: { level: 2 }, content: textBlock("리스크 / 이슈") },
        { type: "bulletListItem", content: textBlock("현재 리스크를 기록하세요") },
      ];
    case "NOTE":
    default:
      return [{ type: "paragraph" }];
  }
}

export function shouldUseStructuredTemplate(pageType: AppPageType) {
  return pageType !== "NOTE";
}

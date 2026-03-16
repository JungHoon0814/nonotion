"use client";

import { useEffect, useRef, useState } from "react";
import { ko } from "@blocknote/core/locales";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useAutoSave } from "@/hooks/useAutoSave";
import type { AppPageType } from "@/lib/page-metadata";
import {
  PAGE_TEMPLATE_EVENT,
  type PageTemplateEventDetail,
  getPageTemplateBlocks,
  shouldUseStructuredTemplate,
} from "@/lib/page-templates";
import { useTheme } from "@/components/ThemeProvider";
import "./editor-overrides.css";

interface BlockEditorProps {
  pageId: string;
  initialContent?: any;
  initialVersion?: number;
  pageType?: AppPageType;
}

export default function BlockEditor({
  pageId,
  initialContent,
  initialVersion = 1,
  pageType = "NOTE",
}: BlockEditorProps) {
  const [version, setVersion] = useState(initialVersion);
  const { theme } = useTheme();
  const initialTemplateAppliedRef = useRef(false);

  const editor = useCreateBlockNote({
    initialContent:
      initialContent?.type === "doc"
        ? undefined
        : initialContent,
    dictionary: ko,
  });

  const { debouncedSave, saveNow } = useAutoSave({
    pageId,
    version,
    onVersionUpdate: setVersion,
  });

  const handleChange = () => {
    const content = editor.document;
    debouncedSave(content);
  };

  useEffect(() => {
    const applyTemplate = async (nextPageType: AppPageType, force = false) => {
      const isBlank = isBlankDocument(editor.document);
      if (!force && !isBlank) {
        return;
      }

      if (force && !isBlank) {
        const shouldOverwrite = window.confirm("현재 본문을 템플릿으로 덮어쓸까요?");
        if (!shouldOverwrite) {
          return;
        }
      }

      const templateBlocks = getPageTemplateBlocks(nextPageType);
      editor.replaceBlocks(editor.document, templateBlocks);
      await saveNow(editor.document);
    };

    const handleTemplateRequest = (event: Event) => {
      const customEvent = event as CustomEvent<PageTemplateEventDetail>;
      if (customEvent.detail.pageId !== pageId) {
        return;
      }

      void applyTemplate(
        customEvent.detail.pageType,
        customEvent.detail.force
      );
    };

    window.addEventListener(PAGE_TEMPLATE_EVENT, handleTemplateRequest);

    return () => {
      window.removeEventListener(PAGE_TEMPLATE_EVENT, handleTemplateRequest);
    };
  }, [editor, pageId, saveNow]);

  useEffect(() => {
    if (initialTemplateAppliedRef.current) {
      return;
    }

    if (!shouldUseStructuredTemplate(pageType) || !isBlankDocument(editor.document)) {
      initialTemplateAppliedRef.current = true;
      return;
    }

    initialTemplateAppliedRef.current = true;
    const templateBlocks = getPageTemplateBlocks(pageType);
    editor.replaceBlocks(editor.document, templateBlocks);
    void saveNow(editor.document);
  }, [editor, pageType, saveNow]);

  return (
    <div className="editor-wrapper w-full px-6 pb-16 md:px-10">
      <BlockNoteView
        editor={editor}
        onChange={handleChange}
        theme={theme === "light" ? "light" : "dark"}
      />
    </div>
  );
}

function isBlankDocument(blocks: any[]) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return true;
  }

  return blocks.every(isBlankBlock);
}

function isBlankBlock(block: any): boolean {
  const hasText =
    Array.isArray(block?.content) &&
    block.content.some(
      (item: any) => item?.type === "text" && item?.text?.trim().length > 0
    );

  const hasChildren =
    Array.isArray(block?.children) &&
    block.children.some((child: any) => !isBlankBlock(child));

  return !hasText && !hasChildren;
}

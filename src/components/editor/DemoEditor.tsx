"use client";

import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import { PartialBlock } from "@blocknote/core";
import { ko } from "@blocknote/core/locales";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import "./editor-overrides.css";

interface Props {
  content: PartialBlock[];
}

export default function DemoEditor({ content }: Props) {
  const editor = useCreateBlockNote({
    initialContent: content as any,
    dictionary: ko,
  });

  return (
    <div className="demo-editor-root">
      <BlockNoteView editor={editor} theme="dark" />
    </div>
  );
}

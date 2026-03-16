"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import PageHeader from "@/components/editor/PageHeader";

const BlockEditor = dynamic(
  () => import("@/components/editor/BlockEditor"),
  { ssr: false }
);

export default function PageEditorPage() {
  const params = useParams();
  const pageId = params.pageId as string;
  const [pageData, setPageData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await fetch(`/api/pages/${pageId}/content`);
      if (res.ok) {
        setPageData(await res.json());
      } else {
        setError("페이지를 불러올 수 없습니다");
      }
      setLoading(false);
    };
    load();
  }, [pageId]);

  const handlePageChange = (updates: Record<string, unknown>) => {
    setPageData((prev: any) => (prev ? { ...prev, ...updates } : prev));

    window.dispatchEvent(new CustomEvent("page-changed", {
      detail: { pageId, ...updates },
    }));
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-[var(--muted)]">
        로딩 중...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-[var(--destructive)]">
        {error}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <PageHeader
          pageId={pageId}
          initialTitle={pageData?.title || "제목 없음"}
          initialIcon={pageData?.icon}
          initialCoverImage={pageData?.coverImage}
          initialPageType={pageData?.pageType}
          initialStatus={pageData?.status}
          initialDueDate={pageData?.dueDate}
          initialAssigneeId={pageData?.assigneeId}
          initialPropertiesVisible={pageData?.propertiesVisible}
          members={pageData?.members || []}
          section={pageData?.section}
          visibility={pageData?.visibility}
          onPageChange={handlePageChange}
        />
        <BlockEditor
          pageId={pageId}
          initialContent={pageData?.content}
          initialVersion={pageData?.version}
          pageType={pageData?.pageType}
        />
      </div>
    </div>
  );
}

import { Suspense } from "react";
import ComparisonAuth from "./components/ComparisonAuth";
import PageLoading from "@/app/components/PageLoading";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "제품 비교",
  description: "두 제품의 공통 성분과 고유 성분을 비교하고 성분 메모를 확인할 수 있습니다."
};

interface PageProps {
  searchParams: Promise<{ interestId?: string | string[] }>;
}

function ComparisonPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<PageLoading message="제품 비교를 불러오고 있어요." />}>
      <ComparisonAuth searchParams={searchParams} />
    </Suspense>
  );
}

export default ComparisonPage;
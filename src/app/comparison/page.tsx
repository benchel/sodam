import { Suspense } from "react";
import ComparisonAuth from "./components/ComparisonAuth";
import PageLoading from "@/app/components/PageLoading";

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
import { Suspense } from "react";
import ComparisonAuth from "./components/ComparisonAuth";
import PageLoading from "@/app/components/PageLoading";

function ComparisonPage() {
  return (
    <Suspense fallback={<PageLoading message="제품 비교를 불러오고 있어요." />}>
      <ComparisonAuth />
    </Suspense>
  );
}

export default ComparisonPage;
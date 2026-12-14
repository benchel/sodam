import { Suspense } from "react";
import ComparisonAuth from "./components/ComparisonAuth";

function ComparisonPage() {
  return (
    <Suspense fallback={null}>
      <ComparisonAuth />
    </Suspense>
  );
}

export default ComparisonPage;
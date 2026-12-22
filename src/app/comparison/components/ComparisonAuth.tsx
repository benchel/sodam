import { getUser } from "@/utils/supabase/getUser";
import ComparisonContent from "./ComparisonContent";
import { listIngredientMemos, listInterestProducts } from "../server/queries";

interface ComparisonAuthProps {
  searchParams: Promise<{ interestId?: string | string[] }>;
}

async function ComparisonAuth({ searchParams }: ComparisonAuthProps) {
  const user = await getUser();

  // 사용자가 없으면 렌더링하지 않음
  if (!user) return;

  // URL에서 관심 제품 ID 추출
  const { interestId } = await searchParams;

  // 관심 제품 및 성분 메모 병렬 조회
  const [productsResult, memosResult] = await Promise.all([
    listInterestProducts(user.id)
      .then((data) => ({
        data,
        error: "",
      }))
      .catch((err) => {
        console.error("관심 제품 조회 실패:", err);

        return {
          data: [],
          error: "관심 제품을 불러오지 못했습니다.",
        };
      }),

    listIngredientMemos(user.id)
      .then((data) => ({
        data,
        error: "",
      }))
      .catch((err) => {
        console.error("성분 메모 조회 실패:", err);

        return {
          data: [],
          error: "성분 메모를 불러오지 못했습니다.",
        };
      }),
  ]);

  // 전달받은 ID가 본인의 관심 제품 목록에 존재하는지 확인
  const initialProductId = typeof interestId === "string" && productsResult.data.some((product) => product.id === interestId) ? interestId : "";

  // 사용자 정보, 조회 결과 및 오류 메시지 전달
  return (
    <ComparisonContent
      initialProductId={initialProductId}
      key={`${user.id}:${initialProductId}`}
      userId={user.id}
      savedProducts={productsResult.data}
      memos={memosResult.data}
      error={productsResult.error}
      memoError={memosResult.error}
    />
  );
}

export default ComparisonAuth;
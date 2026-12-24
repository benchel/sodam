import { Suspense } from "react";
import { listInterestProducts } from "@/app/comparison/server/queries";
import PageLoading from "@/app/components/PageLoading";
import { getUser } from "@/utils/supabase/getUser";
import FavoritesClient, { type FavoritesInitialState } from "./FavoritesClient";
import FavoritesHeader, { mainClass } from "./FavoritesHeader";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "관심 제품",
  description: "저장한 관심 제품을 확인하고 관리할 수 있습니다.",
};

export const instant = false;

export default function Page() {
  // 제목·버튼은 Suspense 밖에 두고 목록 영역만 교체해, 로딩 중 버튼에 둔 포커스가 사라지지 않게 한다.
  return (
    <main className={mainClass}>
      <FavoritesHeader />
      <Suspense fallback={<PageLoading section size={48} message="관심 제품을 불러오고 있어요." />}>
        <FavoritesList />
      </Suspense>
    </main>
  );
}

// 서버에서 로그인 사용자를 확인하고 해당 회원의 관심 제품만 조회한다.
async function FavoritesList() {
  const user = await getUser();
  let initialState: FavoritesInitialState = { status: "unauthorized" };

  if (user) {
    try {
      initialState = { status: "ready", products: await listInterestProducts(user.id), ownerId: user.id };
    } catch (error) {
      // 조회 실패는 빈 목록과 구분해 다시 시도할 수 있게 한다.
      console.error("관심제품 목록 조회 실패:", error);
      initialState = { status: "error" };
    }
  }

  // 사용자가 바뀌면 새로 렌더링해 이전 사용자의 화면 상태를 이어받지 않는다.
  return <FavoritesClient key={user?.id ?? "guest"} ownerId={user?.id ?? null} initialState={initialState} />;
}

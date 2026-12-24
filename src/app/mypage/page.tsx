
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/utils/supabase/getUser";
import { pool } from "@/utils/db/postgre-sql";
import type { InterestProduct, InterestProductRow } from "@/types/interest";
import type { IngredientMemo, IngredientMemoRow } from "@/types/ingredient";
import PageLoading from "../components/PageLoading";
import MyPageContent from "./MyPageContent";
import { Metadata } from "next";



export const metadata: Metadata = {
  title: "마이페이지",
  description: "회원 정보와 관심 제품, 성분 메모를 확인하고 관리할 수 있습니다.",
};

/*
마이페이지
- 로그인한 사용자 정보는 서버에서 한 번만 가져와서(getUser) 화면으로 넘김.
- 관심 제품, 성분 메모도 서버에서 DB로 바로 불러와서 넘김.
  (화면이 뜬 뒤에 브라우저가 API를 따로 부르지 않아도 돼서, 처음부터 목록이 채워진 채로 보임)
- 로그인 여부 확인은 proxy.ts가 먼저 실행.
*/

export default function MyPage() {
  return (
    // getUser()와 DB 조회는 요청마다 실행되는 값.
    // 즉, <Suspense> 안에서 불러야 Next.js가 경고하지 않음.
    <Suspense fallback={<PageLoading />}>
      <MyPageLoader />
    </Suspense>
  );
}

/* 내 관심 제품 목록 */
async function loadFavorites(userId: string): Promise<InterestProduct[]> {
  const { rows } = await pool.query<InterestProductRow>(
    `SELECT id, category, product_name, ingredient_list, created_at
     FROM public.interest_product
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC`,
    [userId],
  );
  return rows.map((row) => ({ ...row, created_at: row.created_at.toISOString() }));
}

/* 내 성분 메모 목록 */
async function loadMemos(userId: string): Promise<IngredientMemo[]> {
  const { rows } = await pool.query<IngredientMemoRow>(
    `SELECT id, ingredient_name, memo, created_at
     FROM public.ingredient_memo
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC`,
    [userId],
  );
  return rows.map((row) => ({ ...row, created_at: row.created_at.toISOString() }));
}

async function MyPageLoader() {
  const user = await getUser();

  // proxy.ts가 이미 막아 주지만, 혹시 모를 경우를 위한 안전장치
  if (!user) redirect("/sign-in?next=/mypage");

  // 관심 제품과 성분 메모를 동시에 불러오기
  // 둘 중 하나가 실패해도 나머지 결과는 그대로 받을 수 있음
  const [favoritesResult, memosResult] = await Promise.allSettled([
    loadFavorites(user.id),
    loadMemos(user.id),
  ]);

  // 실패한 쪽은 null로 넘김 -> 화면에서 "불러오지 못했어요" 표시
  const favorites = favoritesResult.status === "fulfilled" ? favoritesResult.value : null;
  const memos = memosResult.status === "fulfilled" ? memosResult.value : null;
  if (favoritesResult.status === "rejected") console.error("관심 제품 목록 조회 실패:", favoritesResult.reason);
  if (memosResult.status === "rejected") console.error("성분 메모 목록 조회 실패:", memosResult.reason);

  return (
    <MyPageContent
      user={{
        id: user.id, // 프로필 사진을 "사용자ID/" 폴더에 저장할 때 사용
        nickname: user.user_metadata?.nickname ?? "",  // 회원가입 및 회원정보 변경 때 저장한 닉네임
        email: user.email ?? "",
        profileImage: user.user_metadata?.profile_image ?? null,  // 업로드한 프로필 사진(없으면 기본 이미지)
      }}
      favorites={favorites}
      memos={memos}
    />
  );
}
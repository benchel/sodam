import { cache, Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { pool } from "@/utils/db/postgre-sql";
import { getUser } from "@/utils/supabase/getUser";
import type { InterestProductRow } from "@/types/interest";
import DetailClient from "./DetailClient";
import PageLoading from "@/app/components/PageLoading";
import { isValidInterestId } from "@/app/api/interest/common";
import { Metadata } from "next";

const detailMetadata: Metadata = {
  title: "관심 제품 상세",
  description: "저장한 관심 제품의 상세 정보와 성분을 확인할 수 있습니다.",
};

// generateMetadata와 ProductDetail이 같은 요청에서 함께 호출해도 DB는 한 번만 조회한다.
const getProduct = cache(async (id: string, userId: string) => {
  const { rows } = await pool.query<InterestProductRow>(
    "SELECT id, category, product_name, ingredient_list, created_at FROM public.interest_product WHERE id = $1 AND user_id = $2",
    [id, userId],
  );
  return rows[0] ?? null;
});

// 제품이 없을 때 여기서도 notFound()를 호출해야 탭 제목이 not-found.tsx의 제목으로 바뀐다.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (!isValidInterestId(id)) notFound();
  const user = await getUser();
  // 비로그인은 ProductDetail이 로그인 페이지로 보내므로 기본 제목만 둔다.
  if (user && !(await getProduct(id, user.id))) notFound();
  return detailMetadata;
}

export const instant = false;

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading message="제품을 불러오고 있어요." />}><ProductDetail params={params} /></Suspense>;
}

async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidInterestId(id)) notFound();
  const user = await getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/mypage/favorites/${id}`)}`);
  const row = await getProduct(id, user.id);
  if (!row) notFound();
  const product = { ...row, created_at: row.created_at.toISOString() };
  return <DetailClient product={product} ownerId={user.id} />;
}
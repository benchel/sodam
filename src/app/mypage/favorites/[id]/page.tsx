import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { pool } from "@/utils/db/postgre-sql";
import { getUser } from "@/utils/supabase/getUser";
import type { InterestProductRow } from "@/types/interest";
import DetailClient from "./DetailClient";
import PageLoading from "@/app/components/PageLoading";
import { isValidInterestId } from "@/app/api/interest/common";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "관심 제품 상세",
  description: "저장한 관심 제품의 상세 정보와 성분을 확인할 수 있습니다.",
};

export const instant = false;

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageLoading message="제품을 불러오고 있어요." />}><ProductDetail params={params} /></Suspense>;
}

async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidInterestId(id)) notFound();
  const user = await getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/mypage/favorites/${id}`)}`);
  const { rows } = await pool.query<InterestProductRow>(
    "SELECT id, category, product_name, ingredient_list, created_at FROM public.interest_product WHERE id = $1 AND user_id = $2",
    [id, user.id],
  );
  if (!rows[0]) notFound();
  const product = { ...rows[0], created_at: rows[0].created_at.toISOString() };
  return <DetailClient product={product} ownerId={user.id} />;
}
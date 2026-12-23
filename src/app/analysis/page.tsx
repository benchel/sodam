import { getUser } from "@/utils/supabase/getUser";
import { Suspense } from "react";
import PageLoading from "../components/PageLoading";
import Contents from "./components/Contents";
import { InterestProduct, InterestProductRow } from "@/types/interest";
import { pool } from "@/utils/db/postgre-sql";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "성분 분석",
    description: "성분의 특성과 용도 등 상세 정보를 확인할 수 있습니다."
};

interface PageProps {
    searchParams: Promise<{ interestId?: string | string[] }>;
}

async function loadInterestProduct(interestId: string, userId: string): Promise<InterestProduct | null> {
    try {
        const { rows } = await pool.query<InterestProductRow>(
            `SELECT id, category, product_name, ingredient_list, created_at
             FROM public.interest_product
             WHERE id = $1 AND user_id = $2`,
            [interestId, userId],
        );
        if (!rows[0]) return null;

        return { ...rows[0], created_at: rows[0].created_at.toISOString() };
    } catch (err) {
        console.error("관심제품 조회 실패:", err);
        return null;
    }
}

async function Auth({ searchParams }: PageProps) {
    const { interestId } = await searchParams;
    const user = await getUser();

    const intPrd =
        user && typeof interestId === "string" 
            ? await loadInterestProduct(interestId, user.id)
            : null;

    return (
        <Suspense fallback={<PageLoading />}>
            <Contents key={intPrd?.id ?? 'new'} user={user} intPrd={intPrd}/>
        </Suspense>
    )
}

 export default function AnalysisPage({searchParams}: PageProps) {
    return (
        <Suspense fallback={<PageLoading />}>
            <Auth searchParams={searchParams}/>
        </Suspense>
    )
}

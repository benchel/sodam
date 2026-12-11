
import type { InterestProduct, InterestProductRow } from "@/types/interest";
import { pool } from "@/utils/db/postgre-sql";
import { getUser } from "@/utils/supabase/getUser";
import { connection, NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store" };

// GET /api/interest/list
export async function GET() {
  await connection();
  try {
    // 1. 서버에서 로그인 사용자 확인
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401, headers }
      );
    }

    // 2. 로그인 사용자의 관심제품만 DB에서 조회
    const { rows } = await pool.query<InterestProductRow>(
      `SELECT
        id,
        category,
        product_name,
        ingredient_list,
        created_at
       FROM public.interest_product
       WHERE user_id = $1
       ORDER BY created_at DESC, id DESC`,
      [user.id]
    );

    // 3. 조회 결과를 API 응답 타입으로 변환
    const products: InterestProduct[] = rows.map((row) => ({
      id: row.id,
      category: row.category,
      product_name: row.product_name,
      ingredient_list: row.ingredient_list,
      created_at: row.created_at.toISOString(),
    }));

    // 4. JSON 응답 반환
    return NextResponse.json(products, {
      headers,
    });
  } catch (error) {
    console.error("관심제품 목록 조회 실패:", error);

    return NextResponse.json(
      { error: "관심제품 목록을 불러오지 못했습니다." },
      { status: 500, headers }
    );
  }
}

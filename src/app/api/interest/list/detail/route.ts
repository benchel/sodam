import type { InterestProduct, InterestProductRow } from "@/types/interest";
import { pool } from "@/utils/db/postgre-sql";
import { isValidInterestId } from "@/app/api/interest/common";
import { getUser } from "@/utils/supabase/getUser";
import { connection, NextRequest, NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store" };

// GET /api/interest/list/detail?id={interestId}
export async function GET(request: NextRequest) {
  // 빌드 시 prerender를 멈추는 신호가 아래 catch에서 서버 오류로 기록되지 않도록 요청 시점 실행을 먼저 선언한다.
  await connection();
  try {
    // 1. 서버에서 로그인 사용자 확인
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401, headers });
    }

    // 2. DB 조회 전에 관심제품 ID 형식 확인
    const id = request.nextUrl.searchParams.get("id");
    if (!id || !isValidInterestId(id)) {
      return NextResponse.json({ error: "올바른 관심제품 ID를 입력해 주세요." }, { status: 400, headers });
    }

    // 3. 본인 제품만 조회한다. 다른 사용자의 제품은 존재 여부를 알 수 없도록 404로 응답한다.
    const { rows } = await pool.query<InterestProductRow>(
      `SELECT
        id,
        category,
        product_name,
        ingredient_list,
        created_at
       FROM public.interest_product
       WHERE id = $1 AND user_id = $2`,
      [id, user.id]
    );
    const row = rows[0];
    if (!row) {
      return NextResponse.json({ error: "관심제품을 찾을 수 없습니다." }, { status: 404, headers });
    }

    // 4. 목록 API와 같은 형태로 변환해 반환
    const product: InterestProduct = {
      id: row.id,
      category: row.category,
      product_name: row.product_name,
      ingredient_list: row.ingredient_list,
      created_at: row.created_at.toISOString(),
    };
    return NextResponse.json(product, { headers });
  } catch (error) {
    console.error("관심제품 단건 조회 실패:", error);

    return NextResponse.json({ error: "관심제품을 불러오지 못했습니다." }, { status: 500, headers });
  }
}

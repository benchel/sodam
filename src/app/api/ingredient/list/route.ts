import { pool } from "@/utils/db/postgre-sql";
import { getUser } from "@/utils/supabase/getUser";
import type { IngredientMemoRow, IngredientMemo } from "@/types/ingredient";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  try {
    const user = await getUser();

    if(!user){
      return Response.json(
        {error : "로그인이 필요합니다."},
        {status: 401, headers}
      )
    }

    const { rows } = await pool.query<IngredientMemoRow>(
      `SELECT
        id,
        ingredient_name,
        memo,
        created_at
      FROM public.ingredient_memo
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC`,
      [user.id]
    );

    const memos: IngredientMemo[] = rows.map((row) => ({
      id: row.id,
      ingredient_name: row.ingredient_name,
      memo: row.memo,
      created_at: row.created_at.toISOString(),
    }));

    return Response.json(memos, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("성분 메모 조회 실패:", error);

    return Response.json(
      { error: "성분 메모를 불러오지 못했습니다." },
      { status: 500, headers }
    );
  }
}
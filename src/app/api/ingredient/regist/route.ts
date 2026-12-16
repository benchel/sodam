import { pool } from "@/utils/db/postgre-sql";
import { getUser } from "@/utils/supabase/getUser";
import type { IngredientMemoRow } from "@/types/ingredient";


const headers = { "Cache-Control": "private, no-store" };

export async function POST(request:Request){
  try{
    const user = await getUser();
    if(!user){
      return Response.json(
        {error: "로그인이 필요합니다."},
        {status: 401, headers }
      )
    }
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "올바른 JSON을 입력해 주세요." },
        { status: 400, headers }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)){
      return Response.json(
        {error: "입력 내용을 확인해 주세요."},
        {status: 400, headers}
      )
    }

    const { ingredient_name, memo } = body as Record<string, unknown>;
    if(
      typeof ingredient_name !== "string" || !ingredient_name.trim() || ingredient_name.includes("\u0000")
    ){
      return Response.json(
        { error: "성분명을 확인해 주세요." },
        { status: 400, headers }
      );
    }

    if(
      typeof memo !== "string" || !memo.trim() || memo.includes("\u0000")
    ){
      return Response.json(
        { error: "메모 내용을 확인해 주세요." },
        { status: 400, headers }
      );
    }

    const { rows } = await pool.query<IngredientMemoRow>(
      `INSERT INTO public.ingredient_memo ( user_id, ingredient_name, memo)
      VALUES ($1, $2, $3)
      RETURNING id, ingredient_name, memo, created_at`,
      [user.id, ingredient_name.trim(), memo.trim()]
    );

    const ingredientMemo = rows[0];
    return Response.json(
      {
        ...ingredientMemo,
        created_at: ingredientMemo.created_at.toISOString()
      },
      { status: 201, headers }
    );

  }catch(error){
    console.error("성분 메모 등록 실패:", error);
    return Response.json(
      { error: "성분 메모를 등록하지 못했습니다." },
      { status: 500, headers }
    );
  }
}
import { pool } from "@/utils/db/postgre-sql";
import { getUser } from "@/utils/supabase/getUser";
import { isValidInterestId } from "@/app/api/interest/common";

const headers = { "Cache-Control": "private, no-store" };


export async function DELETE(request: Request) {
  try {
    const user = await getUser();

    if (!user) {
      return Response.json(
        { error: "로그인이 필요합니다." },
        { status: 401, headers }
      );
    }

    let body: unknown;

    try {
      // 요청으로 전달받은 JSON 데이터 변환
      body = await request.json();
    } catch {
      return Response.json(
        { error: "올바른 JSON을 입력해 주세요." },
        { status: 400, headers }
      );
    }

    const id = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>).id : undefined;

    const idText = typeof id === "number" && Number.isSafeInteger(id) ? String(id) : id;

    if (typeof idText !== "string" || !isValidInterestId(idText)) {
      return Response.json(
        { error: "올바른 성분 메모 ID를 입력해 주세요." },
        { status: 400, headers }
      );
    }

    const { rows } = await pool.query<{ id: string }>(
      `DELETE FROM public.ingredient_memo
      WHERE id = $1 AND user_id = $2
      RETURNING id`,
      [idText, user.id]
    );
    
    if (rows.length === 0) {
      return Response.json(
        { error: "성분 메모를 찾을 수 없습니다." },
        { status: 404, headers }
      );
    }

    return Response.json(
      { id: rows[0].id },
      { status: 200, headers }
    );

  } catch (error) {
    console.error("성분 메모 삭제 실패:", error);
    
    return Response.json(
      { error: "성분 메모를 삭제하지 못했습니다." },
      { status: 500, headers }
    );
  }
}
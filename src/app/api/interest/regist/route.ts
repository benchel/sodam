import type { InterestProductRow } from "@/types/interest";
import { pool } from "@/utils/db/postgre-sql";
import { getUser } from "@/utils/supabase/getUser";
import { INGREDIENTS_MAX_LENGTH, isWithinLength, PRODUCT_NAME_MAX_LENGTH } from "@/utils/validation/limit";

const headers = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  try {
    const user = await getUser();
    if (!user) {
      return Response.json({ error: "로그인이 필요합니다." }, { status: 401, headers });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "올바른 JSON을 입력해 주세요." }, { status: 400, headers });
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "입력 내용을 확인해 주세요." }, { status: 400, headers });
    }
    const { category, product_name, ingredient_list } = body as Record<string, unknown>;
    if (typeof category !== "string" || !["화장품", "생활화학제품"].includes(category)) {
      return Response.json({ error: "올바른 제품 분류를 선택해 주세요." }, { status: 400, headers });
    }
    if (
      typeof product_name !== "string" ||
      !product_name.trim() ||
      !isWithinLength(product_name.trim(), PRODUCT_NAME_MAX_LENGTH) ||
      product_name.includes("\u0000")
    ) {
      return Response.json({ error: `제품명은 1~${PRODUCT_NAME_MAX_LENGTH}자로 입력해 주세요.` }, { status: 400, headers });
    }
    if (ingredient_list !== undefined && ingredient_list !== null && (typeof ingredient_list !== "string" || ingredient_list.includes("\u0000"))) {
      return Response.json({ error: "성분 목록을 확인해 주세요." }, { status: 400, headers });
    }
    // 성분 목록은 생략(null)할 수 있으므로 문자열일 때만 길이를 검사한다.
    if (typeof ingredient_list === "string" && !isWithinLength(ingredient_list, INGREDIENTS_MAX_LENGTH)) {
      return Response.json({ error: `성분 목록은 ${INGREDIENTS_MAX_LENGTH.toLocaleString("ko-KR")}자 이하로 입력해 주세요.` }, { status: 400, headers });
    }

    const { rows } = await pool.query<InterestProductRow>(
      `INSERT INTO public.interest_product (user_id, category, product_name, ingredient_list)
       VALUES ($1, $2, $3, $4)
       RETURNING id, category, product_name, ingredient_list, created_at`,
      [user.id, category, product_name.trim(), ingredient_list ?? null],
    );
    const product = rows[0];
    return Response.json({ ...product, created_at: product.created_at.toISOString() }, { status: 201, headers });
  } catch {
    return Response.json({ error: "관심제품을 등록하지 못했습니다." }, { status: 500, headers });
  }
}

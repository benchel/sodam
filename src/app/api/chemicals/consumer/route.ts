// 생활화학제품 검색
// App Router Route Handler: node_modules/next/dist/docs/app/api-reference/file-conventions/route.md

import { ConsumerChemicalIngr } from "@/types/chemical";
import { pool } from "@/utils/db/postgre-sql";
import { NextRequest, NextResponse } from "next/server";

type ErrorBody = { error: string };

// POST /api/chemicals/consumer  body: { keyword: string }
// POST 외의 메서드는 Next가 자동으로 405를 응답한다
export async function POST(
  req: NextRequest
): Promise<NextResponse<ConsumerChemicalIngr[] | ErrorBody>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const raw = (body as { keyword?: unknown } | null)?.keyword;
  const keyword = typeof raw === "string" ? raw.trim() : "";
  if (!keyword) return NextResponse.json([]);

  // 파라미터 바인딩으로 쿼리 실행
  try {
    const { rows } = await pool.query<ConsumerChemicalIngr>(
      `SELECT c.cas_num, c.kr_name, c.en_name,
              chi.hazardous_codes, chi.hazardous_entries
         FROM chemical c
         LEFT JOIN chemical_hazardous_info chi
           ON c.cas_num = chi.cas_num
        WHERE c.kr_name LIKE '%' || $1 || '%'
          AND c.cas_num <> '-'
        ORDER BY kr_name`,
      [keyword]
    );
    return NextResponse.json(rows);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}

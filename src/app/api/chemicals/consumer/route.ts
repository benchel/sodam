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
      `select res.cas_num
          , res.en_name
          , res.kr_name
          , res.entries as hazardous_entries
          , res.condes as hazardous_codes
          , hz.hazardous_words
          , hz.hazardous_category
      from (
          select c.cas_num
              , c.en_name
              , c.kr_name
              , replace(chi.hazardous_entries, chr(10), ',') as entries
              , replace(chi.hazardous_codes,   chr(10), ',') as condes
          from chemical c
          left join chemical_hazardous_info chi
                on chi.cas_num = c.cas_num
          where c.kr_name like '%' || $1 || '%' 
            and c.cas_num <> '-'
      ) res
      left join lateral (
          select string_agg(coalesce(hr.word, '-'),     '|' order by t.ord) as hazardous_words
              , string_agg(coalesce(hr.category, '-'), '|' order by t.ord) as hazardous_category
          from unnest(string_to_array(res.condes, ',')) with ordinality as t(code, ord)
          left join hazardous_risk hr
                on hr.code = trim(t.code)
      ) hz on true
      order by res.kr_name   
      `, [keyword]
    );

    rows.map((row) => {
      const entries = row.hazardous_entries;
      const codes = row.hazardous_codes;
      const words = row.hazardous_words;
      const cat = row.hazardous_category;

      if(codes && entries && words && cat) {
        row.hazard = parsingHazard(entries, codes, words, cat);
      }
    })

    return NextResponse.json(rows);

  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }
}


function parsingHazard(entries:string, codes:string, words:string, category:string) {
    const hazardEntries = entries?.split(',');
    const hazardCodes = codes?.split(',');
    const hazardWords = words?.split('|');
    const hazardCategory = category?.split('|');
    
    const result = { codes : hazardCodes, entries : hazardEntries, words : hazardWords, category:hazardCategory}
    
    return result;
}


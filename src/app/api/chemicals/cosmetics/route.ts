import { CosmeticsChemicalIngr } from "@/types/chemical";
import { pool } from "@/utils/db/postgre-sql";
import * as cheerio from "cheerio"; // JavaScript에서 HTML이나 XML 문서를 파싱하고 조작할 수 있게 해주는 라이브러리
import { NextRequest, NextResponse } from "next/server";

// 화장품 성분 검색
export async function GET(req:NextRequest) { 

    const keyword = req.nextUrl.searchParams.get("keyword")?.trim() ?? "";

    if (!keyword) return NextResponse.json([]);
    
    const [mfds, detail] = await Promise.allSettled([
        searchCosmeticsInMFDS(keyword),
        searchCosmeticsDetail(keyword),
    ]);

    const { db, kcia } = detail.status === 'fulfilled'
        ? detail.value
        : { db: null, kcia: null };

    // 식약처 조회가 실패했고 대신 보여줄 DB, KCIA 결과도 없으면 에러 상태 코드로 응답
    if (mfds.status === 'rejected' && !db && !kcia) {
        return NextResponse.json({ message: '성분 조회에 실패했습니다.' }, { status: 502 });
    }

    return NextResponse.json({
        data: {
            mfds: mfds.status === 'fulfilled' ? mfds.value ?? null : null,
            db,
            kcia,
        },
    });
}

// DB를 우선 조회하고, 없으면 KCIA 사이트에서 수집
async function searchCosmeticsDetail(keyword:string) {
    const db = await searchCosmeticsInDB(keyword);
    if (db) return { db, kcia: null };

    return { db: null, kcia: await searchCosmeticsInKCIA(keyword) };
}

// 식약처(MFDS) 공공데이터로 화장품 성분 검색 검색
async function searchCosmeticsInMFDS(keyword:string) {

    const url:string = process.env.COSMETICS_INGREDIENT_URL ?? '';
    const key:string = process.env.COSMETICS_INGREDIENT_KEY ?? '';

    const paramsObj  = {
        type : 'json'
        , numOfRows : '3'
        , INGR_KOR_NAME : keyword
    };

    const searchParams = new URLSearchParams(paramsObj);
    const res = await fetch(`${url}?serviceKey=${key}&${searchParams}`);
    const obj = await res.json();
    const info = obj.body?.items?.[0];

    return info;
}

// DB에서 정보를 조회한다.
// DB는 크롤러로 수집한 정보가 저장되어 있음
async function searchCosmeticsInDB(keyword:string) {
  try {
    const { rows } = await pool.query<CosmeticsChemicalIngr['DB']>(
      `select
      ci.ingr_code
	, ci.ingr_kr_name
	, ci.ingr_en_name 
	, ci.ingr_purpose 
	, ci.structural_formula 
	, ci.rational_formula 
	, ci.cas_no 
	, ci.ingr_definition 
    from cosmetic_ingredient ci 
    where ci.ingr_definition <> ''
    and ci.ingr_kr_name = $1  
    or ci.ingr_en_name = $1  
      `, [keyword]
    );

    return rows[0] ?? null;

  } catch (e) {
    console.error(e);
    return null;
  }    
}

// 대한화장품 협회에서 화장품 성분 검색
// (DB에 없는 경우 직접 사이트에 요청을 날려서 수집)
async function searchCosmeticsInKCIA(keyword:string) {

    // Korea Cosmetics Association 화장품 성분 목록 URL
    const KCIA_COSMETICS_INGREDIENT_LIST_URL = 'https://kcia.or.kr/cid/search/ingd_list.php';
    const searchParams = new URLSearchParams({ skind: 'INGD_NM', sword: keyword, sword2: keyword });

    const list = await fetch(`${KCIA_COSMETICS_INGREDIENT_LIST_URL}?${searchParams}`);
    const listHtml = await list.text();

    let $ = cheerio.load(listHtml);
    const tbody = $(".bbs_list tbody").map((_, tr) => {
        const tds = $(tr).find("td");
        return {
            detail : tds.eq(1).find("a").attr('href')?.trim()
        };
    }).get();

    // 검색 결과가 없는 경우
    if (!tbody[0]?.detail) return null;

    const KCIA_COSMETICS_INGREDIENT_DETAIL_URL = 'https://kcia.or.kr/cid/search';
    const detail  = await fetch(`${KCIA_COSMETICS_INGREDIENT_DETAIL_URL}/${tbody[0].detail}`);
    const detailHtml = await detail.text();

    type Detail = {
        [index: string]: string
    }

    $ = cheerio.load(detailHtml);
    const info: Detail = {};
    $(".table_list tbody tr").each((_, tr) => {
        const th = $(tr).find("th");
        const td = $(tr).find("td");

        let key, val;

        if(1 < th.length)  {
            for(let i = 0; i < th.length; i++) {
                key = th.eq(i).text().trim().replace('CAS No.', 'CAS No');
                val = td.eq(i).text().trim();
                info[key] = val;
            }
        } else {
            key = th.text().trim();
            val = td.text().trim();
            info[key] = val;
        }
    });

    delete info['중문명'];
    delete info['화학물분류'];
    delete info['성분의 기원'];        

    return info;
}
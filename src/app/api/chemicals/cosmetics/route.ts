import * as cheerio from "cheerio"; // JavaScript에서 HTML이나 XML 문서를 파싱하고 조작할 수 있게 해주는 라이브러리
import { NextRequest, NextResponse } from "next/server";

// 화장품 성분 검색
export async function GET(req:NextRequest) { 

    const keyword = req.nextUrl.searchParams.get("keyword")?.trim() ?? "";

    if (!keyword) return NextResponse.json([]);
    
    const [mfds, kcia] = await Promise.allSettled([
        searchCosmeticsInMFDS(keyword),
        searchCosmeticsInKCIA(keyword),
    ]);

    // 식약처 조회가 실패하면 에러 상태 코드로 응답
    if (mfds.status === 'rejected') {
        return NextResponse.json({ message: '성분 조회에 실패했습니다.' }, { status: 502 });
    }
    
    return NextResponse.json({
        data: {
            mfds: mfds.value ?? null,
            kcia: kcia.status === 'fulfilled' ? kcia.value : null,
        },
    });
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

// 대한화장품 협회에서 화장품 성분 검색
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
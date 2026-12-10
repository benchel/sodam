// 화장품 검색

import { NextRequest, NextResponse } from "next/server";


export async function GET(req:NextRequest) { 

    const url:string = process.env.COSMETICS_INGREDIENT_URL ?? '';
    const key:string = process.env.COSMETICS_INGREDIENT_KEY ?? '';
    const keyword = req.nextUrl.searchParams.get("keyword")?.trim() ?? "";
    console.log(keyword);

    if (!keyword) return NextResponse.json([]);

    const paramsObj  = {
        type : 'json'
        , numOfRows : '3'
        , INGR_KOR_NAME : keyword
    };

    const searchParams = new URLSearchParams(paramsObj);
    const res = await fetch(`${url}?serviceKey=${key}&${searchParams}`);
    const obj = await res.json();
    const data = obj.body.items[0];
    
    return NextResponse.json({data}); 
}
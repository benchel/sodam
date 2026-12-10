"use client";

import { useState } from "react";
import Image from "next/image";
import Summary from "./components/Summary";
import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";

export default function Page() {

    const example = {
        category : '화장품'
        , prdName : '데일리 수분 토너(리뉴얼)'
        , prdIngredient : '정제수, 글리세린, 부틸렌글라이콜, 나이아신아마이드, 판테놀, \'1,2-헥산다이올\', 소듐하이알루로네이트, 병풀추출물, 카멜리아시넨시스잎추출물, 알란토인, 에틸헥실글리세린, 향료'
    };

    const [results, setResults] = useState<ConsumerChemicalIngr[]>([]);
    const [cosmetic, setCosmetic] = useState<CosmeticsChemicalIngr>();

    // category
    const [cat, setCat] = useState('화장품');

    function handleSearch() {
        consumer();
        cosmetics();
    }

    async function consumer() {
        const res = await fetch("/api/chemicals/consumer", {
        method: "POST",
        headers: { "Content-Type": "application/json" }, // 없으면 req.body가 문자열로 옴
        body: JSON.stringify({ keyword: "리모넨" }),
        });
        const data = await res.json();
        setResults(data);
        console.log(data);      
    }

    async function cosmetics() {
        const res = await fetch(`/api/chemicals/cosmetics?keyword=${encodeURIComponent("리모넨")}`);
        const obj = await res.json();
        console.log(obj.data);
        setCosmetic(obj.data);
    }
    
    function handleCategory(e:React.ChangeEvent<HTMLInputElement>) {

        const { checked, value } = e.target;
        console.log('제품분류 선택 : ', value, checked);
        // 체크하면 해당 값, 같은 걸 다시 눌러 해제하면 빈 값
        setCat(checked ? value : '');
    }

    return (
        <main className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                <section className="flex flex-col md:flex-row border border-chartreuse-green-86 rounded-8">
                    <div className="md:flex-1 flex flex-col gap-[20] p-[28] border-r border-chartreuse-green-86">
                        <div className="flex flex-row justify-between text-14">
                            <span className="text-grey-17 font-bold py-[5]">제품 성분 분석</span>
                            <button className="text-chartreuse-green-37 border flex flex-row gap-[8] px-[12] py-[5] rounded-4">
                                <Image src="/images/eye.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="눈모양"/>
                                예시로 체험하기
                            </button>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-chartreuse-green-19 text-15">제품 분류</span>
                            <div className="flex flex-row text-grey-17 text-15 gap-[8]">
                                <label htmlFor="category1" 
                                className={`flex-1 border rounded-4 flex flex-row gap-[8] py-[10] justify-center cursor-pointer 
                                ${cat === '화장품' ? 'border-chartreuse-green-37 bg-chartreuse-green-86 border-2 font-bold' 
                                    : 'border-grey-17 bg-white'}`}>
                                    {cat === '화장품' && <Image src="/images/check.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="체크 표시"/>}
                                    <Image src="/images/water-drop.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="물방울그림"/>
                                    화장품
                                </label>
                                <input type="checkbox" id="category1" name="category" onChange={handleCategory} value="화장품" checked={cat === '화장품'} hidden/>

                                <label htmlFor="category2" 
                                className={`flex-1 border rounded-4 flex flex-row gap-[8] py-[10] justify-center cursor-pointer 
                                ${cat === '생활화학제품' ? 'border-chartreuse-green-37 bg-chartreuse-green-86 border-2 font-bold' 
                                : 'border-grey-17 bg-white'}`}>
                                    {cat === '생활화학제품' && <Image src="/images/check.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="체크 표시"/>}
                                    <Image src="/images/empty-home.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="단순한 집모양"/>
                                    생활화학제품
                                </label>
                                <input type="checkbox" id="category2" name="category" onChange={handleCategory} value="생활화학제품"  checked={cat === '생활화학제품'}  hidden/>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="product-name" className="font-bold text-chartreuse-green-19 text-15">제품명<span className="text-red-42">*</span></label>
                            <input type="text" id="product-name" name="prdName"
                            className="border border-grey-53 text-chartreuse-green-37 rounded-4 px-[14] py-[12]"
                             defaultValue={example.prdName}
                            />
                        </div>
                        <div className="flex flex-col">
                            <label htmlFor="" className="font-bold text-chartreuse-green-19 text-15">전성분<span className="text-red-42">*</span></label>
                            <textarea name="product-ingredient" id="prdIngredient"
                            className="border border-grey-53 text-chartreuse-green-37 rounded-4 px-[14] py-[12] field-sizing-content resize-none" 
                            defaultValue={example.prdIngredient}/>
                        </div>
                        <div className="flex flex-col items-start">
                            <span className="text-grey-39 text-13">제품 상세 페이지나 제품 포장의 전성분을 입력해 주세요. 성분은 쉼표(,)로 구분하고 성분에 쉼표(,)가 포함되는 경우에는 (&apos;)로 감싸주세요</span>
                            <button 
                            className="text-chartreuse-green-37 py-[6] text-14 font-bold">입력 지우기</button>
                        </div>
                        <div className="flex flex-col">
                            <button type="button" onClick={handleSearch}
                            className="flex flex-row gap-[2] justify-center text-white-solid bg-chartreuse-green-37 border rounded-4 px-[18] py-[12]">
                            <Image src="/images/magnifier.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="돋보기 그림"/>    
                             성분 분석하기</button>
                        </div>
                    </div>
                    <div className="md:flex-2 flex flex-col gap-[20] p-[28] border-r border-chartreuse-green-86 text-grey-17">
                        <div className="flex flex-row">
                            <span className="font-bold text-14 py-[5]">성분 분석 결과</span>
                        </div>
                        <ul>
                            {results.map((c, i) => (
                            <li key={`${c.cas_num}-${i}`}>
                                {c.cas_num} · {c.kr_name || c.en_name} · {c.hazardous_entries || c.hazardous_codes}
                            </li>
                            ))}
                        </ul>
                        <ul>
                            {cosmetic?.CAS_NO}
                            {cosmetic?.INGR_KOR_NAME}
                            {cosmetic?.INGR_ENG_NAME}
                            {cosmetic?.INGR_SYNONYM}
                            {cosmetic?.ORIGIN_MAJOR_KOR_NAME}
                        </ul>
                    </div>
                </section>
            </div>
        </main>
    )
}
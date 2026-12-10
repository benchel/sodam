"use client";

import { useRef, useState } from "react";
import Summary from "./components/Summary";
import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";
import SearchForm from "./components/SearchForm";

export default function Page() {


    // 생활화학제품
    const [results, setResults] = useState<ConsumerChemicalIngr[]>([]);
    // 화장품(MFDS : 식품의약품안전처, KCIA : 대한화장품협회_성분)
    const [MFDS, setMFDS] = useState<CosmeticsChemicalIngr['MFDS']>();
    const [KCIA, setKCIA] = useState<CosmeticsChemicalIngr['KCIA']>();

    // 검색 폼 데이터는 비제어 컴포넌트로 처리 
    const prdNameRef = useRef<HTMLInputElement>(null);
    const prdFullIngrRef = useRef<HTMLTextAreaElement>(null);
    // category
    const [prdCat, setPrdCat] = useState('화장품');

    // 성분 목록
    const [ingrList, setIngrList] = useState<string[]>([]);

    function handleSearch(e:React.SubmitEvent) {
        e.preventDefault();

        parsingFullIngr();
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


    // 전성분 파싱
    function parsingFullIngr() {
        
        if(!prdFullIngrRef.current) return;

        const prdFullIngr =prdFullIngrRef.current.textContent;
        console.log(prdFullIngr);
        
        const array = prdFullIngr.split(', ');
        console.log(array);
        setIngrList(array);
    }

    async function cosmetics() {
        const res = await fetch(`/api/chemicals/cosmetics?keyword=${encodeURIComponent("리모넨")}`);
        const obj = await res.json();
        console.log(obj.data);
        setMFDS(obj.data.mfds);
        setKCIA(obj.data.kcia);
    }

    function handleCategory(e:React.ChangeEvent<HTMLInputElement>) {

        const { checked, value } = e.target;
        console.log('제품분류 선택 : ', value, checked);
        setPrdCat(checked ? value : '');
    }

    return (
        <main className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                <section className="flex flex-col md:flex-row border border-chartreuse-green-86 rounded-8">
                    <SearchForm 
                        prdNameRef={prdNameRef} prdFullIngrRef={prdFullIngrRef} prdCat={prdCat}
                        handleSearch={handleSearch} handleCategory={handleCategory}
                    />

                    <div className="md:flex-2 flex flex-col gap-[20] p-[28] border-r border-chartreuse-green-86 text-grey-17">
                        <div className="flex flex-row">
                            <span className="font-bold text-14 py-[5]">성분 분석 결과</span>
                        </div>
                        <div>
                            성분 목록
                            <ul className="flex felx-row">
                                {ingrList && ingrList.map((val, i) => 
                                    <li key={val} className="border border-grey-97 rounded-4 px-[10] py-[7] flex flex-row gap-[6]">
                                        <span className="bg-grey-96">{i}</span><button>{val}</button>
                                    </li>                                
                                )}
                            </ul>
                        </div>
                        <ul>
                            {results.map((c, i) => (
                            <li key={`${c.cas_num}-${i}`}>
                                {c.cas_num} · {c.kr_name || c.en_name} · {c.hazardous_entries || c.hazardous_codes}
                            </li>
                            ))}
                        </ul>
                        <ul>
                            {MFDS?.CAS_NO}
                            {MFDS?.INGR_KOR_NAME}
                            {MFDS?.INGR_ENG_NAME}
                            {MFDS?.INGR_SYNONYM}
                            {MFDS?.ORIGIN_MAJOR_KOR_NAME}
                        </ul>
                        <ul> 
                            { KCIA && KCIA["EC No"] } 
                            { KCIA && KCIA.배합목적 }                            
                        </ul>                   
                    </div>
                </section>
            </div>
        </main>
    )
}
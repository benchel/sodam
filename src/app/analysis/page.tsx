"use client";

import { example } from "@/types/chemical";
import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";
import { useRef, useState } from "react";
import Summary from "./components/Summary";
import SearchForm from "./components/SearchForm";
import Image from "next/image";

export default function Page() {


    // 생활화학제품
    const [results, setResults] = useState<ConsumerChemicalIngr[]>([]);
    // 화장품(MFDS : 식품의약품안전처, KCIA : 대한화장품협회_성분)
    const [MFDS, setMFDS] = useState<CosmeticsChemicalIngr['MFDS']>();
    const [KCIA, setKCIA] = useState<CosmeticsChemicalIngr['KCIA']>();

    // 검색 폼 데이터는 비제어 컴포넌트로 처리 
    const prdNameRef = useRef<HTMLInputElement>(null);
    const prdFullIngrRef = useRef<HTMLTextAreaElement>(null);
    // 제품 분류
    const [prdCat, setPrdCat] = useState('화장품');
    // 제품 이름
    const [prdName, setPrdName] = useState('');
    // 성분 목록
    const [ingrList, setIngrList] = useState<string[]>([]);
    // 선택된 성분
    const [selectedIngr, setSelectedIngr] = useState<string | null>(null);
    // 분석 결과 on/off  
    const [analysed, setAnalysed] = useState(false);

    // 성분 검색
    function handleIngredient(val:string) {
        const keyword = val;

        setSelectedIngr(keyword);
        
        switch(prdCat) {
            case '화장품' : cosmetics(keyword); break;
            case '생활화학제품' : consumer(keyword); break;
        }
        
    }

    // 분석하기
    function handleAnalyze(e:React.SubmitEvent) {
        e.preventDefault();

        if(!prdNameRef.current)  return;

        const prdName = prdNameRef.current.value;
        setPrdName(prdName);
        parsingFullIngr();
        setAnalysed(true);
    }

    // 전성분 파싱
    function parsingFullIngr() {
        
        if(!prdFullIngrRef.current) return;

        const prdFullIngr = prdFullIngrRef.current.value;
        console.log(prdFullIngr);
        
        let array = prdFullIngr.split(',');
        array = array.map((val) => val.replaceAll('\'', ''));
        setIngrList(array);
    }

    // 생활속화학제품 > 성분 조회
    async function consumer(keyword:string) {
        const res = await fetch("/api/chemicals/consumer", {
        method: "POST",
        headers: { "Content-Type": "application/json" }, 
        body: JSON.stringify({ keyword }),
        });
        const data = await res.json();
        setResults(data);
    }

    // 화장품 > 성분 조회
    async function cosmetics(keyword:string) {
        const res = await fetch(`/api/chemicals/cosmetics?keyword=${encodeURIComponent(keyword)}`);
        const obj = await res.json();
        console.log(obj.data);
        setMFDS(obj.data.mfds);
        setKCIA(obj.data.kcia);
    }

    // 분류 변경 핸들링 
    function handleCategory(e:React.ChangeEvent<HTMLInputElement>) {
        const { checked, value } = e.target;
        setPrdCat(checked ? value : '');
        handleReset();
    }

    // 입력지우기
    function handleReset() {
        if (prdNameRef.current) prdNameRef.current.value = '';
        if (prdFullIngrRef.current) prdFullIngrRef.current.value = '';

        setPrdName('');
        setIngrList([]);
        setSelectedIngr(null);
        setAnalysed(false)
    }

    function handleTrial() {
        console.log('예시로 체험하기');

        switch(prdCat) {
            case '화장품' :
            if (prdNameRef.current) prdNameRef.current.value = example.cosmetics.prdName;
            if (prdFullIngrRef.current)  prdFullIngrRef.current.value = example.cosmetics.prdFullIngredient;
            break;
            case '생활화학제품' :
            if (prdNameRef.current) prdNameRef.current.value = example.consumer.prdName;
            if (prdFullIngrRef.current)  prdFullIngrRef.current.value = example.consumer.prdFullIngredient;
            break;
        }

    }

    return (
        <main className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                <section className="flex flex-col md:flex-row border border-chartreuse-green-86 rounded-8">
                    <SearchForm 
                        prdNameRef={prdNameRef} prdFullIngrRef={prdFullIngrRef} prdCat={prdCat}
                        handleSearch={handleAnalyze} handleCategory={handleCategory}
                        handleReset={handleReset} handleTrial={handleTrial}
                    />
                    {analysed && 
                    <div className="md:flex-2 flex flex-col gap-[20] p-[28] border-r border-chartreuse-green-86 text-grey-17">
                        <header className="flex flex-col gap-[7]">
                            <div className="flex flex-row py-[16]">
                                <span className="font-bold text-19 py-[5]">성분 분석 결과</span>
                            </div>
                            <div className="flex flex-row">
                                <span className="flex flex-row border rounded-4 gap-[5] px-[10] py-[3]">
                                    {prdCat === '화장품' ? 
                                    <>
                                    <Image src="/images/water-drop.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="물방울그림"/>
                                    <span>화장품</span>
                                    </>
                                    : 
                                    <>
                                    <Image src="/images/empty-home.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="단순한 집모양"/>
                                    <span>생활화학제품</span>
                                    </>}
                                </span>
                            </div>
                            <div className="flex flex-row">
                                <span className="text-24 font-bold">{prdName}</span>
                            </div>
                            <div className="flex flex-row gap-[8]">
                                <button className="flex flex-row px-[16] py-[9] gap-[8] border border-grey-53 rounded-4">
                                    <Image src="/images/empty-heart.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="단순한 집모양"/>
                                    <span className="font-bold">관심 제품 등록</span>
                                </button>
                                <button className="flex flex-row px-[16] py-[9] gap-[8] border border-grey-53 rounded-4">
                                    <Image src="/images/compare-link.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="단순한 집모양"/>
                                    <span>저장한 제품과 비교</span>
                                </button>
                            </div>
                            <div>
                                <ul className="flex flex-row flex-wrap">
                                    {ingrList && ingrList.map((val, i) => 
                                        <li key={val} 
                                        className={`border border-grey-97 rounded-4 px-[10] py-[7] flex flex-row gap-[6]
                                        ${selectedIngr === val ? 'bg-chartreuse-green-85' : ''}`}
                                        >
                                            <span 
                                            className={`${selectedIngr === val ? '': 'bg-grey-96'}`}>{i}</span>
                                            <button type="button" 
                                            className="cursor-pointer" 
                                            onClick={()=> handleIngredient(val)}>{val}</button>
                                        </li>
                                    )}
                                </ul>
                            </div>                            
                        </header>
                        {prdCat === '화장품' ? 
                        <>
                            <div>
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

                        </>
                        : <>
                        <ul>
                            {results && results.map((c, i) => (
                            <li key={`${c.cas_num}-${i}`}>
                                {c.cas_num} · {c.kr_name || c.en_name} · {c.hazardous_entries || c.hazardous_codes}
                            </li>
                            ))}
                        </ul>  
                        </>                      
                        }                        
                    </div>
                    }

                </section>
            </div>
        </main>
    )
}
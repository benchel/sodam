"use client";

import { example } from "@/types/chemical";
import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";
import { useRef, useState } from "react";
import Summary from "./components/Summary";
import SearchForm from "./components/SearchForm";
import Image from "next/image";
import CosmeticsChemicalIngrInfo from "./components/CosmeticsChemicalIngrInfo";

export default function Page() {


    // 생활화학제품
    const [consumerChem, setConsumerChem] = useState<ConsumerChemicalIngr[]>([]);
    // 화장품(MFDS : 식품의약품안전처, KCIA : 대한화장품협회_성분)
    const [MFDS, setMFDS] = useState<CosmeticsChemicalIngr['MFDS']>(null);
    const [KCIA, setKCIA] = useState<CosmeticsChemicalIngr['KCIA']>(null);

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
        const keyword = val.replaceAll(' ', '');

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
        
        const array = prdFullIngr.split(/(?<!\d),(?!\d)/)
            .map((s) => s.trim().replace(/^'|'$/g, ''))
            .filter(Boolean);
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
        setConsumerChem(data);
    }

    // 화장품 > 성분 조회
    async function cosmetics(keyword:string) {
        const res = await fetch(`/api/chemicals/cosmetics?keyword=${encodeURIComponent(keyword)}`);
        const obj = await res.json();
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
        setAnalysed(false);

        setMFDS(null);
        setKCIA(null);
        setConsumerChem([]);
    }

    // 예시로 체험하기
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

                        <div className="flex flex-col gap-[7] py-[16] border-b border-chartreuse-green-86">
                            <div className="flex flex-row">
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
                        </div>


                        <div className="flex flex-col gap-[22] border-b border-chartreuse-green-86">
                            <span>성분 목록</span>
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
                        
                        {MFDS && <CosmeticsChemicalIngrInfo mfds={MFDS} kcia={KCIA}/>}
                    
                        {consumerChem && consumerChem.map((chem) => 
                        
                        <div className="flex flex-col gap-[16]" key={chem.cas_num}>
                            <div className="flex flex-col gap-[4]">
                                <span className="font-bold text-24">{chem.kr_name}</span>
                                <span>{chem.en_name}</span>
                            </div>
                            <div className="flex flex-col rounded-4 border-l-4 border-chartreuse-green-37 bg-grey-95 px-[16] py-[14] gap-[2]">
                                <span className="font-bold text-grey-17">유해성 분류</span>
                                <div className="flex flex-row px-[10]">
                                    <span>{chem.hazardous_codes}</span>
                                    <span>{chem.hazardous_entries}</span>
                                </div>
                            </div>
                            <div className="flex flex-col rounded-4 border border-grey-95 px-[16] py-[14] gap-[20]">
                                <span>건강 유해성</span>
                                <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                                    <span className="flex-1">정의</span>
                                    <span className="flex-3"></span>
                                </div>
                                <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                                    <span className="flex-1">데이터 출처</span>
                                    <span className="flex-3">대한화장품협회(KCIA) 성분사전</span>
                                </div>                                
                            </div>
                        </div>
                        )}


                    </div>
                    }
                </section>
            </div>
        </main>
    )
}
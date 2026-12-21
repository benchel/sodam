"use client";

import { ConsumerChemicalIngr, CosmeticsChemicalIngr, example } from "@/types/chemical";
import { User } from "@supabase/auth-js/dist/module/lib/types";

import { useRef, useState } from "react";

import AnalysisForm from "./AnalysisForm";
import Summary from "./Summary";
import AnalysisResult from "./AnalysisResult";

import { extractFromImage } from "@/utils/ocr";
import { addItem, removeItem } from "@/utils/sessionController";
import { useIngredientLookup } from "../utils/useIngredient";


interface Props {
    user : User | null;
}

// 화장품 성분 조회 API 응답 (keyword가 비면 [] 응답이라 data는 optional)
type CosmeticsResponse = {
    data?: { mfds: CosmeticsChemicalIngr['MFDS']; kcia: CosmeticsChemicalIngr['KCIA'] };
};

export default function Contents({user}:Props) {

    // 성분 조회 (생활화학제품 / 화장품)
    const consumer = useIngredientLookup<ConsumerChemicalIngr[]>();
    const cosmetics = useIngredientLookup<CosmeticsResponse>();
    // 이미지 로딩 상태
    const [imgLoading, setImgLoading] = useState(false);

    // 검색 폼 데이터는 비제어 컴포넌트로 처리 
    const prdNameRef = useRef<HTMLInputElement>(null);
    const prdFullIngrRef = useRef<HTMLTextAreaElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    // 제품 
    const product = {name : '', ingredients : ''};
    // 제품 분류
    const [prdCat, setPrdCat] = useState('화장품');
    // 제품 이름
    const [prdName, setPrdName] = useState('');
    // 성분 목록
    const [ingrList, setIngrList] = useState<string[]>([]);
    // 분석 결과 on/off  
    const [analysed, setAnalysed] = useState(false);

    // 분석하기
    function handleAnalyze(e:React.SubmitEvent) {
        e.preventDefault();

        if(!prdNameRef.current) return;

        if(!prdNameRef.current.value) {
            alert('제품명을 입력해주세요!');
            prdNameRef.current.focus();
            return;
        }

        if(!prdFullIngrRef.current) return;

        if(!prdFullIngrRef.current.value) {
            alert('전성분을 입력해주세요!');
            prdFullIngrRef.current.focus();
            return;
        }

        if(product) {
            product.name = prdNameRef.current.value;
            product.ingredients = prdFullIngrRef.current.value;
            addItem('product', product);
        }

        setPrdName(prdNameRef.current.value);
        parsingFullIngr();
        setAnalysed(true);

    }

    // 위치 번호가 붙은 성분(1,2-헥산다이올)을 먼저 찾고, 아니면 쉼표/줄바꿈 전까지를 성분 하나로 본다
    const INGREDIENT = /\s*\d+(?:,\d+)+-[^,\r\n]+|[^,\r\n]+/g;

    function parsingFullIngr() {
    if (!prdFullIngrRef.current) return;

    const prdFullIngr = prdFullIngrRef.current.value;

    const array = (prdFullIngr.match(INGREDIENT) ?? [])
        .map((s) => s.trim())
        .filter(Boolean);

        setIngrList(array);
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
        setAnalysed(false);

        consumer.reset();
        cosmetics.reset();
        removeItem('product');
    }

    // 예시로 체험하기
    function handleTrial() {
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


     // 이미지로 검색하기
     async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
         const file = e.target.files?.[0];
         if (!file) return;
         setImgLoading(true);    

        try {
            const result = await extractFromImage(file); // 아래 2번 또는 3번       // 빈 값만 채우기

            if (prdFullIngrRef.current)
            if (result.ingredients && !prdFullIngrRef.current.value) 
                prdFullIngrRef.current.value = result.ingredients;
        } catch (err) {
            alert('이미지에서 성분을 읽지 못했어요. 직접 입력해 주세요.');
            console.error(err);
        } finally {
            setImgLoading(false);
            e.target.value = ''; // 같은 파일을 다시 선택해도 onChange가 발생하도록
        }
     }

    return (
        <main className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                <section className="flex flex-col md:flex-row border border-chartreuse-green-86 rounded-8">
                    <AnalysisForm 
                        prdNameRef={prdNameRef} prdFullIngrRef={prdFullIngrRef} prdCat={prdCat} fileRef={fileRef} loading={imgLoading}
                        handleSearch={handleAnalyze} handleCategory={handleCategory}
                        handleReset={handleReset} handleTrial={handleTrial} handleFile={handleFile}
                    />
                    {analysed && <AnalysisResult prdCat={prdCat} prdName={prdName} user={user} ingrList={ingrList}/>}
                </section>
            </div>
        </main>
    )
}
"use client";

import { User } from "@supabase/auth-js/dist/module/lib/types";

import { useEffect, useRef, useState } from "react";

import AnalysisForm from "./AnalysisForm";
import AnalysisResult from "./AnalysisResult";
import Summary from "./Summary";

import { InterestProduct } from "@/types/interest";
import { parseFullIngr } from "@/utils/parser";
import { addItem, removeItem } from "@/utils/session/controller";


interface Props {
    user : User | null; // 로그인한 사용자
    intPrd : InterestProduct | null; // 관심제품 
}

export default function Contents({user, intPrd}:Props) {

    // 검색 폼 데이터는 비제어 컴포넌트로 처리 
    const prdNameRef = useRef<HTMLInputElement>(null);
    const prdFullIngrRef = useRef<HTMLTextAreaElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    // 제품 
    const product = {name : '', ingredients : ''};
    // 제품 분류
    const [prdCat, setPrdCat] = useState(intPrd?.category ?? '화장품');
    // 제품 이름
    const [prdName, setPrdName] = useState(intPrd?.product_name ?? '');
    // 성분 목록
    const [ingrList, setIngrList] = useState<string[]>(() =>
        intPrd ? parseFullIngr(intPrd.ingredient_list ?? '') : []
    );
    // 분석 결과 on/off  
    const [analysed, setAnalysed] = useState(intPrd !== null);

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

            if(user) addItem('productOwner', user.id);
        }

        setPrdName(prdNameRef.current.value);
        setIngrList(parseFullIngr(prdFullIngrRef.current.value));
        setAnalysed(true);
    }

    // 분류 변경 핸들링 
    function handleCategory(e:React.ChangeEvent<HTMLInputElement>) {
        const { checked, value } = e.target;
        setPrdCat(checked ? value : '');
        handleReset();
    }

    // 분석 결과만 초기화 (입력값은 유지)
    function clearResult() {
        if (!analysed) return;

        setPrdName('');
        setIngrList([]);
        setAnalysed(false);
        removeItem('product');
    }

    // 입력지우기
    function handleReset() {
        if (prdNameRef.current) prdNameRef.current.value = '';
        if (prdFullIngrRef.current) prdFullIngrRef.current.value = '';
        clearResult();
        removeItem('product'); // 새로고침 후처럼 결과가 없어도 세션은 비움
    }

    // 관심제품 > 상세보기 > 성분 분석 화면에서 보기
    useEffect(() => {
        if (!intPrd) return;

        if(!user) return;

        const name = intPrd.product_name;
        const ingredients = intPrd.ingredient_list ?? '';

        if (prdNameRef.current) prdNameRef.current.value = name;
        if (prdFullIngrRef.current) prdFullIngrRef.current.value = ingredients;
        addItem('product', { name, ingredients });
        addItem('productOwner', user.id);
    }, [intPrd, user]);

    return (
        <main className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                <section className="flex flex-col md:flex-row border border-chartreuse-green-86 rounded-8">
                    <AnalysisForm
                        prdNameRef={prdNameRef} prdFullIngrRef={prdFullIngrRef} prdCat={prdCat} fileRef={fileRef} 
                        handleSearch={handleAnalyze} handleCategory={handleCategory}
                        handleReset={handleReset} onInputChange={clearResult}
                    />
                    {analysed && 
                    <AnalysisResult prdCat={prdCat} prdName={prdName} user={user} ingrList={ingrList}/>}
                </section>
            </div>
        </main>
    )
}
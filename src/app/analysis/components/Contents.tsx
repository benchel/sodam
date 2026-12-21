"use client";

import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";
import { User } from "@supabase/auth-js/dist/module/lib/types";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import Summary from "./Summary";
import AnalysisForm from "./AnalysisForm";
import AnalysisResult from "./AnalysisResult";

import { addItem, removeItem } from "@/utils/sessionController";
import { useIngredientLookup } from "../utils/useIngredient";
import { parseFullIngr } from "../utils/parser";
import { InterestProduct } from "@/types/interest";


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

    // 관심제품 > 상세보기 > 성분 분석 화면에서 보기
    const interestId = useSearchParams().get("interestId"); 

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

    // 관심제품 > 상세보기 > 성분 분석 화면에서 보기
    useEffect(() => {
        if (!interestId) return;

        const controller = new AbortController();

        async function loadProduct() {
            try {
                const res = await fetch("/api/interest/list", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (res.status === 401) {
                    alert("로그인이 필요합니다.");
                    return;
                }
                if (!res.ok) throw new Error("관심제품 조회 실패");

                const products: InterestProduct[] = await res.json();
                if (controller.signal.aborted) return;

                const found = products.find((item) => item.id === interestId);
                if (!found) {
                    alert("관심 제품을 찾을 수 없습니다.");
                    return;
                }

                const name = found.product_name;
                const ingredients = found.ingredient_list ?? "";

                // 입력창 채우기
                if (prdNameRef.current) prdNameRef.current.value = name;
                if (prdFullIngrRef.current) prdFullIngrRef.current.value = ingredients;

                // 분석 결과 표시
                setPrdCat(found.category);
                setPrdName(name);
                setIngrList(parseFullIngr(ingredients));
                setAnalysed(true);
                addItem("product", { name, ingredients });
            } catch (err) {
                if (controller.signal.aborted) return;
                console.error(err);
                alert("관심 제품을 불러오지 못했습니다.");
            }
        }

        loadProduct();
        return () => controller.abort();
    }, [interestId]);

    return (
        <main className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                <section className="flex flex-col md:flex-row border border-chartreuse-green-86 rounded-8">
                    <AnalysisForm 
                        prdNameRef={prdNameRef} prdFullIngrRef={prdFullIngrRef} prdCat={prdCat} fileRef={fileRef} 
                        handleSearch={handleAnalyze} handleCategory={handleCategory}
                        handleReset={handleReset} 
                    />
                    {analysed && <AnalysisResult prdCat={prdCat} prdName={prdName} user={user} ingrList={ingrList}/>}
                </section>
            </div>
        </main>
    )
}
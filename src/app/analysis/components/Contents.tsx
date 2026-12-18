"use client";

import { example } from "@/types/chemical";
import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";
import { useRef, useState } from "react";
import Summary from "./Summary";
import SearchForm from "./SearchForm";
import Image from "next/image";
import CosmeticsChemIngrInfo from "./CosmeticsChemIngrInfo";
import ConsumerChemIngrInfo from "./ConsumerChemIngrInfo";
import { extractFromImage } from "@/utils/ocr";
import { useRouter } from "next/navigation";
import { addItem, removeItem } from "@/utils/sessionController";
import IngredientMemo from "./IngredientMemo";
import PageLoading from "@/app/components/PageLoading";
import { User } from "@supabase/auth-js/dist/module/lib/types";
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
    // 포함 검색에 사용할 키워드(빈 문자열이면 버튼 숨김)
    const [containsKeyword, setContainsKeyword] = useState('');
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
    // 선택된 성분
    const [selectedIngr, setSelectedIngr] = useState<string | null>(null);  
    // 분석 결과 on/off  
    const [analysed, setAnalysed] = useState(false);
    // 사용자 정보
    //const { user } = useUser();
    const router = useRouter();

    // 현재 분류의 조회 상태에서 화면용 값 계산
    const active = prdCat === '화장품' ? cosmetics.state : consumer.state;
    // 로딩 상태
    const loading = active.status === 'loading';
    // 에러 메세지
    const error = active.status === 'error' ? active.message : '';
    // 화장품(MFDS : 식품의약품안전처, KCIA : 대한화장품협회_성분)
    const MFDS = cosmetics.state.status === 'done' ? cosmetics.state.data.data?.mfds ?? null : null;
    const KCIA = cosmetics.state.status === 'done' ? cosmetics.state.data.data?.kcia ?? null : null;
    // 생활화학제품
    const consumerChem = consumer.state.status === 'done' ? consumer.state.data : [];

    // 성분 검색
    async function handleIngredient(val: string) {
        const keyword = val.replaceAll(' ', '');
        const q = encodeURIComponent(keyword);

        setSelectedIngr(keyword);
        setContainsKeyword('');

        switch (prdCat) {
            case '화장품':
                cosmetics.run(`/api/chemicals/cosmetics?keyword=${q}`,
                    (d) => !d.data?.mfds,
                    `${keyword}에 대한 데이터를 찾지 못했습니다.`);
                break;
            case '생활화학제품': {
                const result = await consumer.run(`/api/chemicals/consumer?keyword=${q}`,
                    (d) => d.length === 0,
                    `${keyword}와 일치하는 데이터를 찾지 못했습니다.\n'${keyword}'을(를) 포함하는 성분을 검색하시겠습니까?`);
                if (result === 'empty') setContainsKeyword(keyword);   // 포함 검색 버튼 표시
                break;
            }
        }
    }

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

    // 생활화학제품 > 키워드를 포함하는 성분 조회
    function searchContains(keyword: string) {
        setContainsKeyword('');
        consumer.run(`/api/chemicals/consumer/contains?keyword=${encodeURIComponent(keyword)}`,
            (d) => d.length === 0,
            `'${keyword}'을(를) 포함하는 성분을 찾지 못했습니다.`);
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

        consumer.reset();
        cosmetics.reset();
        setContainsKeyword('');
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


    // 관심제품 등록하기 
    async function regInterestPrd() {

        // 로그인 여부 확인
        if(!user) {
            alert('관심 제품 등록은 회원에게만 제공되는 기능입니다.\n로그인을 해주세요!'); 
            return;
        }

        const body = {
            category : prdCat,
            product_name : prdName,
            ingredient_list : ingrList.toString()
        };

        try {
            const res = await fetch("/api/interest/regist", {
            method: "POST",
            headers: { "Content-Type": "application/json" }, 
            body: JSON.stringify(body),
            });

            if(res.ok) {
                alert('관심 제품 등록을 성공적으로 마쳤습니다.');
            }
        } catch(error) {
            console.log(error);
        }
    }

    // 제품 비교하러가기
    function moveIntoComparison() {
        if(!user) {
            alert('제품 비교는 회원에게만 제공되는 기능입니다.\n로그인을 해주세요!'); 
            return;
        }
        router.push('/comparison');
    }

    return (
        <main className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                <section className="flex flex-col md:flex-row border border-chartreuse-green-86 rounded-8">
                    <SearchForm 
                        prdNameRef={prdNameRef} prdFullIngrRef={prdFullIngrRef} prdCat={prdCat} fileRef={fileRef} loading={imgLoading}
                        handleSearch={handleAnalyze} handleCategory={handleCategory}
                        handleReset={handleReset} handleTrial={handleTrial} handleFile={handleFile}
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
                                <button onClick={regInterestPrd}
                                className="flex flex-row px-[16] py-[9] gap-[8] border border-grey-53 rounded-4 cursor-pointer">
                                    <Image src="/images/empty-heart.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="관심제품 등록 아이콘"/>
                                    <span className="font-bold">관심 제품 등록</span>
                                </button>
                                <button onClick={moveIntoComparison}
                                className="flex flex-row px-[16] py-[9] gap-[8] border border-grey-53 rounded-4 cursor-pointer">
                                    <Image src="/images/compare-link.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="제품 비교 아이콘"/>
                                    <span>저장한 제품과 비교</span>
                                </button>
                            </div>                            
                        </div>


                        <div className="flex flex-col gap-[22] border-b border-chartreuse-green-86">
                            <span>성분 목록</span>
                            <ul className="flex flex-row flex-wrap">
                                {ingrList && ingrList.map((val, i) => 
                                    <li key={`${val}-${i}`} 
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

                        {loading ? (<PageLoading/>) :
                            <>
                            {error && <div role="alert" className="text-red-500">{error}</div>}

                            {MFDS && <CosmeticsChemIngrInfo mfds={MFDS} kcia={KCIA}/>}

                            {containsKeyword &&
                            <button type="button" onClick={() => searchContains(containsKeyword)}
                            className="self-start px-[16] py-[9] border border-grey-53 rounded-4 cursor-pointer">
                                {`'${containsKeyword}' 포함 성분 검색`}
                            </button>}
                        
                            {consumerChem && <ConsumerChemIngrInfo consumerChem={consumerChem}/>}

                            {user && selectedIngr && <IngredientMemo ingredient={selectedIngr} user={user}/> }
                            </>
                        }
                    </div>                  
                    }
                </section>
            </div>
        </main>
    )
}
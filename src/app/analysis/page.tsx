"use client";

import { example } from "@/types/chemical";
import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import Summary from "./components/Summary";
import SearchForm from "./components/SearchForm";
import Image from "next/image";
import CosmeticsChemIngrInfo from "./components/CosmeticsChemIngrInfo";
import ConsumerChemIngrInfo from "./components/ConsumerChemIngrInfo";
import { useUser } from "@/utils/user/AuthProvider";
import { extractFromImage } from "@/utils/ocr";
import { useRouter, useSearchParams } from "next/navigation";
import type { InterestProduct } from "@/types/interest";
import { isValidInterestId } from "@/utils/interest";
import { addItem, removeItem } from "@/utils/sessionController";
import IngredientMemo from "./components/IngredientMemo";
import PageLoading from "../components/PageLoading";

export default function Page() {
    return <Suspense fallback={<PageLoading />}><AnalysisPage /></Suspense>;
}

function AnalysisPage() {
    const interestId = useSearchParams().get("interestId");
    const [importResult, setImportResult] = useState<{ key: string; error: string } | null>(null);
    const previousOwner = useRef<string | null | undefined>(undefined);
    const ocrGeneration = useRef(0);

    // 생활화학제품
    const [consumerChem, setConsumerChem] = useState<ConsumerChemicalIngr[]>([]);
    // 포함 검색에 사용할 키워드(빈 문자열이면 버튼 숨김)
    const [containsKeyword, setContainsKeyword] = useState('');
    // 화장품(MFDS : 식품의약품안전처, KCIA : 대한화장품협회_성분)
    const [MFDS, setMFDS] = useState<CosmeticsChemicalIngr['MFDS']>(null);
    const [KCIA, setKCIA] = useState<CosmeticsChemicalIngr['KCIA']>(null);
    // 현재 진행 중인 성분 조회 요청
    const requestRef = useRef<AbortController | null>(null);  
    // 로딩 상태
    const [loading, setLoading] = useState(false);
    // 이미지 로딩 상태
    const [imgLoading, setImgLoading] = useState(false);
    // 에러 메세지
    const [error, setError] = useState('');
    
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
    const { user, loading: authLoading } = useUser();
    const currentOwner = user?.id ?? null;
    const importKey = `${interestId ?? ""}:${currentOwner ?? ""}`;
    const router = useRouter();

    // 이전 요청을 취소하고 새 요청용 signal 발급
    useLayoutEffect(() => {
        if (interestId === null) return;
        const nameInput = prdNameRef.current;
        const ingredientsInput = prdFullIngrRef.current;
        return () => {
            requestRef.current?.abort();
            if (nameInput) nameInput.value = "";
            if (ingredientsInput) ingredientsInput.value = "";
            setImportResult(null);
            setPrdName(""); setIngrList([]); setSelectedIngr(null); setAnalysed(false);
            setMFDS(null); setKCIA(null); setConsumerChem([]); setContainsKeyword(""); setError(""); setLoading(false);
        };
    }, [interestId, currentOwner]);

    useLayoutEffect(() => {
        if (authLoading) return;
        const previous = previousOwner.current;
        previousOwner.current = currentOwner;
        if (previous === undefined || previous === null || previous === currentOwner) return;
        requestRef.current?.abort();
        ocrGeneration.current++;
        if (prdNameRef.current) prdNameRef.current.value = "";
        if (prdFullIngrRef.current) prdFullIngrRef.current.value = "";
        if (fileRef.current) fileRef.current.value = "";
        setPrdName(""); setIngrList([]); setSelectedIngr(null); setAnalysed(false);
        setMFDS(null); setKCIA(null); setConsumerChem([]); setContainsKeyword(""); setError(""); setLoading(false); setImgLoading(false);
        removeItem("product"); removeItem("productOwner");
    }, [authLoading, currentOwner]);

    useEffect(() => {
        if (interestId === null || authLoading) return;
        const controller = new AbortController();
        void (async () => {
            try {
                if (!isValidInterestId(interestId)) { setImportResult({ key: importKey, error: "올바르지 않은 제품 정보예요." }); return; }
                if (!currentOwner) { setImportResult({ key: importKey, error: "관심 제품을 불러오려면 로그인해 주세요." }); return; }
                const response = await fetch("/api/interest/list", { cache: "no-store", signal: controller.signal });
                if (controller.signal.aborted) return;
                if (response.status === 401) { setImportResult({ key: importKey, error: "로그인 상태를 확인해 주세요." }); return; }
                if (!response.ok) throw new Error("load failed");
                const products: InterestProduct[] = await response.json();
                if (controller.signal.aborted) return;
                const item = products.find((product) => product.id === interestId);
                if (!item) { setImportResult({ key: importKey, error: "관심 제품을 찾을 수 없어요." }); return; }
                if (!item.ingredient_list?.trim() || (item.category !== "화장품" && item.category !== "생활화학제품")) { setImportResult({ key: importKey, error: "분석할 수 있는 제품 정보가 없어요." }); return; }
                if (!prdNameRef.current || !prdFullIngrRef.current) throw new Error("form unavailable");
                requestRef.current?.abort();
                setSelectedIngr(null); setConsumerChem([]); setMFDS(null); setKCIA(null);
                setContainsKeyword(""); setError(""); setLoading(false);
                prdNameRef.current.value = item.product_name;
                prdFullIngrRef.current.value = item.ingredient_list;
                setPrdCat(item.category);
                prdNameRef.current.form?.requestSubmit();
                setImportResult({ key: importKey, error: "" });
            } catch {
                if (!controller.signal.aborted) setImportResult({ key: importKey, error: "관심 제품을 불러오지 못했어요. 다시 시도해 주세요." });
            }
        })();
        return () => controller.abort();
    }, [interestId, currentOwner, authLoading, importKey]);

    function startRequest() {
        requestRef.current?.abort();
        const controller = new AbortController();
        requestRef.current = controller;
        return controller.signal;
    }

    // 성분 검색
    function handleIngredient(val:string) {
        const keyword = val.replaceAll(' ', '');

        setSelectedIngr(keyword);
        setContainsKeyword('');

        const signal = startRequest();
        
        switch (prdCat) {
            case '화장품': cosmetics(keyword, signal); break;
            case '생활화학제품': consumer(keyword, signal); break;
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
            addItem('productOwner', user?.id ?? '');
        }

        setPrdName(prdNameRef.current.value);
        parsingFullIngr();
        setAnalysed(true);

    }

    const INGREDIENT = /\d+(?:,\d+)+-[^,\r\n]+|[^,\r\n]+/g;

    // 전성분 파싱
    function parsingFullIngr() {
        
        if(!prdFullIngrRef.current) return;

        const prdFullIngr = prdFullIngrRef.current.value;
        
        const array = (prdFullIngr.match(INGREDIENT) ?? [])
            .map((s) => s.trim())
            .filter(Boolean);
        
        setIngrList(array);
    }

    // 생활속화학제품 > 성분 조회
    async function consumer(keyword:string, signal: AbortSignal) {
        // 이전 결과와 에러 초기화
        setError('');
        setConsumerChem([]);
        setLoading(true);

        try {
            const res = await fetch(
                `/api/chemicals/consumer?keyword=${encodeURIComponent(keyword)}`
                , { signal }
            );
            if (!res.ok) throw new Error(`요청 실패: ${res.status}`);

            const data: ConsumerChemicalIngr[] = await res.json();
            if (signal.aborted) return;

            // 쿼리 결과가 없는 경우
            if (data.length === 0) {
                setError(`${keyword}와 일치하는 데이터를 찾지 못했습니다.\n'${keyword}'을(를) 포함하는 성분을 검색하시겠습니까?`);
                setContainsKeyword(keyword);
                return;
            }

            setConsumerChem(data);
        } catch (error) {
            if (signal.aborted) return;
            console.error(error);
            setError('성분 조회 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            if (!signal.aborted) setLoading(false);
        }
    }


    // 생활화학제품 > 키워드를 포함하는 성분 조회
    async function containsConsumer(keyword:string, signal: AbortSignal) {
        setError('');
        setContainsKeyword('');
        setConsumerChem([]);
        setLoading(true);

        try {
            const res = await fetch(
                `/api/chemicals/consumer/contains?keyword=${encodeURIComponent(keyword)}`
                , { signal }  
            );

            if (!res.ok) throw new Error(`요청 실패: ${res.status}`);

            const data: ConsumerChemicalIngr[] = await res.json();
            if (signal.aborted) return;

            if (data.length === 0) {
                setError(`'${keyword}'을(를) 포함하는 성분을 찾지 못했습니다.`);
                return;
            }

            setConsumerChem(data);
        } catch (error) {
            if (signal.aborted) return;  
            console.error(error);
            setError('성분 조회 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        } finally {
            if (!signal.aborted) setLoading(false);  
        }
    }


    // 화장품 > 성분 조회
    async function cosmetics(keyword:string, signal: AbortSignal) {

        // 이전 결과와 에러 초기화
        setError('');
        setMFDS(null);
        setKCIA(null);
        setLoading(true);

        try {
            const res = await fetch(
            `/api/chemicals/cosmetics?keyword=${encodeURIComponent(keyword)}`
            , { signal }
            );

            // fetch는 404, 500 응답에서는 catch로 가지 않으므로 직접 확인
            if (!res.ok) throw new Error(`요청 실패: ${res.status}`);

            const { data } = await res.json();
            if (signal.aborted) return;

            if (!data?.mfds) {
                setError(`${keyword}에 대한 데이터를 찾지 못했습니다.`);
                return;
            }

            setMFDS(data.mfds);
            setKCIA(data.kcia);
        } catch (error) {
            if (signal.aborted) return; 
            console.error(error);
            setError('성분 조회 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        }  finally {
            if (!signal.aborted) setLoading(false);
        }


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

        setError('');
        setMFDS(null);
        setKCIA(null);
        setConsumerChem([]);
        setContainsKeyword('');
        removeItem('product');
        removeItem('productOwner');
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
         const generation = ++ocrGeneration.current;
         setImgLoading(true);    

        try {
            const result = await extractFromImage(file); // 아래 2번 또는 3번       // 빈 값만 채우기

            if (generation !== ocrGeneration.current) return;
            if (prdFullIngrRef.current)
            if (result.ingredients && !prdFullIngrRef.current.value) 
                prdFullIngrRef.current.value = result.ingredients;
        } catch (err) {
            if (generation !== ocrGeneration.current) return;
            alert('이미지에서 성분을 읽지 못했어요. 직접 입력해 주세요.');
            console.error(err);
        } finally {
            if (generation === ocrGeneration.current) setImgLoading(false);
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
        console.log('제품비교하러가기');
        if(!user) {
            alert('제품 비교는 회원에게만 제공되는 기능입니다.\n로그인을 해주세요!'); 
            return;
        }
        router.push('/comparison');
    }

    return (
        <>
        {interestId !== null && (authLoading || importResult?.key !== importKey) && <PageLoading message="관심 제품을 불러오고 있어요." />}
        <main style={{ display: interestId !== null && (authLoading || importResult?.key !== importKey) ? "none" : undefined }} className="bg-white flex flex-row items-center justify-center font-1">
            <div className="w-6xl pt-9 flex flex-col gap-[36]">
                <Summary/>
                {interestId !== null && importResult?.key === importKey && importResult.error && <p role="alert" className="text-red-51">{importResult.error}</p>}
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
                            <button type="button" onClick={() => containsConsumer(containsKeyword, startRequest())}
                            className="self-start px-[16] py-[9] border border-grey-53 rounded-4 cursor-pointer">
                                {`'${containsKeyword}' 포함 성분 검색`}
                            </button>}
                        
                            {consumerChem && <ConsumerChemIngrInfo consumerChem={consumerChem}/>}

                            {user && selectedIngr && <IngredientMemo ingredient={selectedIngr}/> }
                            </>
                        }
                    </div>                  
                    }
                </section>
            </div>
        </main>
        </>
    )
}
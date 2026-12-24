import { User } from "@supabase/auth-js/dist/module/lib/types";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useIngredientLookup } from "../utils/useIngredient";
import { ConsumerChemicalIngr, CosmeticsChemicalIngr } from "@/types/chemical";
import CosmeticsChemIngrInfo from "./CosmeticsChemIngrInfo";
import ConsumerChemIngrInfo from "./ConsumerChemIngrInfo";
import IngredientMemo from "./IngredientMemo";
import PageLoading from "@/app/components/PageLoading";

interface Props {
    prdCat : string;
    prdName : string;
    ingrList : string[];
    user : User | null;
}

// 화장품 성분 조회 API 응답 (keyword가 비면 [] 응답이라 data는 optional)
type CosmeticsResponse = {
    data?: {
        mfds: CosmeticsChemicalIngr['MFDS'];
        db: CosmeticsChemicalIngr['DB'] | null;
        kcia: CosmeticsChemicalIngr['KCIA'];
    };
};

export default function AnalysisResult({prdCat, prdName, ingrList, user}:Props) {

    const router = useRouter();

    // 성분 조회 (생활화학제품 / 화장품)
    const consumer = useIngredientLookup<ConsumerChemicalIngr[]>();
    const cosmetics = useIngredientLookup<CosmeticsResponse>();
    // 선택된 성분
    const [selectedIngr, setSelectedIngr] = useState<string | null>(null);
    // 포함 검색에 사용할 키워드(빈 문자열이면 버튼 숨김)
    const [containsKeyword, setContainsKeyword] = useState('');
    // 관심 제품 등록 상태(연속 등록 방지용)
    const [saving, setSaving] = useState(false);

    // 현재 분류의 조회 상태에서 화면용 값 계산
    const active = prdCat === '화장품' ? cosmetics.state : consumer.state;
    // 로딩 상태
    const loading = active.status === 'loading';
    // 에러 메세지
    const error = active.status === 'error' ? active.message : '';
    // 화장품(MFDS : 식품의약품안전처, DB : 수집해 둔 성분 정보, KCIA : 대한화장품협회_성분)
    const MFDS = cosmetics.state.status === 'done' ? cosmetics.state.data.data?.mfds ?? null : null;
    const DB = cosmetics.state.status === 'done' ? cosmetics.state.data.data?.db ?? null : null;
    const KCIA = cosmetics.state.status === 'done' ? cosmetics.state.data.data?.kcia ?? null : null;
    // 생활화학제품
    const consumerChem = consumer.state.status === 'done' ? consumer.state.data : [];    
    
    // 생활화학제품 > 키워드를 포함하는 성분 조회
    function searchContains(keyword: string) {
        setContainsKeyword('');
        consumer.run(`/api/chemicals/consumer/contains?keyword=${encodeURIComponent(keyword)}`,
            (d) => d.length === 0,
            `'${keyword}'을(를) 포함하는 성분을 찾지 못했습니다.`);
    }

    // 성분 검색
    async function handleIngredient(val: string) {
        const keyword = val.replaceAll(' ', '');
        const q = encodeURIComponent(keyword);

        setSelectedIngr(keyword);
        setContainsKeyword('');

        switch (prdCat) {
            case '화장품':
                cosmetics.run(`/api/chemicals/cosmetics?keyword=${q}`,
                    (d) => !d.data?.mfds && !d.data?.db && !d.data?.kcia,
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

    // 관심제품 등록하기 
    async function regInterestPrd() {

        if(saving) return;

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
            
            setSaving(true);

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
        } finally {
            setSaving(false);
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
        <div className="md:flex-2 flex flex-col gap-[20] p-[28] border-r border-chartreuse-green-86 text-grey-17">

            <div className="flex flex-col gap-[7] py-[16] border-b border-chartreuse-green-86">
                <div className="flex flex-row">
                    <span className="font-bold text-19 py-[5]">성분 분석 결과</span>
                </div>
                <div className="flex flex-row">
                    <span className="flex flex-row items-center border rounded-4 gap-[5] px-[10] py-[3]">
                        {prdCat === '화장품' ? 
                        <>
                        <Image src="/images/water-drop.svg" width={18} height={18} className="shrink-0" alt=""/>
                        <span>화장품</span>
                        </>
                        : 
                        <>
                        <Image src="/images/empty-home.svg" width={18} height={18} className="shrink-0" alt=""/>
                        <span>생활화학제품</span>
                        </>}
                    </span>
                </div>
                <div className="flex flex-row">
                    <span className="text-24 font-bold">{prdName}</span>
                </div>
                <div className="flex flex-row flex-wrap gap-[8]">
                    <button onClick={regInterestPrd} disabled={saving}
                    className="flex flex-row items-center min-w-0 px-[16] py-[9] gap-[8] border border-grey-53 rounded-4 cursor-pointer">
                        <Image src="/images/empty-heart.svg" width={18} height={18} className="shrink-0" alt=""/>
                        <span className="min-w-0 break-keep text-center font-bold">관심 제품 등록</span>
                    </button>
                    <button onClick={moveIntoComparison}
                    className="flex flex-row items-center min-w-0 px-[16] py-[9] gap-[8] border border-grey-53 rounded-4 cursor-pointer">
                        <Image src="/images/compare-link.svg" width={18} height={18} className="shrink-0" alt=""/>
                        <span className="min-w-0 break-keep text-center">저장한 제품과 비교</span>
                    </button>
                </div>                            
            </div>


            <div className="flex flex-col gap-[22] border-b border-chartreuse-green-86">
                <span>성분 목록</span>
                <ul className="flex flex-row flex-wrap" aria-label="성분 목록">
                    {ingrList && ingrList.map((val, i) => 
                        <li key={`${val}-${i+1}`}
                        className={`border border-grey-97 rounded-4 px-[10] py-[7] flex flex-row gap-[6]
                        ${selectedIngr === val ? 'bg-chartreuse-green-85' : ''}`}
                        >
                            <span 
                            className={`${selectedIngr === val ? '': 'bg-grey-96'}`}>{i+1}</span>
                            <button type="button" aria-label={`${val} 성분(누르면 해당 성분을 조회)`}
                            className="cursor-pointer" 
                            onClick={()=> handleIngredient(val)}>{val}</button>
                        </li>
                    )}
                </ul>
            </div>

            {loading ? (<PageLoading/>) :
                <>
                {error && <div role="alert" className="text-red-500">{error}</div>}

                {(MFDS || DB || KCIA) && <CosmeticsChemIngrInfo mfds={MFDS} db={DB} kcia={KCIA}/>}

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
    )
}
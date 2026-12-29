import Image from "next/image";
import { RefObject, useState } from "react";
import { useRef, ChangeEvent, CompositionEvent } from 'react';
import { filterInput } from '@/utils/filter/filterInput';
import { extractFromImage } from "@/app/analysis/utils/ocr";
import { example } from "@/types/chemical";
import { INGREDIENTS_MAX_LENGTH, PRODUCT_NAME_MAX_LENGTH } from "@/utils/validation/limit";

interface Props {
    prdNameRef : RefObject<HTMLInputElement | null>
    prdFullIngrRef : RefObject<HTMLTextAreaElement | null>
    prdCat : string
    fileRef : RefObject<HTMLInputElement | null>
    handleSearch : (e:React.SubmitEvent) => void
    handleCategory : (e:React.ChangeEvent<HTMLInputElement>) => void;
    handleReset : () => void;
    onInputChange : () => void; // 제품명·전성분이 바뀔 때 호출
    nameLength : number; // 제품명 글자 수
    ingrLength : number; // 전성분 글자 수
}



export default function AnalysisForm(
    {prdNameRef, prdFullIngrRef, prdCat, fileRef
        , handleSearch, handleCategory, handleReset, onInputChange
        , nameLength, ingrLength}:Props) {

    // 전성분 입력 상태(KeyboardEvent.isComposing)
    const isComposing = useRef(false);

    // 이미지 로딩 상태
    const [imgLoading, setImgLoading] = useState(false);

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
        // ref로 값을 바꾸면 onChange가 발생하지 않으므로 직접 호출
        onInputChange();
    }

     // 이미지로 검색하기
     async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
         const file = e.target.files?.[0];
         if (!file) return;
         setImgLoading(true);    

        try {
            const result = await extractFromImage(file); // 아래 2번 또는 3번       // 빈 값만 채우기

            if (prdFullIngrRef.current && result.ingredients && !prdFullIngrRef.current.value) {
                prdFullIngrRef.current.value = result.ingredients;
                onInputChange();
            }
        } catch (err) {
            alert('이미지에서 성분을 읽지 못했어요. 직접 입력해 주세요.');
            console.error(err);
        } finally {
            setImgLoading(false);
            e.target.value = ''; // 같은 파일을 다시 선택해도 onChange가 발생하도록
        }
     }


    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const next = e.target.value;
        if(prdFullIngrRef.current)
            prdFullIngrRef.current.value = isComposing.current ? next : filterInput(next);
        onInputChange();
    };

    const handleCompositionEnd = (e: CompositionEvent<HTMLTextAreaElement>) => {
        isComposing.current = false;
        if(prdFullIngrRef.current)
            prdFullIngrRef.current.value = filterInput(e.currentTarget.value);
        onInputChange();
    };


    return (
        <form className="md:flex-1 flex flex-col gap-[20] p-[28] border-r border-chartreuse-green-86" onSubmit={handleSearch}>
            <div className="flex flex-row justify-between text-14 break-keep">
                <span className="text-grey-17 font-bold py-[5]">제품 성분 분석</span>
                <div className="flex flex-row gap-[10]">
                    <button type="button" onClick={handleTrial}
                        className="text-chartreuse-green-37 border flex flex-row items-center gap-[8] px-[12] py-[5] rounded-4 cursor-pointer">
                        <Image src="/images/eye.svg" width={18} height={18} className="shrink-0" alt=""/>
                        예시로 체험하기
                    </button>
                    <button type="button" onClick={() => fileRef.current?.click()} disabled={imgLoading} 
                        className="text-chartreuse-green-37 border flex flex-row items-center gap-[8] px-[12] py-[5] rounded-4 cursor-pointer">
                        <Image src="/images/image-search.svg" width={18} height={18} className="shrink-0" alt=""/>
                        {imgLoading ? '읽는 중…' : '이미지로 검색하기'}
                    </button>
                </div>
            </div>
            <input type="file" id="imgSearch" accept="image/*" hidden ref={fileRef} onChange={handleFile}/>
            <fieldset className="flex flex-col">
                <legend className="font-bold text-chartreuse-green-19 text-15">제품 분류</legend>
                <div className="flex flex-row text-grey-17 text-15 gap-[8]">
                    <label
                    className={`relative flex-1 min-w-0 border rounded-4 flex flex-row items-center gap-[8] px-[8] py-[10] justify-center cursor-pointer
                    has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-chartreuse-green-37
                    ${prdCat === '화장품' ? 'border-chartreuse-green-37 bg-chartreuse-green-86 border-2 font-bold'
                        : 'border-grey-17 bg-white'}`}>
                        <input type="radio" name="category" onChange={handleCategory} value="화장품" checked={prdCat === '화장품'} className="sr-only"/>
                        {prdCat === '화장품' && <Image src="/images/check.svg" width={18} height={18} className="shrink-0" alt=""/>}
                        <Image src="/images/water-drop.svg" width={18} height={18} className="shrink-0" alt=""/>
                        <span className="min-w-0 break-keep text-center">화장품</span>
                    </label>

                    <label
                    className={`relative flex-1 min-w-0 border rounded-4 flex flex-row items-center gap-[8] px-[8] py-[10] justify-center cursor-pointer
                    has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-chartreuse-green-37
                    ${prdCat === '생활화학제품' ? 'border-chartreuse-green-37 bg-chartreuse-green-86 border-2 font-bold'
                    : 'border-grey-17 bg-white'}`}>
                        <input type="radio" name="category" onChange={handleCategory} value="생활화학제품" checked={prdCat === '생활화학제품'} className="sr-only"/>
                        {prdCat === '생활화학제품' && <Image src="/images/check.svg" width={18} height={18} className="shrink-0" alt=""/>}
                        <Image src="/images/empty-home.svg" width={18} height={18} className="shrink-0" alt=""/>
                        <span className="min-w-0 break-keep text-center">생활화학제품</span>
                    </label>
                </div>
            </fieldset>
            <div className="flex flex-col">
                <div className="flex flex-row justify-between items-baseline">
                    <label htmlFor="product-name" className="font-bold text-chartreuse-green-19 text-15">제품명<span className="text-red-42">*</span></label>
                    <span className={`text-13 ${nameLength > PRODUCT_NAME_MAX_LENGTH ? 'text-red-51' : 'text-grey-39'}`}>
                        {nameLength} / {PRODUCT_NAME_MAX_LENGTH}
                    </span>
                </div>
                <input type="text" id="product-name" name="prdName"
                className="border border-grey-53 text-chartreuse-green-37 rounded-4 px-[14] py-[12]"
                onChange={onInputChange}
                ref={prdNameRef} 
                />
            </div>
            <div className="flex flex-col">
                <div className="flex flex-row justify-between items-baseline">
                    <label htmlFor="prdIngredient" className="font-bold text-chartreuse-green-19 text-15">전성분<span className="text-red-42">*</span></label>
                    <span className={`text-13 ${ingrLength > INGREDIENTS_MAX_LENGTH ? 'text-red-51' : 'text-grey-39'}`}>
                        {ingrLength.toLocaleString('ko-KR')} / {INGREDIENTS_MAX_LENGTH.toLocaleString('ko-KR')}
                    </span>
                </div>
                <textarea name="prdFullIngr" id="prdIngredient"
                className="border border-grey-53 text-chartreuse-green-37 rounded-4 px-[14] py-[12] field-sizing-content resize-none [overflow-wrap:anywhere]"
                onChange={handleChange}
                onCompositionStart={() => { isComposing.current = true; }}
                onCompositionEnd={handleCompositionEnd}
                ref={prdFullIngrRef}/>
            </div>
            <div className="flex flex-col items-start">
                <span className="text-grey-39 text-13">제품 상세 페이지나 제품 포장의 전성분을 입력해 주세요. 성분은 쉼표(,)로 구분합니다.</span>
                <button type="button" onClick={handleReset}
                className="text-chartreuse-green-37 py-[6] text-14 font-bold">입력 지우기</button>
            </div>
            <div className="flex flex-col">
                <button type="submit" 
                className="flex flex-row items-center gap-[2] justify-center text-white-solid bg-chartreuse-green-37 border rounded-4 px-[18] py-[12]">
                <Image src="/images/magnifier.svg" width={18} height={18} className="shrink-0" alt=""/>    
                    성분 분석하기</button>
            </div>
        </form>        
    )
}
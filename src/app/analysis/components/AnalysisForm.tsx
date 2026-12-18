import Image from "next/image";
import { RefObject } from "react";
import { useRef, ChangeEvent, CompositionEvent } from 'react';
import { filterInput } from '@/utils/filter/filterInput';

interface Props {
    prdNameRef : RefObject<HTMLInputElement | null>
    prdFullIngrRef : RefObject<HTMLTextAreaElement | null>
    prdCat : string
    fileRef : RefObject<HTMLInputElement | null>
    loading : boolean
    handleSearch : (e:React.SubmitEvent) => void
    handleCategory : (e:React.ChangeEvent<HTMLInputElement>) => void;
    handleReset : () => void;
    handleTrial : () => void;
    handleFile : (e: React.ChangeEvent<HTMLInputElement>) => void;
}



export default function AnalysisForm(
    {prdNameRef, prdFullIngrRef, prdCat, fileRef, loading
        , handleSearch, handleCategory, handleReset, handleTrial, handleFile}:Props) {

    const isComposing = useRef(false);

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const next = e.target.value;

        if(prdFullIngrRef.current)
            prdFullIngrRef.current.value = isComposing.current ? next : filterInput(next);
    };

    const handleCompositionEnd = (e: CompositionEvent<HTMLTextAreaElement>) => {
        isComposing.current = false;
        if(prdFullIngrRef.current)
            filterInput(e.currentTarget.value)
    };


    return (
        <form className="md:flex-1 flex flex-col gap-[20] p-[28] border-r border-chartreuse-green-86" onSubmit={handleSearch}>
            <div className="flex flex-row justify-between text-14">
                <span className="text-grey-17 font-bold py-[5]">제품 성분 분석</span>
                <div className="flex flex-row gap-[10]">
                    <button type="button" onClick={handleTrial}
                        className="text-chartreuse-green-37 border flex flex-row gap-[8] px-[12] py-[5] rounded-4 cursor-pointer">
                        <Image src="/images/eye.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="예시로 체험하기"/>
                        예시로 체험하기
                    </button>
                    <button type="button" onClick={() => fileRef.current?.click()} disabled={loading} 
                        className="text-chartreuse-green-37 border flex flex-row gap-[8] px-[12] py-[5] rounded-4 cursor-pointer">
                        <Image src="/images/image-search.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="이미지 검색"/>
                        {loading ? '읽는 중…' : '이미지로 검색하기'}
                    </button>
                </div>
            </div>
            <input type="file" id="imgSearch" accept="image/*" hidden ref={fileRef} onChange={handleFile}/>
            <div className="flex flex-col">
                <span className="font-bold text-chartreuse-green-19 text-15">제품 분류</span>
                <div className="flex flex-row text-grey-17 text-15 gap-[8]">
                    <label htmlFor="category1" 
                    className={`flex-1 border rounded-4 flex flex-row gap-[8] py-[10] justify-center cursor-pointer 
                    ${prdCat === '화장품' ? 'border-chartreuse-green-37 bg-chartreuse-green-86 border-2 font-bold' 
                        : 'border-grey-17 bg-white'}`}>
                        {prdCat === '화장품' && <Image src="/images/check.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="체크 표시"/>}
                        <Image src="/images/water-drop.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="물방울그림"/>
                        화장품
                    </label>
                    <input type="radio" id="category1" name="category" onChange={handleCategory} value="화장품" checked={prdCat === '화장품'} hidden/>

                    <label htmlFor="category2" 
                    className={`flex-1 border rounded-4 flex flex-row gap-[8] py-[10] justify-center cursor-pointer 
                    ${prdCat === '생활화학제품' ? 'border-chartreuse-green-37 bg-chartreuse-green-86 border-2 font-bold' 
                    : 'border-grey-17 bg-white'}`}>
                        {prdCat === '생활화학제품' && <Image src="/images/check.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="체크 표시"/>}
                        <Image src="/images/empty-home.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="단순한 집모양"/>
                        생활화학제품
                    </label>
                    <input type="radio" id="category2" name="category" onChange={handleCategory} value="생활화학제품"  checked={prdCat === '생활화학제품'}  hidden/>
                </div>
            </div>
            <div className="flex flex-col">
                <label htmlFor="product-name" className="font-bold text-chartreuse-green-19 text-15">제품명<span className="text-red-42">*</span></label>
                <input type="text" id="product-name" name="prdName"
                className="border border-grey-53 text-chartreuse-green-37 rounded-4 px-[14] py-[12]"
                ref={prdNameRef} 
                />
            </div>
            <div className="flex flex-col">
                <label htmlFor="" className="font-bold text-chartreuse-green-19 text-15">전성분<span className="text-red-42">*</span></label>
                <textarea name="prdFullIngr" id="prdIngredient"
                className="border border-grey-53 text-chartreuse-green-37 rounded-4 px-[14] py-[12] field-sizing-content resize-none" 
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
                className="flex flex-row gap-[2] justify-center text-white-solid bg-chartreuse-green-37 border rounded-4 px-[18] py-[12]">
                <Image src="/images/magnifier.svg" width={18} height={18} style={{ width : 'auto', height: 'auto' }} alt="돋보기 그림"/>    
                    성분 분석하기</button>
            </div>
        </form>        
    )
}
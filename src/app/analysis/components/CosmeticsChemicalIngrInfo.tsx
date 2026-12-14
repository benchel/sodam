import { CosmeticsChemicalIngr } from "@/types/chemical"

interface Props {
    mfds : CosmeticsChemicalIngr['MFDS'];
    kcia : CosmeticsChemicalIngr['KCIA'];
}

export default function CosmeticsChemicalIngrInfo({mfds, kcia}:Props) {

    return (
            <div className="flex flex-col gap-[16]">
                <div className="flex flex-col gap-[4]">
                    <span className="font-bold text-chartreuse-green-37">선택한 성분</span>
                    <span className="font-bold text-24">{mfds && mfds.INGR_KOR_NAME}</span>
                    <span>{mfds && mfds.INGR_ENG_NAME}</span>
                </div>
                <div className="flex flex-col rounded-4 border-l-4 border-chartreuse-green-37 bg-grey-95 px-[16] py-[14] gap-[2]">
                    <span className="font-bold text-grey-17">주요용도</span>
                    <div className="flex flex-row px-[10]">
                        <span>{kcia && kcia.배합목적}</span>
                    </div>
                </div>
                <div className="flex flex-col rounded-4 border border-grey-95 px-[16] py-[14] gap-[20]">
                    <span>정의와 출처</span>
                    <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                        <span className="flex-1">정의</span>
                        <span className="flex-3">{kcia && kcia["기원 및 정의"]}</span>
                    </div>
                    <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                        <span className="flex-1">데이터 출처</span>
                        <span className="flex-3">대한화장품협회(KCIA) 성분사전</span>
                    </div>                                
                </div>
            </div>
    )
}
import { CosmeticsChemicalIngr } from "@/types/chemical"

interface Props {
    mfds : CosmeticsChemicalIngr['MFDS'];
    db : CosmeticsChemicalIngr['DB'] | null;
    kcia : CosmeticsChemicalIngr['KCIA'];
}

export default function CosmeticsChemIngrInfo({mfds, db, kcia}:Props) {

    // 성분명은 식약처(MFDS) > DB > KCIA 순으로 사용
    const krName = mfds?.INGR_KOR_NAME ?? db?.ingr_kr_name ?? kcia?.성분명;
    const enName = mfds?.INGR_ENG_NAME ?? db?.ingr_en_name;
    // DB 값을 우선 사용하고, 없으면 KCIA 값을 사용
    const purpose = db?.ingr_purpose ?? kcia?.배합목적;
    const definition = db?.ingr_definition ?? kcia?.["기원 및 정의"];

    return (
            <div className="flex flex-col gap-[16]">
                <div className="flex flex-col gap-[4]">
                    <span className="font-bold text-chartreuse-green-37">선택한 성분</span>
                    <span className="font-bold text-24">{krName}</span>
                    <span>{enName}</span>
                </div>
                <div className="flex flex-col rounded-4 border-l-4 border-chartreuse-green-37 bg-grey-95 px-[16] py-[14] gap-[2]">
                    <span className="font-bold text-grey-17">주요용도</span>
                    <div className="flex flex-row px-[10]">
                        <span>{purpose}</span>
                    </div>
                </div>
                <div className="flex flex-col rounded-4 border border-grey-95 px-[16] py-[14] gap-[20]">
                    <span>정의와 출처</span>
                    <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                        <span className="flex-1">정의</span>
                        <span className="flex-3">{definition}</span>
                    </div>
                    <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                        <span className="flex-1">데이터 출처</span>
                        <span className="flex-3">대한화장품협회(KCIA) 성분사전</span>
                    </div>                                
                </div>
            </div>
    )
}
import { ConsumerChemicalIngr } from "@/types/chemical";

interface Props {
    consumerChem : ConsumerChemicalIngr[]
}

function getHazardGroup(entries:string[], codes:string[]):string[] {
    const result:string[] = [];
    entries.forEach((val, idx) => {
        const str = `${val}(${codes[idx]})`;
        result.push(str)
    })

    return result
}

export default function CosmeticsChemIngrInfo({consumerChem}:Props) {

    return (
        consumerChem.map((chem) =>       
            <div className="flex flex-col gap-[16] py-[30] border-b-2 border-chartreuse-green-14-45" key={chem.cas_num}>
                <div className="flex flex-col gap-[4]">
                    <span className="font-bold text-24">{chem.kr_name}</span>
                    <span>{chem.en_name}</span>
                </div>
                {chem.hazard ?
                <>
                <div className="flex flex-col rounded-4 border-l-4 border-chartreuse-green-37 bg-grey-95 px-[16] py-[14] gap-[2]">
                    <span className="font-bold text-grey-17">유해성 분류</span>
                    <div className="flex flex-row px-[10] gap-[4]">
                        {getHazardGroup(
                            chem.hazard.entries, chem.hazard.codes).map((h) => <span key={h}>{h}</span>)}
                    </div>
                </div>
                {
                    chem.hazard.entries.map((val, idx) => {
                        return (
                        <div key={val} className="flex flex-col rounded-4 border border-grey-95 px-[16] py-[14] gap-[20]">
                            <span>{chem.hazard?.category[idx]}</span>
                            <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                                <span className="flex-1">{chem.hazard?.entries[idx]}</span>
                                <span className="flex-3">{chem.hazard?.words[idx]}</span>
                            </div>
                            <div className="flex flex-row border-t py-[14] border-chartreuse-green-89">
                                <span className="flex-1">데이터 출처</span>
                                <span className="flex-3">기후에너지환경부 화학물질정보처리시스템</span>
                            </div>                         
                        </div>)
                    })
                }

                </>
                : ''
                }
            </div>
        )       
    )
}
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Summary() {

    const router = useRouter();

    function handleClick() {
         router.push('/about');
    }

    return (
                <section className="flex flex-col gap-6 p-5 md:flex-row md:gap-8 md:p-8 border border-chartreuse-green-86 rounded-8">
                    <div className="flex-2 flex flex-col items-start gap-[10.9px] break-keep">
                        <div className="flex flex-row items-center gap-2">
                            <Image width={16} height={16} style={{ width : 'auto', height: 'auto' }} src="/images/empty-leaf.svg" alt="비어있는 나뭇잎"/>
                            <span className="text-chartreuse-green-37 font-14 font-bold">화장품 · 생활화학제품 성분 정보</span>
                        </div>
                        <div className="flex flex-col text-32 md:text-40 font-bold leading-[1.2]">
                            <span className="text-grey-17">나에게 맞는 성분,</span>
                            <span className="text-chartreuse-green-37">소담하게 기록하다.</span>
                        </div>
                        <div className="flex flex-col text-grey-39 text-17 leading-28.9">
                            <span>화장품의 전성분을 붙여넣으면 성분별 용도를 확인할 수 있어요.</span>
                            <span>생활화학제품의 전성분을 붙여넣으면 유해물질 존재 여부를 확인할 수 있어요.</span>
                        </div>
                        <div className="flex flex-row">
                            <button onClick={handleClick} className="cursor-pointer">
                                <span className=" text-chartreuse-green-37 text-14 leading-22.4">서비스 소개 보기 {'>'}</span>
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 flex justify-center items-center md:justify-start md:items-start">
                        <Image width={300} height={250} src="/images/sodam-mascot-can-badge.svg" alt="소담 마스코트 캔뱃지"/>
                    </div>
                </section>
    )

}
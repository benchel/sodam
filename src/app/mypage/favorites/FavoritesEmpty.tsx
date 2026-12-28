import Image from "next/image";
import Link from "next/link";
import { LuSearch } from "react-icons/lu";
import { buttonClass } from "./FavoritesHeader";

// 저장한 관심 제품이 하나도 없을 때 보여 주는 안내
export default function FavoritesEmpty() {
  return (
    <div className="flex min-h-96 flex-col items-center justify-center rounded-lg border border-chartreuse-green-86 px-5 py-14 text-center">
      <Image
        src="/images/char_main_hero.png"
        alt=""
        aria-hidden="true"
        width={128}
        height={170}
        className="mb-5 h-auto w-24 sm:w-28"
      />
      <h2 className="text-xl font-bold text-grey-17">아직 관심 제품이 없어요.</h2>
      <p className="mt-2 text-grey-39">궁금한 제품의 성분을 분석하고<br />나만의 기록을 시작해 보세요.</p>
      <Link href="/analysis" className={`${buttonClass} mt-5`}>
        <LuSearch size={18} aria-hidden="true" />
        성분 분석하러 가기
      </Link>
    </div>
  );
}

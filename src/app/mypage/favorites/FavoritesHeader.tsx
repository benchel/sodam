import Link from "next/link";
import { LuSearch } from "react-icons/lu";

// 페이지 레이아웃과 FavoritesClient가 함께 쓰는 값
export const mainClass = "mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:pb-16";
// 삭제 후 FavoritesClient가 제목으로 포커스를 옮길 때 찾는 id
export const headingId = "favorites-heading";
export const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded border border-chartreuse-green-37 bg-chartreuse-green-37 px-4 text-sm font-semibold text-white hover:bg-chartreuse-green-19 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37";

// 관심 제품 페이지 제목·설명·분석 버튼. Suspense 밖에 두어 목록을 받는 동안에도 교체되지 않게 한다.
export default function FavoritesHeader() {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 id={headingId} tabIndex={-1} className="text-3xl font-bold text-grey-17">관심 제품</h1>
        <p className="mt-2 text-base text-grey-39">즐겨찾기를 눌러 저장한 제품을 모아 보고, 다른 제품과 비교할 수 있어요.</p>
      </div>
      <Link href="/analysis" className={buttonClass}>
        <LuSearch size={18} aria-hidden="true" />
        새 제품 분석하기
      </Link>
    </div>
  );
}

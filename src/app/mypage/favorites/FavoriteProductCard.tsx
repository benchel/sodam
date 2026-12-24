"use client";

import Image from "next/image";
import Link from "next/link";
import { LuTrash2 } from "react-icons/lu";
import type { InterestProduct } from "@/types/interest";
import { formatRegistrationDate } from "./formatRegistrationDate";

interface FavoriteProductCardProps {
  product: InterestProduct;
  // 이 제품을 삭제하는 중인지 여부
  isDeleting: boolean;
  // 목록의 어떤 제품이든 삭제 중이면 모든 삭제 버튼을 잠근다.
  deleteDisabled: boolean;
  onDelete: (product: InterestProduct) => void;
}

// 제품 정보와 상세·비교·삭제 동작을 한 행에 표시한다.
export default function FavoriteProductCard({
  product,
  isDeleting,
  deleteDisabled,
  onDelete,
}: FavoriteProductCardProps) {
  const hasIngredients = !!product.ingredient_list?.trim();
  const hasCategoryIcon = product.category === "화장품" || product.category === "생활화학제품";
  const categoryIcon = product.category === "화장품" ? "/images/water-drop.svg" : "/images/empty-home.svg";
  const deleteLabel = isDeleting ? "삭제 중" : "삭제";

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:flex-nowrap">
      <div className="min-w-0 lg:flex-1">
        <h2 className="break-keep [overflow-wrap:anywhere] text-lg font-bold text-chartreuse-green-19">
          {product.product_name}
        </h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-grey-39">
          <span className="inline-flex items-center gap-1 rounded border border-chartreuse-green-86 px-2 py-1 text-xs font-semibold text-grey-17">
            {hasCategoryIcon && (
              <Image
                src={categoryIcon}
                width={18}
                height={18}
                alt=""
                aria-hidden="true"
              />
            )}
            {product.category}
          </span>
          <span>{hasIngredients ? "성분 정보 있음" : "성분 정보 없음"}</span>
          <span>{formatRegistrationDate(product.created_at)}</span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 text-sm font-semibold sm:flex sm:w-auto lg:shrink-0">
        <Link
          href={`/mypage/favorites/${encodeURIComponent(product.id)}`}
          className="inline-flex min-h-11 items-center justify-center rounded border border-chartreuse-green-37 px-4 text-chartreuse-green-37 hover:bg-grey-94-2 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37"
        >
          상세 보기
        </Link>
        {hasIngredients ? (
          <Link
            href={`/comparison?interestId=${encodeURIComponent(product.id)}`}
            className="inline-flex min-h-11 items-center justify-center break-keep rounded border border-chartreuse-green-37 px-2 text-chartreuse-green-37 hover:bg-grey-94-2 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37 sm:px-4"
          >
            비교하기
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="min-h-11 break-keep rounded border border-grey-53 px-2 text-grey-39 opacity-60 sm:px-4"
          >
            비교하기
          </button>
        )}

        <button
          type="button"
          disabled={deleteDisabled}
          onClick={() => onDelete(product)}
          aria-label={`${product.product_name} 관심 제품에서 ${deleteLabel}`}
          className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded border border-red-51 px-4 text-red-51 enabled:hover:bg-red-51 enabled:hover:text-white enabled:active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-51 disabled:opacity-50 sm:col-span-1"
        >
          <LuTrash2 size={16} aria-hidden="true" />
          {isDeleting ? "삭제 중..." : "삭제"}
        </button>
      </div>
    </li>
  );
}

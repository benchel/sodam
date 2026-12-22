import { useState } from "react";
import type { IngredientMemo as ApiIngredientMemo } from "@/types/ingredient";


export function useIngredientMemos(memos:ApiIngredientMemo[]){
  const [openMemoIngredient, setOpenMemoIngredient] = useState<string | null>(null);

  const toggleMemo = (ingredient: string) => {
    setOpenMemoIngredient((prev) => (prev === ingredient ? null : ingredient));
  };

  const getIngredientMemos = (ingredient: string): ApiIngredientMemo[] => {
    // 성분명 내 일반·특수 공백을 제거하여 메모 조회 오류 방지
    const key = ingredient.replace(/\s/g, "");
    return memos.filter((memo) => memo.ingredient_name.replace(/\s/g, "") === key);
  };

  return{
    // 메모 상태
    openMemoIngredient,
    setOpenMemoIngredient,

    //메모 열기 닫기
    toggleMemo,

    // 메모 성분 검색 함수
    getIngredientMemos
  }
}
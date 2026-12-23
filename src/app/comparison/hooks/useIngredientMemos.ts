import { useMemo, useState } from "react";
import type { IngredientMemo as ApiIngredientMemo } from "@/types/ingredient";


export function useIngredientMemos(memos:ApiIngredientMemo[]){
  const [openMemoIngredient, setOpenMemoIngredient] = useState<string | null>(null);

  const toggleMemo = (ingredient: string) => {
    setOpenMemoIngredient((prev) => (prev === ingredient ? null : ingredient));
  };

  // 성분명별 메모 분류 및 결과 재사용
  const memosByIngredient = useMemo(()=>{
    const groupedMemos = new Map<string, ApiIngredientMemo[]>();

    memos.forEach((memo)=>{
      const key = memo.ingredient_name.replace(/\s/g, "");

      const existingMemos = groupedMemos.get(key);

      if (existingMemos) {
        // 기존 메모 배열에 추가
        existingMemos.push(memo);
      } else {
        // 해당 성분의 메모 배열을 처음 생성
        groupedMemos.set(key, [memo]);
      }
    });

    return groupedMemos;
  },[memos]);

  const getIngredientMemos = (ingredient: string): ApiIngredientMemo[] => {
    // 성분명 내 일반·특수 공백을 제거하여 메모 조회 오류 방지
    const key = ingredient.replace(/\s/g, "");
    // 해당 성분의 메모를 반환하고, 없으면 빈 배열 반환
    return memosByIngredient.get(key) ?? [];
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
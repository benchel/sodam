import { useLayoutEffect, useState } from "react";
import { useAnalyzedProduct } from "./useAnalyzedProduct";

export function useBaseProduct(userId: string) {
  // 기존 분석 제품 조회
  const analyzedProduct = useAnalyzedProduct(userId);

  // 제품 A 초기화 여부
  const [isCleared, setIsCleared] = useState(false);

  // 제품 A 정보
  let productNameA: string | null = null;
  let productIngredientsA: string = "";

  if (!isCleared) {
    productNameA = analyzedProduct?.name ?? null;
    productIngredientsA = analyzedProduct?.ingredients ?? "";
  }

  // 제품 A 초기화
  const handleResetProductA = () => {
    setIsCleared(true);
  };

  // 페이지 이동 시 초기화 상태 해제
  useLayoutEffect(() => {
    return () => {
      setIsCleared(false);
    };
  }, []);

  return {
    productNameA,
    productIngredientsA,
    handleResetProductA,
  };
}
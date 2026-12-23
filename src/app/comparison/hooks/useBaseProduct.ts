import { useLayoutEffect, useState } from "react";
import { useAnalyzedProduct } from "./useAnalyzedProduct";
import type { ComparisonContentProps } from "../types";

export function useBaseProduct(
  userId: string,
  savedProducts: ComparisonContentProps["savedProducts"],
  initialProductId: string
) {
  // 기존 분석 제품 조회
  const analyzedProduct = useAnalyzedProduct(userId);

  // 관심 제품 선택 상태
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProductId);

  // 제품 A 초기화 여부
  const [isCleared, setIsCleared] = useState(false);

  // 관심 제품 선택 화면 표시 여부
  const [isSelectingProduct, setIsSelectingProduct] = useState(false);

  // 선택한 관심 제품 찾기
  const selectedProduct = savedProducts.find(
    (product) => product.id === selectedProductId
  );

  // 제품 A 이름 및 성분 초기값
  let productNameA: string | null = null;
  let productIngredientsA: string = "";

  // 제품 A의 상태에 따라 제품 정보 결정
  if (isCleared) {
    // 초기화한 경우
    productNameA = null;
    productIngredientsA = "";
  } else if (selectedProduct) {
    // 선택한 관심 제품이 있는 경우
    productNameA = selectedProduct.product_name;
    productIngredientsA = selectedProduct.ingredient_list ?? "";
  } else {
    // 기존 분석 제품을 사용하는 경우
    productNameA = analyzedProduct?.name ?? null;
    productIngredientsA = analyzedProduct?.ingredients ?? "";
  }

  // 제품 A 초기화
  const handleResetProductA = () => {
    setSelectedProductId("");
    setIsCleared(true);
    setIsSelectingProduct(false);
  };
  // 관심 제품 선택
  const handleSelectProductA = (id: string) => {
    setSelectedProductId(id);
    setIsCleared(false);
    setIsSelectingProduct(false);
  };

  // 관심 제품 선택 화면 열기
  const handleOpenProductSelect = () => {
    setIsSelectingProduct(true);
  };
  // 관심 제품 선택 화면 닫기
  const handleCloseProductSelect = () => {
    setIsSelectingProduct(false);
  };

  // 페이지를 벗어날 때 제품 A 상태 초기화
  useLayoutEffect(() => {
    return () => {
      setSelectedProductId(initialProductId);
      setIsCleared(false);
      setIsSelectingProduct(false);
    };
  }, [initialProductId]);

  // 외부에서 사용할 상태 및 함수 반환
  return {
    // 제품 A 정보
    productNameA,
    productIngredientsA,

    // 관심 제품 선택 상태
    selectedProductId,
    isSelectingProduct,

    // 제품 A 초기화 및 선택
    handleResetProductA,
    handleSelectProductA,

    // 관심 제품 선택 화면 전환
    handleOpenProductSelect,
    handleCloseProductSelect,
  };
}
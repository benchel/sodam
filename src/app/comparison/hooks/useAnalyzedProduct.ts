"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Product as AnalyzedProduct } from "@/types/product";
import { isValidProduct } from "../utils/validateProduct";

// ========================================
// 외부 저장소 관련 함수 (Hook 외부에 유지)
// ========================================

// 브라우저 저장소의 현재 값 가져오기
function getSnapshot() {
  return sessionStorage.getItem("product");
}

// 서버에서 사용할 초기값 반환
function getServerSnapshot() {
  return null;
}

// 외부 저장소 변경 구독
function subscribe(callback: () => void) {
  addEventListener("storage", callback);

  return () => {
    removeEventListener("storage", callback);
  };
}

// 제품을 저장한 사용자 ID 가져오기
function getOwnerSnapshot() {
  return sessionStorage.getItem("productOwner");
}

// ========================================
// 분석 제품 조회 Custom Hook
// ========================================

export function useAnalyzedProduct( userId: string | null ): AnalyzedProduct | null {

  // 제품 데이터 조회
  const productSnapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  // 제품 소유자 조회
  const ownerSnapshot = useSyncExternalStore(
    subscribe,
    getOwnerSnapshot,
    getServerSnapshot
  );

  // 제품 데이터 변환 및 예외 처리
  const parsedProduct = useMemo(() => {
    try {
      if(!productSnapshot){
        return null;
      }
      const data: unknown = JSON.parse(productSnapshot);

      if(!isValidProduct(data)){
        return null;
      }

      return data;
    } catch {
      return null;
    }
  }, [productSnapshot]);

  // 사용자 ID 변환 및 예외 처리
  const parsedOwner = useMemo(() => {
    try {
      return ownerSnapshot ? JSON.parse(ownerSnapshot) : null;
    } catch {
      return null;
    }
  }, [ownerSnapshot]);

  // 현재 사용자와 제품 소유자 비교
  const isSameOwner =
    userId !== null && userId === parsedOwner;

  // 이검증된 분석 제품 데이터
  const analyzedProduct: AnalyzedProduct | null = isSameOwner ? parsedProduct : null;

  // 분석 제품 데이터 반환
  return analyzedProduct;
}
// 공통 타입 가져오기
import type { InterestProduct } from "@/types/interest";
import type { IngredientMemo as ApiIngredientMemo } from "@/types/ingredient";

// 제품 정보
export interface Product {
  id: string;
  name: string;
  category: string;
  ingredients: string[];
}

// 성분 메모 정보
export interface IngredientMemo {
  id: number;
  content: string;
  productName: string;
  createdAt: string;
}

// 제품 입력 방식
export type InputMode = "select" | "manual";

// 제품 비교 컴포넌트에서 전달받는 Props
export interface ComparisonContentProps {
  userId: string;
  savedProducts: InterestProduct[];
  memos: ApiIngredientMemo[];
  error: string;
  memoError: string;
}
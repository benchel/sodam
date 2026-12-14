// 제품 정보
export interface Product {
  id: number;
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
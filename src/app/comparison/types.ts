// 공통 타입 가져오기
import type { InterestProduct } from "@/types/interest";
import type { IngredientMemo as ApiIngredientMemo } from "@/types/ingredient";
// 성분 비교 함수의 반환 타입 재사용
import type { compareIngredients } from "./utils/compareIngredients";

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
  // 관심 제품에서 전달받은 초기 선택 제품 ID
  initialProductId: string;
}

// 제품 A 카드 Props 타입
export type AnalyzedProductCardProps = {
  // 제품 이름
  productName: string | null;

  // 관심 제품 목록 및 선택 상태
  savedProducts: ComparisonContentProps["savedProducts"];
  selectedProductId: string;
  isSelectingProduct: boolean;

  // 제품 초기화 및 선택
  handleResetProductA: () => void;
  handleSelectProductA: (id: string) => void;

  // 관심 제품 선택 화면 전환
  handleOpenProductSelect: () => void;
  handleCloseProductSelect: () => void;
}

// 제품 B 카드 Props 타입
export type CompareProductCardProps = {
  // 입력 방식
  inputMode: InputMode;

  // 관심 제품 목록 및 선택한 제품
  savedProducts: ComparisonContentProps["savedProducts"];
  selectedProductId: string;

  // 직접 입력한 제품 정보
  manualName: string;
  manualIngredients: string;

  // 이벤트 처리 함수
  handleProductChange: (id: string) => void;
  handleModeChange: (mode: InputMode) => void;
  setManualName: (name: string) => void;
  handleManualIngredientsChange: (ingredients: string) => void;
};

// 제품 비교 결과 컴포넌트 Props 타입
export type ComparisonResultProps = {
  memoError: string;
  hasCompareTarget: boolean;
  resetKey: string;

  // 성분 비교 결과 타입
  result: ReturnType<typeof compareIngredients>;

  // 제품 A 및 B 이름
  productNameA: string | null;
  productNameB: string;

  // 성분 칩 및 메모 렌더링 함수
  renderChips: (ingredients: string[], isCommon: boolean) => React.ReactNode;
};
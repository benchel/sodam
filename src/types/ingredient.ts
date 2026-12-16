// DB에서 반환되는 성분 메모 타입
export type IngredientMemoRow = {
  id: string;
  ingredient_name: string;
  memo: string;
  created_at: Date;
};

// 클라이언트에서 사용하는 성분 메모 타입
export type IngredientMemo = {
  id: string;
  ingredient_name: string;
  memo: string;
  created_at: string;
};
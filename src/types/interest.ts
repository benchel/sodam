
/**
 * 클라이언트에 전달하는 관심제품 데이터 타입
 */
export type InterestProduct = {
  id: string;
  category: string;
  product_name: string;
  ingredient_list: string | null;
  created_at: string;
};

/**
 * PostgreSQL에서 조회한 관심제품 데이터 타입
 */
export type InterestProductRow = Omit<InterestProduct, "created_at"> & {
  created_at: Date;
};

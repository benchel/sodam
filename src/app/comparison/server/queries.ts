// 서버 전용 모듈로 지정
import "server-only";

import { pool } from "@/utils/db/postgre-sql";
import type { InterestProduct, InterestProductRow } from "@/types/interest";
import { IngredientMemo , IngredientMemoRow } from "@/types/ingredient";

// 사용자별 관심 제품 목록 조회
export async function listInterestProducts( userId: string ): Promise<InterestProduct[]> {

  // 해당 사용자의 관심 제품 DB 조회
  const { rows } = await pool.query<InterestProductRow>(
    `SELECT
      id,
      category,
      product_name,
      ingredient_list,
      created_at
      FROM public.interest_product
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC`,
    [userId]
  );

  // DB 조회 결과를 화면에서 사용할 데이터로 변환
  const products: InterestProduct[] = rows.map((row) => ({
    id: row.id,
    category: row.category,
    product_name: row.product_name,
    ingredient_list: row.ingredient_list,
    created_at: row.created_at.toISOString(),
  }));

  // 관심 제품 목록 반환
  return products;
}

// 사용자별 성분 메모 목록 조회
export async function listIngredientMemos(
  userId: string
): Promise<IngredientMemo[]> {

  // 해당 사용자의 성분 메모 DB 조회
  const { rows } = await pool.query<IngredientMemoRow>(
    `SELECT
      id,
      ingredient_name,
      memo,
      created_at
      FROM public.ingredient_memo
      WHERE user_id = $1
      ORDER BY created_at DESC, id DESC`,
    [userId]
  );

  // DB 조회 결과를 화면에서 사용할 데이터로 변환
  const memos: IngredientMemo[] = rows.map((row) => ({
    id: row.id,
    ingredient_name: row.ingredient_name,
    memo: row.memo,
    created_at: row.created_at.toISOString(),
  }));

  // 성분 메모 목록 반환
  return memos;
}
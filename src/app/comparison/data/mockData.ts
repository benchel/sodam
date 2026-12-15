import type { Product, IngredientMemo } from "../types";

/* ------------------------------------------------------------------
 * 임시 데이터 (나중에 Supabase 연동 시 교체)
 * ------------------------------------------------------------------ */
// A. 방금 분석한 제품 (나중에는 성분 분석 페이지에서 넘겨받음)
export const ANALYZED_PRODUCT: Product = {
  id: "100",
  name: "데일리 수분 토너 (리뉴얼)",
  category: "화장품",
  ingredients: [
    "정제수",
    "글리세린",
    "부틸렌글라이콜",
    "판테놀",
    "1,2-헥산다이올",
    "소듐하이알루로네이트",
    "나이아신아마이드",
    "카멜리아시넨시스잎추출물",
    "향료",
    "알란토인",
    "베타인",
    "에틸헥실글리세린",
  ],
};

// B. 내가 저장한 제품 목록
export const SAVED_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "수분 진정 토너",
    category: "화장품",
    ingredients: [
      "정제수",
      "글리세린",
      "부틸렌글라이콜",
      "판테놀",
      "마데카소사이드",
      "1,2-헥산다이올",
      "소듐하이알루로네이트",
      "알란토인",
      "베타인",
      "에틸헥실글리세린",
      "다이소듐이디티에이",
    ],
  },
  {
    id: "2",
    name: "데일리 장벽 크림",
    category: "화장품",
    ingredients: ["정제수", "글리세린", "세라마이드엔피", "판테놀", "스쿠알란", "부틸렌글라이콜", "1,2-헥산다이올", "향료"],
  }
];

// 내가 성분에 남긴 메모 (성분 이름 + 메모 목록)
export const MY_MEMOS: Record<string, IngredientMemo[]> = {
  판테놀: [
    { id: 1, content: "저녁에 바른 다음 날 아침까지 당김이 덜했다.", productName: "수분 진정 토너", createdAt: "2026.12.02" },
    { id: 2, content: "건조한 날 여러 번 덧발라도 따갑지 않았다.", productName: "데일리 장벽 크림", createdAt: "2026.11.18" },
    { id: 3, content: "각질이 일어난 부위에 쓰니 진정이 빨랐다.", productName: "수분 진정 토너", createdAt: "2026.10.30" },
  ],
  향료: [
    { id: 4, content: "향이 진한 제품은 아침보다 저녁에 쓰는 편이 더 편했다.", productName: "데일리 장벽 크림", createdAt: "2026.11.29" },
  ],
};

// 표준 성분명과 일치하지 않아 확인이 필요한 성분
export const UNVERIFIED_INGREDIENTS: Record<string, string> = {
  카멜리아시넨시스잎추출물: "표준 성분명과 정확히 일치하지 않아 확인이 필요한 성분이에요.",
};
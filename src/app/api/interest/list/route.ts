import { listInterestProducts } from "@/app/comparison/server/queries";
import { getUser } from "@/utils/supabase/getUser";
import { connection, NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store" };

// GET /api/interest/list
export async function GET() {
  await connection();
  try {
    // 1. 서버에서 로그인 사용자 확인
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401, headers }
      );
    }

    // 2. 로그인 사용자의 관심제품만 최신순으로 조회 (제품 비교 화면과 같은 공통 쿼리)
    const products = await listInterestProducts(user.id);

    // 3. JSON 응답 반환
    return NextResponse.json(products, {
      headers,
    });
  } catch (error) {
    console.error("관심제품 목록 조회 실패:", error);

    return NextResponse.json(
      { error: "관심제품 목록을 불러오지 못했습니다." },
      { status: 500, headers }
    );
  }
}

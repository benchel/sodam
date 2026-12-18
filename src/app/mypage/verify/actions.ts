
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";
import { VERIFIED_COOKIE_NAME, VERIFY_VALID_SECONDS } from "./verifyCookie";

/* 
비밀번호 확인 (서버에서 처리)
 - 지금 로그인한 사람의 이메일 + 입력한 비밀번호로 다시 로그인.
   -> 성공하면 "비밀번호 확인 통과" 쿠키를 남김
 - 회원정보 변경 페이지는 이 쿠키가 있어야만 열림
 - 로그인 서버 액션(sign-in/utils/actions.ts)과 같은 방식
*/
export type VerifyResult = "ok" | "wrong" | "notLoggedIn" | "rateLimit" | "error";

export async function verifyPassword(password: string): Promise<VerifyResult> {
  const supabase = await createClient();

  // 1. 로그인한 사용자 이메일 가져오기
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return "notLoggedIn";

  // 2. 이메일 + 입력한 비밀번호로 로그인 시도
  const { error } = await supabase.auth.signInWithPassword({
    email: user.email,
    password,
  });

  if (error) {
    if (error.code === "invalid_credentials") return "wrong"; // 비밀번호가 틀림
    if (error.status === 429 || error.code === "over_request_rate_limit") return "rateLimit";
    console.error(error); // 그 밖의 오류(네트워크 등)
    return "error";
  }

  // 3. 방금 다시 로그인하면서 새로 생긴 로그인 세션의 번호(session_id) 가져오기
  const { data } = await supabase.auth.getClaims();
  const sessionId = data?.claims?.session_id;
  if (!sessionId) return "error";

  // 4. "이 세션은 비밀번호 확인을 통과했음"을 담은 쿠키 저장
  const cookieStore = await cookies();
  cookieStore.set(VERIFIED_COOKIE_NAME, sessionId, {
    httpOnly: true, // 브라우저 자바스크립트로는 읽거나 바꿀 수 없음
    secure: process.env.NODE_ENV === "production", // 배포 환경에서는 https에서만 전송
    sameSite: "lax",
    path: "/mypage", // 마이페이지 아래에서만 사용
    maxAge: VERIFY_VALID_SECONDS, // 5분 뒤 자동으로 사라짐
  });

  // 전에 "verify로 보내기"로 기억된 edit 화면이 있으면 지우고 새로 확인
  revalidatePath("/mypage/edit");
  return "ok";
}

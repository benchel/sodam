import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { hasRecoveryAmr } from './hasRecoveryAmr';

// Supabase 인증 세션 확인 및 갱신
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        // 요청에 포함된 쿠키 읽기
        getAll() {
          return request.cookies.getAll();
        },

        // 갱신된 인증 쿠키 저장
        setAll(cookiesToSet, cacheHeaders) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );

          // 인증 응답 캐싱 방지
          Object.entries(cacheHeaders ?? {}).forEach(([name, value]) =>
            response.headers.set(name, value)
          );
        },
      },
    }
  );

  // JWT 검증 및 인증 정보 조회
  const { data } = await supabase.auth.getClaims();

  // 비밀번호 복구 세션 판별
  const isRecovery = hasRecoveryAmr(data?.claims);

  // 현재 요청 경로
  const pathname = request.nextUrl.pathname;

  // 회원 전용 페이지 및 하위 경로 확인
  const isProtectedPage =
    pathname === "/mypage" ||
    pathname.startsWith("/mypage/") ||
    pathname === "/compare" ||
    pathname.startsWith("/compare/") ||
    pathname === "/comparison" ||
    pathname.startsWith("/comparison/");

  // 관심 제품 API 접근 확인
  const isProtectedApi =
    pathname === "/api/interest" ||
    pathname.startsWith("/api/interest/");

  // 복구 세션의 회원 전용 페이지 접근 제한
  // 프리페치로 인한 세션 종료를 방지하기 위해
  // 로그아웃하지 않고 리다이렉트만 처리
  if (isRecovery && isProtectedPage) {
    const redirectUrl = request.nextUrl.clone();

    redirectUrl.pathname = "/reset-password";
    redirectUrl.search = "";

    const redirectResponse = NextResponse.redirect(redirectUrl);

    // 갱신된 인증 쿠키 유지
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    // 캐시 관련 헤더 유지
    for (const key of ["cache-control", "expires", "pragma"]) {
      const value = response.headers.get(key);

      if (value) {
        redirectResponse.headers.set(key, value);
      }
    }

    return redirectResponse;
  }

  // 복구 세션의 회원 전용 API 접근 제한
  if (isRecovery && isProtectedApi) {
    const forbiddenResponse = NextResponse.json(
      { error: "비밀번호 재설정을 먼저 완료해 주세요." },
      { status: 403 }
    );

    // 갱신된 인증 쿠키 유지
    response.cookies.getAll().forEach((cookie) => {
      forbiddenResponse.cookies.set(cookie);
    });

    // 인증 응답 캐싱 방지
    forbiddenResponse.headers.set("Cache-Control", "no-store");

    return forbiddenResponse;
  }

  return response;
}
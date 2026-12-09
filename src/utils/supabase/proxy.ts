import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Supabase 인증 세션 갱신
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

        // 갱신된 쿠키 저장
        setAll(cookiesToSet, cacheHeaders) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );

          // 인증 응답이 잘못 캐싱되지 않도록 설정
          Object.entries(cacheHeaders ?? {}).forEach(([name, value]) =>
            response.headers.set(name, value)
          );
        },
      },
    }
  );

  // 사용자 인증 정보 확인 및 필요한 경우 갱신
  await supabase.auth.getClaims();

  return response;
}
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { GUEST_ONLY_PATHS, PROTECTED_PATHS } from '../auth/path';

const matches = (pathname: string, paths: string[]) =>
  paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = !!data?.claims;
  const { pathname } = request.nextUrl;

  // 로그인하지 않은 사용자(비회원)가 보호된 페이지 접근 시 로그인 페이지로 이동
  if (!isLoggedIn && matches(pathname, PROTECTED_PATHS)) {
    // 로그인 후 원래 페이지로 돌아갈 수 있도록 경로+쿼리를 next 파라미터로 전달
    const next = pathname + request.nextUrl.search;
    return redirectWithCookies(request, supabaseResponse, '/sign-in', next);
  }

  // 로그인한 사용자가 로그인/회원가입 페이지 접근 시 홈으로 이동
  if (isLoggedIn && matches(pathname, GUEST_ONLY_PATHS)) {
    return redirectWithCookies(request, supabaseResponse, '/');
  }

  return supabaseResponse;
}

// 리다이렉트할 때 갱신된 세션 쿠키를 같이 넘겨야 로그아웃이 안 됨
function redirectWithCookies(
  request: NextRequest,
  from: NextResponse,
  path: string,
  next?: string,
) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  url.search = '';
  if (next) url.searchParams.set('next', next);

  const res = NextResponse.redirect(url);
  from.cookies.getAll().forEach((c) => res.cookies.set(c));
  return res;
}
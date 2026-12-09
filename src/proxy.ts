import { type NextRequest } from 'next/server';
import { updateSession } from './utils/supabase/proxy';

// 페이지 요청 시 인증 세션 갱신
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

// 정적 파일은 실행 대상에서 제외
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
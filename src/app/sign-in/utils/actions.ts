'use server';

import { revalidatePath } from 'next/cache';
import { redirect, RedirectType } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { getSafeNext } from '@/utils/auth/path';

export type LoginErrorCode = 'rate_limit' | 'invalid_credentials' | 'unknown';

/**
 * 서버에서 로그인 처리
 * - signInWithPassword 성공 시 서버 Supabase 클라이언트가 로그인 쿠키를 응답에 설정함
 * - revalidatePath로 로그아웃 상태에서 캐시된 화면(예: "/mypage → /sign-in" 리다이렉트)을 비움
 * - 로그인 성공 시 proxy가 넘겨준 next(원래 페이지)로, 없으면 홈으로 이동
 * - 실패 시에만 에러 코드를 반환 (성공하면 redirect가 예외를 던져 반환값이 없음)
 */
export async function login(
  email: string,
  password: string,
  next: string | null,
): Promise<{ error: LoginErrorCode }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.status === 429 || error.code === 'over_request_rate_limit') {
      return { error: 'rate_limit' };
    }
    if (error.code === 'invalid_credentials') {
      return { error: 'invalid_credentials' };
    }
    return { error: 'unknown' };
  }

  revalidatePath('/', 'layout');
  // redirect는 내부적으로 예외를 던지므로 try/catch 밖에서 호출해야 함
  // replace: 뒤로가기 시 로그인 페이지로 돌아오지 않도록
  redirect(getSafeNext(next), RedirectType.replace);
}

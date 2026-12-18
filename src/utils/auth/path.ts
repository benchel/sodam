// 로그인한 사용자만 접근 가능
export const PROTECTED_PATHS = ['/mypage', '/mypage/*', '/comparison'];

// 로그인하지 않은 사용자만 접근 가능
export const GUEST_ONLY_PATHS = ['/sign-in', '/sign-up', '/forgot-password'];


/**
 * 오픈 리다이렉트 방지: 같은 사이트 내부 경로("/..."만 허용)
 * "//evil.com", "/\evil.com" 같은 외부 이동은 막고 홈으로 보냄
 */
export function getSafeNext(next: string | null) {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return '/';
  }
  return next;
}
// 로그인한 사용자만 접근 가능
export const PROTECTED_PATHS = ['/mypage', '/mypage/*'];

// 로그인하지 않은 사용자만 접근 가능
export const GUEST_ONLY_PATHS = ['/sign-in', '/sign-up', '/forgot-password'];
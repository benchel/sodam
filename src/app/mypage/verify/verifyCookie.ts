
/*
 비밀번호 확인 통과 쿠키 설정값
 - 쿠키 저장(actions.ts)과 쿠키 확인(page.tsx)에서 같이 사용
 - "use server" 파일에서는 함수만 내보낼 수 있어서 따로 분리
 */

export const VERIFIED_COOKIE_NAME = "sodam_password_verified";
export const VERIFY_VALID_SECONDS = 5 * 60; // 5분
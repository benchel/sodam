// 서버에서 Supabase를 사용하기 위한 함수
import { createServerClient } from '@supabase/ssr';

// Next.js에서 쿠키를 관리하기 위한 함수
import { cookies } from 'next/headers';

// Supabase 프로젝트 주소와 공개 키 가져오기
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// 서버용 Supabase 연결 객체 생성
export async function createClient() {

  // 현재 요청의 쿠키 가져오기
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {

      // 쿠키 정보 읽기
      getAll() {
        return cookieStore.getAll();
      },

      // 쿠키 정보 저장 및 갱신
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // 서버 컴포넌트에서 쿠키 변경이 불가능한 경우
          // 별도의 세션 갱신 설정에서 처리
        }
      },
    },
  });
}
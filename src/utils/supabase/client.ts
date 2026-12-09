// 브라우저에서 Supabase를 사용하기 위한 함수 가져오기
import { createBrowserClient } from '@supabase/ssr';

// Supabase 프로젝트 주소 가져오기
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;

// Supabase 공개 키 가져오기
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// 브라우저용 Supabase 연결 객체 생성
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
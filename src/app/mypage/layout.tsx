
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import LoginAlert from "./loginAlert";
import PageLoading from "@/app/components/PageLoading";



// 로그아웃 상태에서는 일부러 page.tsx를 안 보여 주기 때문에,
// Next.js의 "빠른 이동(instant navigation) 검사"는 건너뛰도록 설정
export const instant = false;

// 마이페이지 내 모든 페이지에 적용.
// 로그인하지 않은 사용자에게는 페이지 대신 알림을 띄우고 로그인 페이지로 보냄
// 로그인 확인은 <Suspense> 안에서 해야 Next.js가 경고하지 않음
export default function MyPageLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageLoading message="로그인 상태를 확인하고 있어요." />}>
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}

// 로그인 여부 확인: 로그인했으면 페이지를, 안 했으면 알림을 보여줌.
async function AuthGate({ children }: { children: ReactNode }) {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <LoginAlert />;
  }

  return children;
}

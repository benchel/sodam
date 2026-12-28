
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUser } from "@/utils/supabase/getUser";
import { createClient } from "@/utils/supabase/server";
import PageLoading from "@/app/components/PageLoading"; // 팀 공용 로딩 애니메이션
import { VERIFIED_COOKIE_NAME, VERIFY_VALID_SECONDS } from "../verify/verifyCookie";
import EditProfileForm from "./EditProfileForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "회원정보 변경",
  description: "프로필 및 회원정보를 확인하고 변경할 수 있습니다.",
};

/*
회원정보 변경 페이지(서버 컴포넌트)
 - 로그인한 사용자 정보는 서버에서 한 번만 가져와서(getUser) 폼에 넘김.
 - 로그인 여부 확인은 proxy.ts가 먼저 해줌.
 - 비밀번호 확인(verify)을 방금 통과한 사람만 들어올 수 있음.
*/

export default function EditProfilePage() {
  return (
    // getUser()는 요청마다 실행되는 값.
    // -> <Suspense> 안에서 불러야 Next.js가 경고하지 않음
    <Suspense fallback={<PageLoading />}>
      <EditProfileContent />
    </Suspense>
  );
}

async function EditProfileContent() {
  const user = await getUser();

  // proxy.ts가 이미 막아주지만, 만약을 대비한 안전장치
  if (!user) redirect("/sign-in?next=/mypage/edit"); // 로그인 후 이 페이지로 돌아옴

  // 비밀번호 확인을 거치지 않고 주소창으로 직접 들어온 경우, 비밀번호 확인 페이지로 보냄
  if (!(await isPasswordVerified())) redirect("/mypage/verify");

  return (
    <EditProfileForm
      userId={user.id} // 탈퇴할 때 "사용자ID/" 폴더의 프로필 사진을 지우는 데 사용  
      initialNickname={user.user_metadata?.nickname ?? ""} // 회원가입 및 회원정보 변경 때 저장한 닉네임
      initialEmail={user.email ?? ""}
    />
  );
}

/*
비밀번호 확인을 방금 통과했는지 확인하는 함수. 두 가지를 모두 만족해야 통과.
1. verify 페이지가 남긴 쿠키가 있고, 그 값이 "지금 로그인 세션 번호"와 같음.
 -> 로그인만 하고 주소창을 통해 다이렉트로 들어오면 쿠키가 없어서 막힘.
2. Supabase 로그인 토큰(JWT)의 amr 기록상, 비밀번호를 입력한 지 5분이 안 됨.
 -> 토큰은 Supabase가 서명한 것(사용자가 바꿀 수 없음).
 */

async function isPasswordVerified(): Promise<boolean> {
  const cookieStore = await cookies();
  const verifiedSessionId = cookieStore.get(VERIFIED_COOKIE_NAME)?.value;
  if (!verifiedSessionId) return false; // verify 페이지를 거치지 않은 경우

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims || claims.session_id !== verifiedSessionId) return false; // 다른 로그인 세션의 쿠키

  // 비밀번호로 로그인한 기록 찾기
  const passwordAuth = (claims.amr ?? []).find(
    (entry) => typeof entry !== "string" && entry.method === "password"
  );
  if (!passwordAuth || typeof passwordAuth === "string") return false;

  const nowSeconds = Math.floor(Date.now() / 1000);
  return nowSeconds - passwordAuth.timestamp <= VERIFY_VALID_SECONDS;
}
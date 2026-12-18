import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/utils/supabase/getUser";
import EditProfileForm from "./EditProfileForm";

/* ------------------------------------------------------------------
 * 회원정보 변경 페이지 (서버 컴포넌트)
 * - 로그인한 사용자 정보는 서버에서 한 번만 가져와서(getUser) 폼에 넘겨줌
 * - 로그인 여부 확인은 proxy.ts가 먼저 해 줌
 * ------------------------------------------------------------------ */
export default function EditProfilePage() {
  return (
    // getUser()는 요청마다 실행되는 값이라 <Suspense> 안에서 불러야 Next.js가 경고하지 않음
    <Suspense fallback={null}>
      <EditProfileContent />
    </Suspense>
  );
}

async function EditProfileContent() {
  const user = await getUser(); // 팀 공용 함수 (헤더·관심제품 API와 같은 것)

  // proxy.ts가 이미 막아 주지만, 혹시 모를 경우를 위한 안전장치
  if (!user) redirect("/sign-in");

  return (
    <EditProfileForm
      initialNickname={user.user_metadata?.nickname ?? ""} // 회원가입·회원정보 변경 때 저장한 닉네임
      initialEmail={user.email ?? ""}
    />
  );
}
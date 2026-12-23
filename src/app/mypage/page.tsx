
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/utils/supabase/getUser";
import MyPageContent from "./MyPageContent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "마이페이지",
  description: "회원 정보와 관심 제품, 성분 메모를 확인하고 관리할 수 있습니다.",
};

/*
마이페이지 (서버 컴포넌트)
- 로그인한 사용자 정보는 서버에서 한 번만 가져와서(getUser) 화면에 넘겨줌
- 로그인 여부 확인은 proxy.ts가 먼저 해 줌
*/

export default function MyPage() {
  return (
    // getUser()는 요청마다 실행되는 값.
    // 즉, <Suspense> 안에서 불러야 Next.js가 경고하지 않음
    <Suspense fallback={null}>
      <MyPageLoader />
    </Suspense>
  );
}

async function MyPageLoader() {
  const user = await getUser();

  // proxy.ts가 이미 막아 주지만, 혹시 모를 경우를 위한 안전장치
  if (!user) redirect("/sign-in?next=/mypage");

  return (
    <MyPageContent
      user={{
        id: user.id, // 프로필 사진을 "사용자ID/" 폴더에 저장할 때 사용
        nickname: user.user_metadata?.nickname ?? "",  // 회원가입 및 회원정보 변경 때 저장한 닉네임
        email: user.email ?? "",
        profileImage: user.user_metadata?.profile_image ?? null,  // 업로드한 프로필 사진(없으면 기본 이미지)
      }}
    />
  );
}
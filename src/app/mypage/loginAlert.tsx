
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";



const LOGIN_PATH = "/sign-in";

// 로그인하지 않은 경우 알림을 띄우고 로그인 페이지로 되돌림.
export default function LoginAlert() {
  const router = useRouter();

  useEffect(() => {
    // 화면이 보일 때마다(뒤로가기로 다시 들어왔을 때도) 알림 예약
    const timer = setTimeout(() => {
      alert("로그인이 필요한 서비스입니다.");
      router.replace(LOGIN_PATH);
    }, 0);

    // 화면이 숨겨지거나 사라지면 예약 취소
    return () => clearTimeout(timer);
  }, [router]);

  return null;
}
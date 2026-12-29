"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/utils/supabase/client";
import Toast, { type ToastData } from "./Toast";

type ToastOptions = {
  /** 표시 시간(ms). 기본 4000 */
  duration?: number;
};

type ToastApi = {
  success: (message: string, options?: ToastOptions) => void;
  error: (message: string, options?: ToastOptions) => void;
  info: (message: string, options?: ToastOptions) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

// 루트 layout.tsx에서 한 번만 감싼다. 서버 컴포넌트인 layout의 children은 그대로 서버에서 렌더링된다.
export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastData | null>(null);

  // 알림 함수 묶음은 처음 한 번만 만들어 계속 같은 객체를 넘긴다.
  // 렌더링마다 새 객체를 주면 useToast()를 Effect 의존성에 넣은 컴포넌트가 알림이 뜰 때마다
  // Effect를 다시 실행해 같은 알림을 반복 호출할 수 있다. setToast는 항상 같은 함수라 안전하다.
  // 호출할 때마다 새 객체를 넣으므로 같은 문구를 다시 호출해도 다시 알리고 표시 시간을 처음부터 센다.
  const [api] = useState<ToastApi>(() => ({
    success: (message, options) => setToast({ message, type: "success", duration: options?.duration }),
    error: (message, options) => setToast({ message, type: "error", duration: options?.duration }),
    info: (message, options) => setToast({ message, type: "info", duration: options?.duration }),
  }));

  // 로그아웃·계정 전환으로 로그인 사용자가 바뀌면 이전 사용자의 알림을 지운다.
  // 첫 이벤트(INITIAL_SESSION)는 기준 사용자만 기록해, 인증 확인 전에 띄운 일반 알림은 지우지 않는다.
  // 같은 사용자의 토큰 갱신(TOKEN_REFRESHED 등)은 ID가 같으므로 지우지 않는다.
  useEffect(() => {
    let lastUserId: string | null | undefined;
    const { data: { subscription } } = createClient().auth.onAuthStateChange((_event, session) => {
      const nextUserId = session?.user.id ?? null;
      if (lastUserId !== undefined && nextUserId !== lastUserId) setToast(null);
      lastUserId = nextUserId;
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <ToastContext value={api}>
      {children}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </ToastContext>
  );
}

export function useToast() {
  const api = use(ToastContext);
  if (!api) throw new Error("useToast는 ToastProvider 안에서만 사용할 수 있어요.");
  return api;
}

"use client";

import { useEffect, useEffectEvent, useState, type CSSProperties } from "react";
import { LuCircleAlert, LuCircleCheck, LuInfo } from "react-icons/lu";
import styles from "./css/Toast.module.css";

export type ToastType = "success" | "error" | "info";

export type ToastData = {
  message: string;
  type?: ToastType;
  /** 표시 시간(ms). 기본 4000 */
  duration?: number;
};

type ToastProps = {
  /** useState에 담아 전달한다. 같은 문구라도 새 객체로 넣으면 다시 알리고 표시 시간을 처음부터 센다. */
  toast: ToastData | null;
  onClose: () => void;
};

const defaultDuration = 4000;

const icons = {
  success: LuCircleCheck,
  error: LuCircleAlert,
  info: LuInfo,
};

// 화면 표시만 담당한다. 페이지에서는 직접 렌더링하지 말고 ToastProvider의 useToast()로 호출한다.
export default function Toast({ toast, onClose }: ToastProps) {
  // 새 알림이 올 때마다 번호를 올려 key로 쓴다. 같은 문구가 반복돼도 요소가 새로 그려져
  // 등장 애니메이션이 다시 실행되고, 스크린리더도 새 알림으로 읽는다.
  const [previousToast, setPreviousToast] = useState(toast);
  const [sequence, setSequence] = useState(0);
  if (toast !== previousToast) {
    setPreviousToast(toast);
    setSequence((value) => value + 1);
  }

  const duration =
    toast?.duration !== undefined && Number.isFinite(toast.duration) && toast.duration > 0
      ? toast.duration
      : defaultDuration;

  // 부모가 onClose를 인라인 함수로 넘겨도 렌더링마다 타이머가 다시 시작되지 않도록 Effect Event로 호출한다.
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(close, duration);
    return () => window.clearTimeout(timer);
  }, [toast, duration]);

  const type = toast?.type ?? "success";
  const Icon = icons[type];
  const content = toast && (
    <div
      key={sequence}
      className={`${styles.toast} ${styles[type]}`}
      style={{ "--toast-duration": `${duration}ms` } as CSSProperties}
    >
      <Icon size={24} aria-hidden="true" className={styles.icon} />
      <p className={styles.message}>{toast.message}</p>
    </div>
  );

  // 알림 영역은 항상 DOM에 두고 내용만 바꾼다. 영역이 내용과 함께 새로 생기면 스크린리더가 놓칠 수 있다.
  // 오류는 바로 읽도록 alert, 나머지는 하던 일을 끊지 않도록 status로 알린다. 포커스는 옮기지 않는다.
  return (
    <div className={styles.viewport}>
      <div role="status" aria-live="polite" aria-atomic="true">
        {type !== "error" && content}
      </div>
      <div role="alert" aria-atomic="true">
        {type === "error" && content}
      </div>
    </div>
  );
}

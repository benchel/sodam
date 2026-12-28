"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { LuCircleAlert } from "react-icons/lu";
import styles from "./css/ConfirmModal.module.css";

type ConfirmModalProps = {
  title: string;
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  /** 요청 중 확인 버튼 문구. 기본 "처리 중..." */
  busyText?: string;
  /** danger: 삭제·탈퇴처럼 되돌릴 수 없는 작업 */
  variant?: "default" | "danger";
  /** 제목 위 아이콘(선택). 예: <LuTrash2 size={24} aria-hidden="true" /> */
  icon?: ReactNode;
  /** 부모가 요청 상태를 따로 관리할 때 전달한다. onConfirm이 Promise를 반환하면 넘기지 않아도 된다. */
  busy?: boolean;
  /** 요청 실패 문구. 모달이 열린 동안에는 Toast가 dialog 뒤에 가려지므로 오류는 모달 안에 표시한다. */
  errorMessage?: string | null;
  onCancel: () => void;
  /** Promise를 반환하면 끝날 때까지 버튼·Esc가 잠긴다. 실패하면 errorMessage를 넣고 모달은 닫지 않는다. */
  onConfirm: () => void | Promise<void>;
};

const defaultErrorMessage = "요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.";

// 열 때 렌더링하고 닫을 때 렌더링을 멈추는 방식으로 쓴다. 예: {open && <ConfirmModal ... />}
export default function ConfirmModal({
  title,
  description,
  confirmText = "확인",
  cancelText = "취소",
  busyText = "처리 중...",
  variant = "default",
  icon,
  busy: busyProp = false,
  errorMessage,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  // 모달을 열어 둔 Effect가 활성 상태인지. 언마운트·Activity 숨김으로 정리되면 false가 된다.
  const openRef = useRef(false);
  // 화면이 다시 그려지기 전에 확인 버튼이 연달아 눌려도 요청이 한 번만 나가도록 ref로 먼저 잠근다.
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);
  const busy = busyProp || pending;
  // 부모가 넘긴 구체적인 오류 문구를 우선하고, 없으면 예상하지 못한 예외일 때 기본 문구를 보여 준다.
  const [unexpectedError, setUnexpectedError] = useState(false);
  const shownError = errorMessage || (unexpectedError ? defaultErrorMessage : "");
  // 여러 모달이 함께 쓰여도 aria 연결용 id가 겹치지 않게 한다.
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;

  useEffect(() => {
    const dialog = dialogRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog) return;
    // 모달이 열린 동안 뒤 페이지 스크롤을 막는다. 스크롤바가 사라지며 화면이 옆으로 밀리지 않도록
    // scrollbar-gutter로 자리를 유지하고, 닫을 때는 원래 있던 인라인 스타일 값을 그대로 되돌린다.
    const bodyStyle = document.body.style;
    const rootStyle = document.documentElement.style;
    const properties = ["overflow", "overflow-x", "overflow-y"] as const;
    const previousOverflow = properties.map((name) => ({ name, value: bodyStyle.getPropertyValue(name), priority: bodyStyle.getPropertyPriority(name) }));
    const previousGutter = rootStyle.getPropertyValue("scrollbar-gutter");
    const previousGutterPriority = rootStyle.getPropertyPriority("scrollbar-gutter");
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const needsGutter = scrollbarWidth > 0 && getComputedStyle(document.documentElement).scrollbarGutter === "auto";
    if (needsGutter) rootStyle.setProperty("scrollbar-gutter", "stable");
    bodyStyle.setProperty("overflow", "hidden");
    if (!dialog.open) dialog.showModal();
    openRef.current = true;
    // 실수로 확인하지 않도록 처음 포커스는 취소 버튼에 둔다. 닫힐 때는 모달을 연 요소로 돌려준다.
    cancelRef.current?.focus();
    return () => {
      // 의도한 종료임을 먼저 표시해, 아래 close()로 생기는 close 이벤트에서 다시 열지 않게 한다.
      openRef.current = false;
      if (dialog.open) dialog.close();
      for (const name of properties) bodyStyle.removeProperty(name);
      for (const { name, value, priority } of previousOverflow) {
        if (value) bodyStyle.setProperty(name, value, priority);
      }
      if (needsGutter) {
        if (previousGutter) rootStyle.setProperty("scrollbar-gutter", previousGutter, previousGutterPriority);
        else rootStyle.removeProperty("scrollbar-gutter");
      }
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  function handleCancel() {
    if (!busy) onCancel();
  }

  async function handleConfirm() {
    if (busy || pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setUnexpectedError(false); // 재시도할 때 이전 실패 안내를 지운다
    try {
      await onConfirm();
    } catch (error) {
      // onConfirm 안에서 처리하지 못한 예외도 사용자에게 알리고, 잠금은 아래 finally에서 풀어 다시 시도할 수 있게 한다.
      console.error("ConfirmModal 확인 작업 실패:", error);
      setUnexpectedError(true);
    } finally {
      // 성공 후 부모가 모달을 닫아 화면에서 사라졌다면 아래 상태 변경은 무시된다.
      pendingRef.current = false;
      setPending(false);
    }
  }

  return (
    // 요청 중에는 Esc로 닫히지 않게 하고(closedby 미지원 브라우저는 onCancel에서 막음),
    // 버튼은 disabled 대신 aria-disabled를 써서 포커스가 버튼 밖으로 빠지지 않게 한다.
    <dialog
      ref={dialogRef}
      closedby={busy ? "none" : "closerequest"}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={(event) => {
        // 사용자의 취소 의사는 onCancel(Esc)과 취소 버튼에서만 처리하고, 여기서는 예기치 않은 종료만 되돌린다.
        // 예: closedby 미지원 브라우저에서 Esc를 연달아 누르면 preventDefault가 무시되어 dialog가 닫힐 수 있다.
        // 부모가 모달을 닫았거나 Activity로 숨겨져 Effect가 정리된 경우는 openRef가 false라 다시 열지 않는다.
        const dialog = event.currentTarget;
        if (openRef.current && dialog.isConnected && !dialog.open) dialog.showModal();
      }}
      onCancel={(event) => { event.preventDefault(); handleCancel(); }}
      className={styles.dialog}
    >
      {icon && <div className={`${styles.icon} ${styles[`${variant}Icon`]}`}>{icon}</div>}
      <h2 id={titleId} className={styles.title}>{title}</h2>
      {description && <div id={descriptionId} className={styles.description}>{description}</div>}
      {/* 알림 영역은 항상 두고 내용만 바꿔야 스크린리더가 오류를 놓치지 않는다. 포커스는 확인 버튼에 그대로 둬서 바로 재시도할 수 있다. */}
      <div role="alert" aria-atomic="true">
        {shownError && (
          <p className={styles.error}>
            <LuCircleAlert size={16} aria-hidden="true" className={styles.errorIcon} />
            <span>{shownError}</span>
          </p>
        )}
      </div>
      <div className={styles.buttons}>
        <button ref={cancelRef} type="button" aria-disabled={busy} onClick={handleCancel} className={styles.cancelButton}>
          {cancelText}
        </button>
        <button type="button" aria-disabled={busy} onClick={handleConfirm} className={`${styles.confirmButton} ${styles[variant]}`}>
          {busy ? busyText : confirmText}
        </button>
      </div>
    </dialog>
  );
}

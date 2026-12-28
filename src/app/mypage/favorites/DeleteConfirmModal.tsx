"use client";

import { useEffect, useRef } from "react";
import { LuTrash2 } from "react-icons/lu";

type Props = { productName: string; busy: boolean; onCancel: () => void; onConfirm: () => void };

export default function DeleteConfirmModal({ productName, busy, onCancel, onConfirm }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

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
    dialog.showModal();
    // 실수로 삭제하지 않도록 처음 포커스는 취소 버튼에 둔다. 닫힐 때는 모달을 연 버튼으로 돌려준다.
    cancelRef.current?.focus();
    return () => {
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

  function handleConfirm() {
    if (!busy) onConfirm();
  }

  return (
    <dialog ref={dialogRef} closedby={busy ? "none" : "closerequest"} aria-labelledby="delete-confirm-title" aria-describedby="delete-confirm-description"
      onClose={(event) => { if (!event.currentTarget.open) onCancel(); }}
      onCancel={(event) => { event.preventDefault(); if (!busy) onCancel(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg border border-chartreuse-green-86 bg-white p-6 text-grey-17 shadow-xl backdrop:bg-black/50">
      <LuTrash2 size={24} aria-hidden="true" className="text-red-51" />
      <h2 id="delete-confirm-title" className="mt-4 text-xl font-bold">관심 제품을 삭제할까요?</h2>
      <p id="delete-confirm-description" className="mt-3 break-keep [overflow-wrap:anywhere] text-sm text-grey-39">
        <strong className="text-grey-17">{productName}</strong>을(를) 관심 제품에서 삭제해요.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2">
        <button ref={cancelRef} type="button" aria-disabled={busy} onClick={handleCancel} className="min-h-11 rounded border border-chartreuse-green-37 px-3 font-semibold text-chartreuse-green-37 aria-[disabled=false]:hover:bg-grey-94-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37 aria-disabled:opacity-50">취소</button>
        <button type="button" aria-disabled={busy} onClick={handleConfirm} className="min-h-11 rounded bg-red-51 px-3 font-semibold text-white aria-[disabled=false]:hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-51 aria-disabled:opacity-50">{busy ? "삭제 중..." : "삭제"}</button>
      </div>
    </dialog>
  );
}

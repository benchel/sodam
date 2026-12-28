"use client";

import { useEffect } from "react";
import { LuCircleCheck } from "react-icons/lu";
import styles from "./DeleteToast.module.css";

type DeleteToastProps = {
  message: string | null;
  onClose: () => void;
};

export default function DeleteToast({
  message,
  onClose,
}: DeleteToastProps) {
  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(onClose, 3000);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${styles.toast} fixed bottom-6 inset-x-4 mx-auto z-50 flex w-auto max-w-sm items-center gap-3 rounded-lg bg-chartreuse-green-37 px-4 py-3 text-sm font-medium text-white shadow-lg`}
    >
      <LuCircleCheck size={20} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

'use client'

import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useState } from "react";
import { LuArrowLeft, LuCircleAlert, LuLoaderCircle, LuMail } from "react-icons/lu";
import styles from "../page.module.css";

function ForgotPasswordForm() {
  const router = useRouter();

  const userId = useId();
  const errorId = useId();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // cacheComponents 환경에서는 페이지를 떠나도 상태가 유지되므로
  // 화면이 숨겨질 때(cleanup) 입력값을 비워 둡니다.
  useLayoutEffect(() => {
    return () => {
      setEmail("");
      setError(null);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) =>{
    e.preventDefault();
    setError(null)

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("이메일을 입력해 주세요.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("올바른 이메일 형식을 입력해 주세요.");
      return;
    }

    setIsLoading(true)

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        { redirectTo: `${window.location.origin}/reset-password`}
      );

      if (error) {
        setError("이메일 발송에 실패했습니다. 다시 시도해 주세요.");
        return;
      }

      router.replace("/forgot-password/check-email");

    } catch (error) {
      if(error){
        setError("이메일 발송 중 문제가 발생했습니다. 다시 시도해 주세요.");
        return;
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}  noValidate>

      <div className={styles.field}>
        <label
          htmlFor={userId}
          className={styles.label}
        >
          이메일 <span className={styles.required}>*</span>
        </label>

        <div className={`${styles.inputBox} ${error ? styles.inputBoxError : ""}`}>
          <LuMail
            size={20}
            className={styles.inputIcon}
            aria-hidden="true"
          />

          <input
            id={userId}
            name="email"
            type="email"
            placeholder="이메일을 입력해 주세요."
            autoComplete="off"
            required
            className={styles.input}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            value={email}
            onChange={(e)=>{
              setEmail(e.target.value)
            }}
          />
        </div>
      </div>
      {error && (
        <p id={errorId} role="alert" className={styles.errorMessage}>
          <LuCircleAlert size={16} className={styles.errorIcon} aria-hidden="true" />
          {error}
        </p>
      )}
      
      <button
        type="submit"
        className={styles.submitButton}
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <LuLoaderCircle
              size={20}
              className={styles.spinner}
              aria-hidden="true"
            />
            이메일 발송 중...
          </>
        ) : (
          "재설정 링크 보내기"
        )}
      </button>

      <Link
        href="/sign-in"
        className={styles.backLink}
      >
        <LuArrowLeft size={16} aria-hidden="true" />
        로그인으로 돌아가기
      </Link>
    </form>
  );
}

export default ForgotPasswordForm;
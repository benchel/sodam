
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiLock, FiEye, FiEyeOff, FiCheck } from "react-icons/fi";
import { createClient } from "@/utils/supabase/client";
import styles from "./page.module.css";



const supabase = createClient();

type VerifyResult = "ok" | "wrong" | "notLoggedIn" | "error";

async function verifyPassword(password: string): Promise<VerifyResult> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return "notLoggedIn";

  const { error } = await supabase.auth.signInWithPassword({
    email: user.email,
    password,
  });

  if (!error) return "ok";
  if (error.code === "invalid_credentials") return "wrong";

  console.error(error);
  return "error";
}

export default function VerifyPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState<string>("");
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!password) {
      setErrorMessage("비밀번호를 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    let result: VerifyResult;
    try {
      result = await verifyPassword(password);
    } catch (error) {
      console.error(error);
      result = "error";
    }
    setIsSubmitting(false);

    if (result === "wrong") {
      setErrorMessage("비밀번호가 일치하지 않습니다.");
      return;
    }
    if (result === "notLoggedIn") {
      setErrorMessage("로그인 정보가 없습니다.");
      return;
    }
    if (result === "error") {
      setErrorMessage("잠시 후 다시 시도해주세요.");
      return;
    }

    setErrorMessage("");
    router.push("/mypage/edit");
  };

  const handleCancel = () => {
    router.push("/mypage");
  };

  const togglePasswordVisible = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <Link href="/mypage" className={styles.backLink}>
          <FiArrowLeft size={14} aria-hidden /> 마이페이지
        </Link>

        <section className={styles.card}>
          <div className={styles.iconCircle}>
            <FiLock size={18} aria-hidden />
          </div>

          <h1 className={styles.title}>비밀번호 확인</h1>
          <p className={styles.desc}>
            회원정보를 안전하게 변경하기 위해
            <br />
            현재 비밀번호를 다시 입력해 주세요.
          </p>

          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <label htmlFor="currentPassword" className={styles.label}>
              현재 비밀번호 <span className={styles.required}>*</span>
            </label>

            <div className={`${styles.inputBox} ${errorMessage ? styles.inputBoxError : ""}`}>
              <FiLock size={14} className={styles.inputIcon} aria-hidden />
              <input
                id="currentPassword"
                type={isPasswordVisible ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="비밀번호 입력"
                autoComplete="current-password"
                autoFocus
                className={styles.input}
                aria-invalid={!!errorMessage}
                aria-describedby={errorMessage ? "passwordError" : undefined}
              />
              <button
                type="button"
                onClick={togglePasswordVisible}
                className={styles.eyeButton}
                aria-label={isPasswordVisible ? "비밀번호 숨기기" : "비밀번호 보기"}
              >
                {isPasswordVisible ? <FiEyeOff size={15} /> : <FiEye size={15} />}
              </button>
            </div>

            {errorMessage && (
              <p id="passwordError" className={styles.errorText} role="alert">
                {errorMessage}
              </p>
            )}

            <div className={styles.buttons}>
              <button type="button" onClick={handleCancel} className={styles.cancelButton}>
                취소
              </button>
              <button type="submit" className={styles.confirmButton} disabled={isSubmitting}>
                <FiCheck size={14} aria-hidden /> {isSubmitting ? "확인 중..." : "확인"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
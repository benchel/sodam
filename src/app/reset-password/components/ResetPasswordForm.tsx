"use client";

import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useId, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { LuArrowLeft, LuCheck, LuCircle, LuCircleAlert, LuCircleCheck, LuLock } from "react-icons/lu";
import styles from "../page.module.css";
import { useRouter } from "next/navigation";

function ResetPasswordForm() {
  
  const router = useRouter();
  
  const pwId = useId();
  const pwConfirmId = useId();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordMatch = password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!password) {
      setError("새 비밀번호를 입력해 주세요.");
      return;
    }

    if (!isMinLength || !hasLetter || !hasNumber) {
      setError("영문과 숫자를 포함하여 8자 이상 입력해 주세요.");
      return;
    }

    if (!confirmPassword) {
      setError("비밀번호를 한 번 더 입력해 주세요.");
      return;
    }

    if (!isPasswordMatch) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }


    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      password
    })

    if (error) {
      console.log(error.message);
      setError("비밀번호 변경에 실패했습니다. 다시 시도해 주세요.");
      return;
    }

    alert("비밀번호 변경 성공! \n 로그인 페이지로 이동합니다.");

    await supabase.auth.signOut();
    router.replace('/sign-in');

  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={pwId} className={styles.label}>
          새 비밀번호 <span className={styles.required}>*</span>
        </label>

        <div className={styles.inputBox}>
          <LuLock size={20} className={styles.inputIcon} aria-hidden="true" />

          <input
            id={pwId}
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="영문·숫자 포함 8자 이상"
            autoComplete="new-password"
            required
            aria-describedby="password-rules"
            className={styles.input}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
          />

          <button
            onClick={() => setShowPassword(!showPassword)}
            type="button"
            className={styles.toggleButton}
            aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
          >
            {showPassword ? (
              <IoEyeOutline size={20} aria-hidden="true" />
            ) : (
              <IoEyeOffOutline size={20} aria-hidden="true" />
            )}
          </button>
        </div>

        <ul
          id="password-rules"
          className={styles.ruleList}
          aria-label="비밀번호 조건"
        >
          <li
            className={`${styles.ruleItem} ${isMinLength ? styles.ruleItemDone : ""}`}
          >
            {isMinLength ? (
              <LuCheck size={20} aria-hidden="true" />
            ) : (
              <LuCircle size={20} aria-hidden="true" />
            )}
            8자 이상
          </li>
          <li
            className={`${styles.ruleItem} ${hasLetter ? styles.ruleItemDone : ""}`}
          >
            {hasLetter ? (
              <LuCheck size={20} aria-hidden="true" />
            ) : (
              <LuCircle size={20} aria-hidden="true" />
            )}
            영문 포함
          </li>
          <li
            className={`${styles.ruleItem} ${hasNumber ? styles.ruleItemDone : ""}`}
          >
            {hasNumber ? (
              <LuCheck size={20} aria-hidden="true" />
            ) : (
              <LuCircle size={20} aria-hidden="true" />
            )}
            숫자 포함
          </li>
        </ul>
      </div>

      <div className={styles.field}>
        <label htmlFor={pwConfirmId} className={styles.label}>
          새 비밀번호 확인 <span className={styles.required}>*</span>
        </label>

        <div
          className={`${styles.inputBox} ${confirmPassword && !isPasswordMatch ? styles.inputBoxError : ""}`}
        >
          <LuLock size={20} className={styles.inputIcon} aria-hidden="true" />

          <input
            id={pwConfirmId}
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="비밀번호 확인."
            autoComplete="new-password"
            required
            className={styles.input}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
            }}
          />

          <button
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            type="button"
            className={styles.toggleButton}
            aria-label={
              showConfirmPassword
                ? "비밀번호 확인 숨기기"
                : "비밀번호 확인 보기"
            }
          >
            {showConfirmPassword ? (
              <IoEyeOutline size={20} aria-hidden="true" />
            ) : (
              <IoEyeOffOutline size={20} aria-hidden="true" />
            )}
          </button>
        </div>

        {confirmPassword && (
          <p
            aria-live="polite"
            className={`${styles.matchMessage} ${isPasswordMatch ? styles.matchSuccess : styles.matchError}`}
          >
            {isPasswordMatch ? (
              <LuCircleCheck size={14} aria-hidden="true" />
            ) : (
              <LuCircleAlert size={14} aria-hidden="true" />
            )}
            {isPasswordMatch ? "비밀번호가 일치합니다." : "비밀번호가 일치하지 않습니다."}
          </p>
        )}
      </div>

      <button type="submit" className={styles.submitButton}>
        비밀번호 변경하기
      </button>

      <Link href="/sign-in" className={styles.backLink}>
        <LuArrowLeft size={16} aria-hidden="true" />
        로그인으로 돌아가기
      </Link>
    </form>
  );
}

export default ResetPasswordForm;

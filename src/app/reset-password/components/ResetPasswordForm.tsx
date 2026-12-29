"use client";

import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useId, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { LuArrowLeft, LuCheck, LuCircle, LuCircleAlert, LuCircleCheck, LuLoaderCircle, LuLock } from "react-icons/lu";
import styles from "../page.module.css";
import { useRouter } from "next/navigation";
import { clearLocalUserData } from "@/utils/auth/clear";
import { useToast } from "@/app/components/ToastProvider";

// 오류가 발생한 입력창 (어느 칸에도 해당하지 않으면 null)
type ErrorField = "password" | "confirmPassword" | null;

function ResetPasswordForm() {
  const router = useRouter();
  const toast = useToast();

  const pwId = useId();
  const pwConfirmId = useId();
  const rulesId = useId();
  const matchId = useId();
  const errorId = useId();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<ErrorField>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const isMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const isPasswordMatch = password === confirmPassword;

  // 입력창별 오류 상태
  const isPasswordInvalid = errorField === "password";
  const isConfirmMismatch = !!confirmPassword && !isPasswordMatch;
  const isConfirmInvalid = errorField === "confirmPassword" || isConfirmMismatch;

  // 입력창과 안내/오류 메시지 연결
  const passwordDescribedBy = isPasswordInvalid ? `${rulesId} ${errorId}` : rulesId;
  const confirmDescribedBy =
    [
      confirmPassword ? matchId : null,
      errorField === "confirmPassword" ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading) return;

    setError(null);
    setErrorField(null);

    if (!password) {
      setError("새 비밀번호를 입력해 주세요.");
      setErrorField("password");
      return;
    }

    if (!isMinLength || !hasLetter || !hasNumber) {
      setError("영문과 숫자를 포함하여 8자 이상 입력해 주세요.");
      setErrorField("password");
      return;
    }

    if (!confirmPassword) {
      setError("비밀번호를 한 번 더 입력해 주세요.");
      setErrorField("confirmPassword");
      return;
    }

    if (!isPasswordMatch) {
      setError("비밀번호가 일치하지 않습니다.");
      setErrorField("confirmPassword");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        console.error(error.message);

        if (error.code === "same_password") {
          setError("기존 비밀번호와 다른 비밀번호를 입력해 주세요.");
          setErrorField("password");
          return;
        }

        setError("비밀번호 변경에 실패했습니다. 다시 시도해 주세요.");
        return;
      }

      // 비밀번호 변경 완료 시에는 기본값(global)으로 로그아웃합니다.
      // 비밀번호를 재설정했다는 건 계정 도용 가능성도 있으므로
      // 다른 기기에 남아 있는 세션까지 모두 끊는 것이 안전합니다.
      const { error: signOutError } = await supabase.auth.signOut();

      if (signOutError) {
        setError("비밀번호는 변경되었지만 로그아웃에 실패했습니다.");
        return;
      }
      clearLocalUserData();
      toast.success("비밀번호가 변경되었어요. 다시 로그인해 주세요.");
      router.replace("/sign-in");
      // 서버에서 그리는 헤더도 로그아웃 상태로 다시 불러오기
      router.refresh();

    } catch (error) {
      setError("처리 중 문제가 발생했습니다. 다시 시도해 주세요.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = async (e:React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (isLoading) return;

    setError(null);
    setErrorField(null);
    setIsLoading(true);
    // 취소 중임을 표시 (버튼 문구 구분용)
    setIsCancelling(true);

    try {
      const supabase = createClient();
      // [수정] signOut() → signOut({ scope: "local" })
      // 재설정 취소는 "지금 이 브라우저의 복구 세션"만 끝내면 됩니다.
      // 기본값(global)은 다른 기기의 정상 로그인까지 모두 로그아웃시킵니다.
      const { error } = await supabase.auth.signOut({ scope: "local" });

      if (error) {
        setError("로그아웃에 실패했습니다. 다시 시도해 주세요.");
        return;
      }

      clearLocalUserData();
      router.replace("/sign-in");
      router.refresh();

    } catch {
      setError("로그아웃 중 문제가 발생했습니다.");

    } finally {
      setIsLoading(false);
      setIsCancelling(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={pwId} className={styles.label}>
          새 비밀번호 <span className={styles.required}>*</span>
        </label>

        <div
          className={`${styles.inputBox} ${isPasswordInvalid ? styles.inputBoxError : ""}`}
        >
          <LuLock size={20} className={styles.inputIcon} aria-hidden="true" />

          <input
            id={pwId}
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="영문·숫자 포함 8자 이상"
            autoComplete="new-password"
            required
            aria-invalid={isPasswordInvalid}
            aria-describedby={passwordDescribedBy}
            className={styles.input}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
              setErrorField(null);
            }}
          />

          <button
            onClick={() => setShowPassword((prev) => !prev)}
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
          id={rulesId}
          className={styles.ruleList}
          aria-label="비밀번호 조건"
        >
          <li
            className={`${styles.ruleItem} ${isMinLength ? styles.ruleItemDone : ""}`}
          >
            {isMinLength ? (
              <LuCheck size={14} aria-hidden="true" />
            ) : (
              <LuCircle size={14} aria-hidden="true" />
            )}
            8자 이상
          </li>
          <li
            className={`${styles.ruleItem} ${hasLetter ? styles.ruleItemDone : ""}`}
          >
            {hasLetter ? (
              <LuCheck size={14} aria-hidden="true" />
            ) : (
              <LuCircle size={14} aria-hidden="true" />
            )}
            영문 포함
          </li>
          <li
            className={`${styles.ruleItem} ${hasNumber ? styles.ruleItemDone : ""}`}
          >
            {hasNumber ? (
              <LuCheck size={14} aria-hidden="true" />
            ) : (
              <LuCircle size={14} aria-hidden="true" />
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
          className={`${styles.inputBox} ${isConfirmInvalid ? styles.inputBoxError : ""}`}
        >
          <LuLock size={20} className={styles.inputIcon} aria-hidden="true" />

          <input
            id={pwConfirmId}
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="비밀번호 확인"
            autoComplete="new-password"
            required
            aria-invalid={isConfirmInvalid}
            aria-describedby={confirmDescribedBy}
            className={styles.input}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError(null);
              setErrorField(null);
            }}
          />

          <button
            onClick={() => setShowConfirmPassword((prev) => !prev)}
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
            id={matchId}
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

      {error && (
        <p id={errorId} role="alert" className={styles.errorMessage}>
          <LuCircleAlert size={16} className={styles.errorIcon} aria-hidden="true" />
          {error}
        </p>
      )}

      <button disabled={isLoading} aria-busy={isLoading} type="submit" className={styles.submitButton}>
        {isLoading ? (
          <>
            <LuLoaderCircle
              size={20}
              className={styles.spinner}
              aria-hidden="true"
            />
            {isCancelling ? "재설정 취소 중..." : "비밀번호 변경 중..."}
          </>
        ) : (
          "비밀번호 변경하기"
        )}
      </button>

      <Link href="/sign-in" className={styles.backLink} onClick={handleBackToLogin}>
        <LuArrowLeft size={16} aria-hidden="true" />
        로그인으로 돌아가기
      </Link>
    </form>
  );
}

export default ResetPasswordForm;

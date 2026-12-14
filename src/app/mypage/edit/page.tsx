
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiCheck, FiUser, FiMail, FiLock } from "react-icons/fi";
import styles from "./page.module.css";

/* 임시 데이터 */
const MOCK_USER = {
  nickname: "소담이",
  email: "sodam@example.com",
};

function checkNickname(nickname: string): string {
  const trimmed = nickname.trim();
  if (!trimmed) return "닉네임을 입력해 주세요.";
  if (trimmed.length < 2 || trimmed.length > 10) return "닉네임은 2~10자로 입력해 주세요.";
  return "";
}

function checkEmail(email: string): string {
  const trimmed = email.trim();
  if (!trimmed) return "이메일을 입력해 주세요.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "이메일 형식이 올바르지 않아요.";
  return "";
}

function checkNewPassword(password: string): string {
  if (!password) return ""; // 비워 두면 비밀번호는 안 바꿈
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "영문과 숫자를 포함해 8자 이상 입력해 주세요.";
  }
  return "";
}

function checkPasswordConfirm(password: string, passwordConfirm: string): string {
  if (!password && !passwordConfirm) return "";
  if (password !== passwordConfirm) return "비밀번호가 일치하지 않아요.";
  return "";
}

export default function EditProfilePage() {
  const router = useRouter();

  const [nickname, setNickname] = useState<string>(MOCK_USER.nickname);
  const [email, setEmail] = useState<string>(MOCK_USER.email);
  const [newPassword, setNewPassword] = useState<string>("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState<string>("");

  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  const nicknameError = checkNickname(nickname);
  const emailError = checkEmail(email);
  const newPasswordError = checkNewPassword(newPassword);
  const passwordConfirmError = checkPasswordConfirm(newPassword, newPasswordConfirm);

  const showNicknameError = isSubmitted || nickname !== MOCK_USER.nickname ? nicknameError : "";
  const showEmailError = isSubmitted || email !== MOCK_USER.email ? emailError : "";
  const showNewPasswordError = newPasswordError;
  const showPasswordConfirmError = isSubmitted || newPasswordConfirm ? passwordConfirmError : "";

  const isChanged =
    nickname.trim() !== MOCK_USER.nickname ||
    email.trim() !== MOCK_USER.email ||
    newPassword !== "" ||
    newPasswordConfirm !== "";

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true);

    const hasError = nicknameError || emailError || newPasswordError || passwordConfirmError;
    if (hasError) return;

    alert("회원정보가 변경되었어요.");
    router.push("/mypage");
  };

  const handleCancel = () => {
    router.push("/mypage");
  };

  const handleWithdraw = () => {
    const isConfirmed = confirm(
      "정말 탈퇴하시겠어요?\n관심 제품과 성분 메모가 모두 삭제되고 되돌릴 수 없어요."
    );
    if (!isConfirmed) return;

    alert("탈퇴가 완료되었어요.");
    router.push("/");
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <Link href="/mypage" className={styles.backLink}>
          <FiArrowLeft size={14} aria-hidden /> 마이페이지
        </Link>

        <h1 className={styles.pageTitle}>회원정보 변경</h1>

        <section className={styles.card}>
          <p className={styles.notice}>
            <FiCheck size={14} aria-hidden /> 비밀번호가 확인되었어요. 회원정보를 수정할 수 있어요.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="nickname" className={styles.label}>
                닉네임 <span className={styles.required}>*</span>
              </label>
              <div className={`${styles.inputBox} ${showNicknameError ? styles.inputBoxError : ""}`}>
                <FiUser size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="nickname"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="닉네임 입력"
                  maxLength={10}
                  className={styles.input}
                  aria-invalid={!!showNicknameError}
                />
              </div>
              {showNicknameError ? (
                <p className={styles.errorText} role="alert">{showNicknameError}</p>
              ) : (
                <p className={styles.helpText}>2~10자로 입력해 주세요.</p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>
                이메일 <span className={styles.required}>*</span>
              </label>
              <div className={`${styles.inputBox} ${showEmailError ? styles.inputBoxError : ""}`}>
                <FiMail size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="이메일 입력"
                  autoComplete="email"
                  className={styles.input}
                  aria-invalid={!!showEmailError}
                />
              </div>
              {showEmailError && (
                <p className={styles.errorText} role="alert">{showEmailError}</p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="newPassword" className={styles.label}>
                새 비밀번호 <span className={styles.labelSub}>(변경할 때만)</span>
              </label>
              <div className={`${styles.inputBox} ${showNewPasswordError ? styles.inputBoxError : ""}`}>
                <FiLock size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="영문·숫자 포함 8자 이상"
                  autoComplete="new-password"
                  className={styles.input}
                  aria-invalid={!!showNewPasswordError}
                />
              </div>
              {showNewPasswordError && (
                <p className={styles.errorText} role="alert">{showNewPasswordError}</p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="newPasswordConfirm" className={styles.label}>
                새 비밀번호 확인
              </label>
              <div className={`${styles.inputBox} ${showPasswordConfirmError ? styles.inputBoxError : ""}`}>
                <FiLock size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="newPasswordConfirm"
                  type="password"
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  placeholder="새 비밀번호 다시 입력"
                  autoComplete="new-password"
                  className={styles.input}
                  aria-invalid={!!showPasswordConfirmError}
                />
              </div>
              {showPasswordConfirmError && (
                <p className={styles.errorText} role="alert">{showPasswordConfirmError}</p>
              )}
            </div>

            <div className={styles.buttons}>
              <button type="submit" className={styles.saveButton} disabled={!isChanged}>
                변경사항 저장
              </button>
              <button type="button" onClick={handleCancel} className={styles.cancelButton}>
                취소
              </button>
            </div>
          </form>
        </section>

        <section className={`${styles.card} ${styles.withdrawCard}`}>
          <div>
            <h2 className={styles.withdrawTitle}>회원 탈퇴</h2>
            <p className={styles.withdrawDesc}>
              탈퇴하면 관심 제품과 성분 메모가 모두 삭제되고 되돌릴 수 없어요.
            </p>
          </div>
          <button type="button" onClick={handleWithdraw} className={styles.withdrawButton}>
            회원 탈퇴
          </button>
        </section>
      </div>
    </main>
  );
}
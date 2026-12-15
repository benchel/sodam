
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiCheck, FiUser, FiMail, FiLock } from "react-icons/fi";
import { createClient } from "@/utils/supabase/client";
import styles from "./page.module.css";

const supabase = createClient(); // 팀 공용 Supabase 연결 (src/utils/supabase/client.ts)

// 지금 저장되어 있는 회원정보 (비교용)
type UserInfo = {
  nickname: string;
  email: string;
};

/* ------------------------------------------------------------------
 * 입력값 검사 함수들
 * - 문제가 있으면 오류 문구를, 괜찮으면 빈 문자열("")을 돌려줌
 * ------------------------------------------------------------------ */
function checkNickname(nickname: string): string {
  const trimmed = nickname.trim();
  if (!trimmed) return "닉네임을 입력해 주세요.";
  if (trimmed.length < 2 || trimmed.length > 12) return "닉네임은 2~12자로 입력해 주세요."; // 회원가입 규칙과 같게
  return "";
}

function checkEmail(email: string): string {
  const trimmed = email.trim();
  if (!trimmed) return "이메일을 입력해 주세요.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "이메일 형식이 올바르지 않아요.";
  return "";
}

function checkNewPassword(password: string): string {
  if (!password) return "새 비밀번호를 입력해 주세요.";
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "영문과 숫자를 포함해 8자 이상 입력해 주세요.";
  }
  return "";
}

function checkPasswordConfirm(password: string, passwordConfirm: string): string {
  if (!passwordConfirm) return "새 비밀번호를 한 번 더 입력해 주세요.";
  if (password !== passwordConfirm) return "비밀번호가 일치하지 않아요.";
  return "";
}

/** Supabase 오류 코드를 안내 문구로 바꾸기 */
function getUpdateErrorMessage(code: string | undefined): string {
  if (code === "same_password") return "지금 쓰는 비밀번호와 다른 비밀번호를 입력해 주세요.";
  if (code === "weak_password") return "비밀번호가 너무 약해요. 다른 비밀번호를 입력해 주세요.";
  if (code === "email_exists") return "이미 사용 중인 이메일이에요.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.";
  }
  return "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

export default function EditProfilePage() {
  const router = useRouter();

  // Supabase에서 불러온 원래 회원정보 (불러오기 전에는 빈 값)
  const [savedUser, setSavedUser] = useState<UserInfo>({ nickname: "", email: "" });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false); // 저장 중인지

  // 입력값
  const [nickname, setNickname] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState<string>("");

  // "저장" 버튼을 한 번이라도 눌렀는지 (누르기 전에는 빈칸 오류를 안 보여 줌)
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // 페이지에 들어오면 로그인한 사람의 닉네임·이메일 불러오기
  useEffect(() => {
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const info: UserInfo = {
          nickname: user.user_metadata?.nickname ?? "", // 회원가입 때 저장한 닉네임
          email: user.email ?? "",
        };
        setSavedUser(info);
        setNickname(info.nickname);
        setEmail(info.email);
      }
      setIsLoading(false);
    }

    loadUser();
  }, []);

  // 어떤 칸을 바꿨는지 (바꾼 칸만 검사하고, 바꾼 것만 저장)
  const isNicknameChanged = nickname.trim() !== savedUser.nickname;
  const isEmailChanged = email.trim() !== savedUser.email;
  const isPasswordChanged = newPassword !== "" || newPasswordConfirm !== "";

  // 바뀐 내용이 하나라도 있어야 "변경사항 저장" 버튼이 켜짐
  const isChanged = isNicknameChanged || isEmailChanged || isPasswordChanged;

  // 오류 문구 계산 (안 바꾼 칸은 검사하지 않음 → 빈 문자열)
  const nicknameError = isNicknameChanged ? checkNickname(nickname) : "";
  const emailError = isEmailChanged ? checkEmail(email) : "";
  const newPasswordError = isPasswordChanged ? checkNewPassword(newPassword) : "";
  const passwordConfirmError = isPasswordChanged
    ? checkPasswordConfirm(newPassword, newPasswordConfirm)
    : "";

  // 비밀번호 확인 칸은 입력을 시작했거나 저장을 눌렀을 때만 오류 표시
  const showPasswordConfirmError = isSubmitted || newPasswordConfirm ? passwordConfirmError : "";

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true);

    const hasError = nicknameError || emailError || newPasswordError || passwordConfirmError;
    if (hasError) return;

    // 바꾼 것만 골라서 담기
    const changes: { data?: { nickname: string }; email?: string; password?: string } = {};
    if (isNicknameChanged) changes.data = { nickname: nickname.trim() }; // user_metadata.nickname
    if (isEmailChanged) changes.email = email.trim();
    if (isPasswordChanged) changes.password = newPassword;

    setIsSaving(true);
    const { error } = await supabase.auth.updateUser(changes);
    setIsSaving(false);

    if (error) {
      console.error(error);
      alert(getUpdateErrorMessage(error.code));
      return;
    }

    if (isEmailChanged) {
      // 이메일은 바로 바뀌지 않고, 인증 메일의 링크를 눌러야 바뀜
      alert(
        "변경사항을 저장했어요.\n이메일은 새 주소로 보낸 인증 메일의 링크를 눌러야 바뀌어요."
      );
    } else {
      alert("회원정보가 변경되었어요.");
    }

    router.push("/mypage");
    router.refresh(); // 헤더 등 서버에서 그린 부분도 새 정보로 다시 그리기
  };

  const handleCancel = () => {
    router.push("/mypage");
  };

  const handleWithdraw = () => {
    const isConfirmed = confirm(
      "정말 탈퇴하시겠어요?\n관심 제품과 성분 메모가 모두 삭제되고 되돌릴 수 없어요."
    );
    if (!isConfirmed) return;

    // TODO: Supabase 연동 (회원 탈퇴)
    alert("탈퇴가 완료되었어요.");
    router.push("/");
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        {/* 뒤로가기 */}
        <Link href="/mypage" className={styles.backLink}>
          <FiArrowLeft size={14} aria-hidden /> 마이페이지
        </Link>

        <h1 className={styles.pageTitle}>회원정보 변경</h1>

        {/* ===== 회원정보 수정 카드 ===== */}
        <section className={styles.card}>
          <p className={styles.notice}>
            <FiCheck size={14} aria-hidden /> 비밀번호가 확인되었어요. 회원정보를 수정할 수 있어요.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            {/* 닉네임 */}
            <div className={styles.field}>
              <label htmlFor="nickname" className={styles.label}>
                닉네임 <span className={styles.required}>*</span>
              </label>
              <div className={`${styles.inputBox} ${nicknameError ? styles.inputBoxError : ""}`}>
                <FiUser size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="nickname"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={isLoading ? "불러오는 중..." : "닉네임 입력"}
                  maxLength={12}
                  className={styles.input}
                  aria-invalid={!!nicknameError}
                />
              </div>
              {nicknameError ? (
                <p className={styles.errorText} role="alert">{nicknameError}</p>
              ) : (
                <p className={styles.helpText}>2~12자로 입력해 주세요.</p>
              )}
            </div>

            {/* 이메일 */}
            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>
                이메일 <span className={styles.required}>*</span>
              </label>
              <div className={`${styles.inputBox} ${emailError ? styles.inputBoxError : ""}`}>
                <FiMail size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isLoading ? "불러오는 중..." : "이메일 입력"}
                  autoComplete="email"
                  className={styles.input}
                  aria-invalid={!!emailError}
                />
              </div>
              {emailError && (
                <p className={styles.errorText} role="alert">{emailError}</p>
              )}
            </div>

            {/* 새 비밀번호 */}
            <div className={styles.field}>
              <label htmlFor="newPassword" className={styles.label}>
                새 비밀번호 <span className={styles.labelSub}>(변경할 때만)</span>
              </label>
              <div className={`${styles.inputBox} ${newPasswordError ? styles.inputBoxError : ""}`}>
                <FiLock size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="영문·숫자 포함 8자 이상"
                  autoComplete="new-password"
                  className={styles.input}
                  aria-invalid={!!newPasswordError}
                />
              </div>
              {newPasswordError && (
                <p className={styles.errorText} role="alert">{newPasswordError}</p>
              )}
            </div>

            {/* 새 비밀번호 확인 */}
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

            {/* 버튼 */}
            <div className={styles.buttons}>
              <button
                type="submit"
                className={styles.saveButton}
                disabled={isLoading || isSaving || !isChanged}
              >
                {isSaving ? "저장 중..." : "변경사항 저장"}
              </button>
              <button type="button" onClick={handleCancel} className={styles.cancelButton}>
                취소
              </button>
            </div>
          </form>
        </section>

        {/* ===== 회원 탈퇴 카드 ===== */}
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


"use client";

import { useLayoutEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiCheck, FiUser, FiMail, FiLock } from "react-icons/fi";
import { createClient } from "@/utils/supabase/client";
import { clearLocalUserData } from "@/utils/auth/clear";
import { removeOldProfileImages } from "../profileImage";
import { isPasswordVerified } from "../verify/actions";
import styles from "./page.module.css";



const supabase = createClient();

// page.tsx에서 받아오는 유저 정보
type EditProfileFormProps = {
  userId: string;
  initialNickname: string;
  initialEmail: string;
};

/* 입력값 검사 함수: 문제 발생 시 오류 문구, 괜찮으면 빈 문자열 반환. */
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

// 사용자가 입력값을 수정하면 되는, 예상된 오류(안내 문구만 보여 주고 콘솔에는 안 남김)
const EXPECTED_UPDATE_ERRORS = [
  "same_password",
  "weak_password",
  "email_exists",
  "over_email_send_rate_limit",
  "over_request_rate_limit",
];

function getUpdateErrorMessage(code: string | undefined): string {
  if (code === "same_password") return "지금 쓰는 비밀번호와 다른 비밀번호를 입력해 주세요.";
  if (code === "weak_password") return "비밀번호가 너무 약해요. 다른 비밀번호를 입력해 주세요.";
  if (code === "email_exists") return "이미 사용 중인 이메일이에요.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.";
  }
  return "저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
}

export default function EditProfileForm({ userId, initialNickname, initialEmail }: EditProfileFormProps) {
  const router = useRouter();

  // 기존 유저정보
  const savedUser = { nickname: initialNickname, email: initialEmail };
  const [isSaving, setIsSaving] = useState<boolean>(false);             // 저장 중인지
  const [isWithdrawing, setIsWithdrawing] = useState<boolean>(false);   // 탈퇴 처리 중인지

  // 입력값
  const [nickname, setNickname] = useState<string>(initialNickname);
  const [email, setEmail] = useState<string>(initialEmail);
  const [newPassword, setNewPassword] = useState<string>("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState<string>("");

  // 저장을 한 번이라도 눌렀는지
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // 비밀번호 칸 비우기
  const clearPasswordFields = () => {
    setNewPassword("");
    setNewPasswordConfirm("");
    setIsSubmitted(false);
  };

  // 화면이 숨겨질 때 비밀번호 칸을 비움.
  // -> 다시 들어왔을 때 남아 있지 않도록.
  useLayoutEffect(() => {
    return () => {
      setNewPassword("");
      setNewPasswordConfirm("");
      setIsSubmitted(false);
    };
  }, []);

  // 바꾼 칸만 검사 및 저장.
  const isNicknameChanged = nickname.trim() !== savedUser.nickname;
  const isEmailChanged = email.trim() !== savedUser.email;
  const isPasswordChanged = newPassword !== "" || newPasswordConfirm !== "";

  // 바뀐 내용이 있으면 버튼 활성화.
  const isChanged = isNicknameChanged || isEmailChanged || isPasswordChanged;

  // 변화가 없는 칸은 검사하지 않음.
  const nicknameError = isNicknameChanged ? checkNickname(nickname) : "";
  const emailError = isEmailChanged ? checkEmail(email) : "";
  const newPasswordError = isPasswordChanged ? checkNewPassword(newPassword) : "";
  const passwordConfirmError = isPasswordChanged
    ? checkPasswordConfirm(newPassword, newPasswordConfirm)
    : "";

  // 비밀번호 확인 칸은 입력할 때 or 저장을 눌렀을 때만 오류 표시
  const showPasswordConfirmError = isSubmitted || newPasswordConfirm ? passwordConfirmError : "";

  /*
  저장·탈퇴 직전에 비밀번호 확인 후 5분이 안 지났는지 서버에 다시 물어보기.
  5분이 지났으면 안내 후 비밀번호 확인 페이지로 보내고 false 반환.
  */

  const checkStillVerified = async (): Promise<boolean> => {
    if (await isPasswordVerified()) return true;

    alert("비밀번호를 확인한 지 5분이 지났어요.\n안전을 위해 비밀번호를 다시 확인해 주세요.");
    clearPasswordFields(); // 입력한 새 비밀번호는 남기지 않음
    router.replace("/mypage/verify"); // 뒤로가기로 이 화면에 돌아오지 않게 함
    return false;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitted(true);

    const hasError = nicknameError || emailError || newPasswordError || passwordConfirmError;
    if (hasError) return;

    // 바꾼 것만 골라담기
    const changes: { data?: { nickname: string }; email?: string; password?: string } = {};
    if (isNicknameChanged) changes.data = { nickname: nickname.trim() }; // user_metadata.nickname
    if (isEmailChanged) changes.email = email.trim();
    if (isPasswordChanged) changes.password = newPassword;

    setIsSaving(true);

    // 비밀번호 확인 5분이 지났으면 저장하지 않음
    if (!(await checkStillVerified())) {
      setIsSaving(false);
      return;
    }

    const { error } = await supabase.auth.updateUser(changes);
    setIsSaving(false);

    if (error) {
      // 예상하지 못한 오류만 콘솔에 기록
      if (!EXPECTED_UPDATE_ERRORS.includes(error.code ?? "")) console.error(error);
      alert(getUpdateErrorMessage(error.code));
      return;
    }

    if (isEmailChanged) {
      // 이메일은 바로 바뀌지 않고, 해당 주소로 보낸 메일의 링크를 눌러야 바뀜
      alert(
        "변경사항을 저장했어요.\n이메일은 새 주소로 보낸 인증 메일의 링크를 눌러야 바뀌어요."
      );
    } else {
      alert("회원정보가 변경되었어요.");
    }

    clearPasswordFields(); // 입력한 비밀번호 지우기
    router.push("/mypage");
    router.refresh();
  };

  const handleCancel = () => {
    router.push("/mypage");
  };

  const handleWithdraw = async () => {
    const isConfirmed = confirm(
      "정말 탈퇴하시겠어요?\n관심 제품과 성분 메모가 모두 삭제되고 되돌릴 수 없어요."
    );
    if (!isConfirmed) return;

    setIsWithdrawing(true);

    // 0. 비밀번호 확인 5분이 지났으면 탈퇴하지 않음
    if (!(await checkStillVerified())) {
      setIsWithdrawing(false);
      return;
    }

    // 1. 프로필 사진 지우기("사용자ID/" 폴더 안의 파일 전부)
    //    계정을 지운 뒤에는 내 폴더에 접근할 권한도 사라지므로, 계정보다 먼저 지움
    const isImageRemoved = await removeOldProfileImages(userId);

    // 사진을 못 지웠으면 탈퇴를 멈춤
    if (!isImageRemoved) {
      setIsWithdrawing(false);
      alert("탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
      return;
    }

    // 2. Supabase의 delete_user 함수 실행. 지금 로그인한 계정 삭제
    const { error } = await supabase.rpc("delete_user");

    if (error) {
      console.error(error);
      // 사진은 이미 지웠으니, 계정에 남은 사진 주소도 비워서 깨진 이미지가 안 보이게 함(기본 이미지로)
      await supabase.auth.updateUser({ data: { profile_image: null } });
      setIsWithdrawing(false);
      alert("탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
      return;
    }

    // 3. 브라우저에 남은 로그인 정보 삭제
    await supabase.auth.signOut({ scope: "local" });
    clearLocalUserData();

    alert("탈퇴가 완료되었어요. 그동안 소담을 이용해 주셔서 감사해요.");
    // 메인으로 "새로 불러오기"로 이동
    // router로 이동하면 Next.js가 이 화면을 기억해서, "탈퇴 처리 중..." 상태가 남을 수 있음
    
    // replace: 뒤로가기로 이 페이지에 돌아오지 않게 함
    window.location.replace("/");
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
              <div className={`${styles.inputBox} ${nicknameError ? styles.inputBoxError : ""}`}>
                <FiUser size={14} className={styles.inputIcon} aria-hidden />
                <input
                  id="nickname"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="닉네임 입력"
                  maxLength={12}
                  className={styles.input}
                  aria-invalid={!!nicknameError}
                  aria-describedby={nicknameError ? "nicknameError" : "nicknameHelp"} // 안내 및 오류 문구 같이 읽어 주기
                />
              </div>
              {nicknameError ? (
                <p id="nicknameError" className={styles.errorText} role="alert">{nicknameError}</p>
              ) : (
                <p id="nicknameHelp" className={styles.helpText}>2~12자로 입력해 주세요.</p>
              )}
            </div>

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
                  placeholder="이메일 입력"
                  autoComplete="email"
                  className={styles.input}
                  aria-invalid={!!emailError}
                  aria-describedby={emailError ? "emailError" : undefined}
                />
              </div>
              {emailError && (
                <p id="emailError" className={styles.errorText} role="alert">{emailError}</p>
              )}
            </div>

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
                  aria-describedby={newPasswordError ? "newPasswordError" : undefined}
                />
              </div>
              {newPasswordError && (
                <p id="newPasswordError" className={styles.errorText} role="alert">{newPasswordError}</p>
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
                  aria-describedby={showPasswordConfirmError ? "newPasswordConfirmError" : undefined}
                />
              </div>
              {showPasswordConfirmError && (
                <p id="newPasswordConfirmError" className={styles.errorText} role="alert">{showPasswordConfirmError}</p>
              )}
            </div>

            <div className={styles.buttons}>
              <button
                type="submit"
                className={styles.saveButton}
                disabled={isSaving || !isChanged}
              >
                {isSaving ? "저장 중..." : "변경사항 저장"}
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
          <button
            type="button"
            onClick={handleWithdraw}
            className={styles.withdrawButton}
            disabled={isWithdrawing}
          >
            {isWithdrawing ? "탈퇴 처리 중..." : "회원 탈퇴"}
          </button>
        </section>
      </div>
    </main>
  );
}
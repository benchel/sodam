'use client'

import Link from "next/link";
import { IoEyeOffOutline } from "react-icons/io5";
import { LuArrowLeft, LuCircle, LuLock } from "react-icons/lu";
import styles from "../page.module.css";

function ResetPasswordForm() {
  return (
    <form className={styles.form}>

      <div className={styles.field}>
        <label htmlFor="password" className={styles.label}>
          새 비밀번호 <span className={styles.required}>*</span>
        </label>

        <div className={styles.inputBox}>
          <LuLock size={20} className={styles.inputIcon} aria-hidden="true" />

          <input
            id="password"
            name="password"
            type="password"
            placeholder="영문·숫자 포함 8자 이상"
            autoComplete="new-password"
            required
            aria-describedby="password-rules"
            className={styles.input}
          />

          <button type="button" className={styles.toggleButton} aria-label="비밀번호 보기">
            <IoEyeOffOutline size={20} aria-hidden="true" />
          </button>
        </div>

        <ul id="password-rules" className={styles.ruleList} aria-label="비밀번호 조건">
          <li className={styles.ruleItem}>
            <LuCircle size={14} aria-hidden="true" />
            8자 이상
          </li>
          <li className={styles.ruleItem}>
            <LuCircle size={14} aria-hidden="true" />
            영문 포함
          </li>
          <li className={styles.ruleItem}>
            <LuCircle size={14} aria-hidden="true" />
            숫자 포함
          </li>
        </ul>
      </div>

      {/* 새 비밀번호 확인 입력 영역 */}
      <div className={styles.field}>
        <label htmlFor="confirmPassword" className={styles.label}>
          새 비밀번호 확인 <span className={styles.required}>*</span>
        </label>

        <div className={styles.inputBox}>
          <LuLock size={20} className={styles.inputIcon} aria-hidden="true" />

          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="비밀번호를 한 번 더 입력해 주세요."
            autoComplete="new-password"
            required
            className={styles.input}
          />

          <button type="button" className={styles.toggleButton} aria-label="비밀번호 확인 보기">
            <IoEyeOffOutline size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <button type="button" className={styles.submitButton}>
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

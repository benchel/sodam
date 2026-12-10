'use client'

import Link from "next/link";
import { LuArrowLeft, LuMail } from "react-icons/lu";
import styles from "../page.module.css";

function ForgotPasswordForm() {
  return (
    <form className={styles.form}>

      <div className={styles.field}>
        <label
          htmlFor="email"
          className={styles.label}
        >
          이메일 <span className={styles.required}>*</span>
        </label>

        <div className={styles.inputBox}>
          <LuMail
            size={20}
            className={styles.inputIcon}
            aria-hidden="true"
          />

          <input
            id="email"
            name="email"
            type="email"
            placeholder="이메일을 입력해 주세요."
            autoComplete="email"
            required
            className={styles.input}
          />
        </div>
      </div>
      
      <button
        type="button"
        className={styles.submitButton}
      >
        재설정 링크 보내기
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
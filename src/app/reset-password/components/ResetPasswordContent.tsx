"use client"

import styles from "../page.module.css";
import { LuShieldCheck } from "react-icons/lu";
import ResetPasswordForm from "./ResetPasswordForm";
import AccessDenied from "@/app/components/AccessDenied";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { hasRecoveryAmr } from "@/utils/supabase/hasRecoveryAmr";

function ResetPasswordContent() {

  const [ authStatus, setAuthStatus ] =useState<"checking" | "allowed" | "denied">("checking");

  useEffect(()=>{
    let ignore = false;

    const supabase = createClient();

    supabase.auth.getClaims().then(({ data, error }) => {
      if (ignore) return;

      if (error) {
        setAuthStatus("denied");
        return;
      }

      setAuthStatus(hasRecoveryAmr(data?.claims) ? "allowed" : "denied");
    });

    return () => {
      ignore = true;
    };

  },[])

  if (authStatus === "checking") {
    return (
      <main className={styles.main}>
        <section className={styles.card} aria-busy="true">
          <p className={styles.description}>인증 확인 중...</p>
        </section>
      </main>
    );
  }

  if (authStatus === "denied") {
    return <AccessDenied />;
  }

  return (
    <main className={styles.main}>
      <section
        className={styles.card}
        aria-labelledby="reset-password-title"
      >
        <div className={styles.iconBox}>
          <LuShieldCheck size={20} aria-hidden="true" />
        </div>

        <h1 id="reset-password-title" className={styles.title}>
          비밀번호 재설정
        </h1>
        <p className={styles.description}>
          새로 사용할 비밀번호를 입력해 주세요.
        </p>

        <ResetPasswordForm />
      </section>
    </main>
  )
}

export default ResetPasswordContent;
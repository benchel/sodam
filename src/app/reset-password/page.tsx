import { Metadata } from "next";
import styles from "./page.module.css";
import { LuShieldCheck } from "react-icons/lu";
import ResetPasswordForm from "./components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "SODAM | RESET PASSWORD",
};

function Page() {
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
  );
}

export default Page;

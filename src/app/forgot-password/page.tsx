import { Metadata } from "next";
import styles from "./page.module.css";
import { LuKeyRound } from "react-icons/lu";
import ForgotPasswordForm from "./components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "비밀번호 찾기",
  description: "가입한 이메일을 통해 비밀번호를 재설정할 수 있습니다."
};

function Page() {
  return (
    <main className={styles.main}>
      <section
        className={styles.card}
        aria-labelledby="forgot-password-title"
      >
        <div className={styles.iconBox}>
          <LuKeyRound size={20} aria-hidden="true" />
        </div>

        <h1 id="forgot-password-title" className={styles.title}>
          비밀번호 찾기
        </h1>
        <p className={styles.description}>
          가입한 이메일을 입력하시면 비밀번호를 재설정할 수 있는 링크를 보내 드려요.
        </p>

        <ForgotPasswordForm />
      </section>
    </main>
  );
}

export default Page;

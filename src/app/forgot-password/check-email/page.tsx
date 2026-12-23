import { Metadata } from "next";
import Link from "next/link";
import { LuMailCheck, LuArrowLeft } from "react-icons/lu";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "이메일 확인",
  description: "비밀번호 재설정을 위해 발송된 이메일을 확인해 주세요.",
};

function Page() {
  return (
    <main className={styles.main}>
      <section className={styles.card}>
        <div className={styles.iconBox}>
          <LuMailCheck size={32} aria-hidden="true" />
        </div>

        <h1 className={styles.title}>
          이메일을 확인해 주세요.
        </h1>

        <p className={styles.description}>
          가입된 이메일 주소라면<br />
          비밀번호 재설정 링크가 발송됩니다.
        </p>

        <div className={styles.notice}>
          <p>이메일이 도착하지 않았나요?</p>
          <p>스팸 메일함도 확인해 주세요.</p>
        </div>

        <Link
          href="/sign-in"
          className={styles.backLink}
        >
          <LuArrowLeft size={16} aria-hidden="true" />
          로그인으로 돌아가기
        </Link>

      </section>
    </main>
  );
}

export default Page;
import Image from "next/image";
import Link from "next/link";
import { LuLock } from "react-icons/lu";
import styles from "./css/LoginRequired.module.css";

function LoginRequired() {
  return (
    <main className={styles.main}>
      <section className={styles.card} aria-labelledby="login-required-title">
        <div className={styles.mascotBox}>
          <Image
            width={96}
            height={96}
            src="/images/char_main_hero.png"
            alt=""
            aria-hidden="true"
            className={styles.mascot}
          />
          <span className={styles.badge}>
            <LuLock className={styles.badgeIcon} size={16} aria-hidden="true" />
          </span>
        </div>

        <h1 id="login-required-title" className={styles.title}>
          로그인이 필요한 서비스입니다.
        </h1>
        <p className={styles.description}>
          로그인하고 나에게 맞는 제품을
          <br className={styles.mobileBreak} /> 기록하고 비교해 보세요.
        </p>

        <div className={styles.buttonGroup}>
          <Link href="/sign-in" className={styles.primaryButton}>
            로그인
          </Link>
          <Link href="/sign-up" className={styles.secondaryButton}>
            회원가입
          </Link>
        </div>

        <Link href="/" className={styles.homeLink}>
          메인으로 돌아가기
        </Link>
      </section>
    </main>
  );
}
export default LoginRequired;

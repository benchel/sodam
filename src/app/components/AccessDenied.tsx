import Link from "next/link";
import { LuShieldAlert, LuHouse } from "react-icons/lu";
import styles from "./css/AccessDenied.module.css";

function AccessDenied() {
  return (
    <main className={styles.main}>
      <section className={styles.card} aria-labelledby="access-denied-title">
        <div className={styles.iconBox}>
          <LuShieldAlert size={32} aria-hidden="true" />
        </div>

        <h1 id="access-denied-title" className={styles.title}>
          접근할 수 없는 페이지입니다.
        </h1>

        <p className={styles.description}>
          잘못된 접근이거나 유효기간이 만료된 페이지입니다.
          <br />
          홈으로 돌아가 다시 이용해 주세요.
        </p>

        <Link href="/" className={styles.homeButton}>
          <LuHouse size={18} aria-hidden="true" />
          홈으로 돌아가기
        </Link>
      </section>
    </main>
  );
}

export default AccessDenied;

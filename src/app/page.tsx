
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import AnalysisDemo from "./components/AnalysisDemo";
import styles from "./page.module.css";



export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.intro}>
        <h1 className={styles.title}>성분이 궁금할 땐, 붙여넣기 한 번</h1>
        <p className={styles.desc}>
          제품 뒷면의 전성분을 붙여넣으면 성분마다 어떤 역할인지 바로 알려 드려요.
        </p>
      </div>

      <AnalysisDemo />

      <div className={styles.cta}>
        <Link href="/analysis" className={styles.ctaButton}>
          지금 바로 분석하기 <FiArrowRight size={20} aria-hidden />
        </Link>
        <span className={styles.ctaSub}>로그인 없이도 바로 쓸 수 있어요</span>
      </div>
    </main>
  );
}
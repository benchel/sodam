import ConsentActions from "./components/ConsentActions";
import TermsContent from "./components/TermsContent";
import styles from "./page.module.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SODAM | 회원가입 | 이용 약관 동의",
  description: "소담 서비스의 이용 조건과 운영진·이용자의 권리, 의무, 책임을 안내합니다.",
};

function TermsOfUseConsentPage() {
  return (
    <main className={styles.container}>
      {/* 페이지 제목 */}
      <h1 className={styles.title}>
        sodam 이용약관
        <span className={styles.required}> (필수)</span>
      </h1>

      <div className={styles.layout}>
        {/* 왼쪽 목차 */}
        <nav className={styles.sidebar} aria-label="약관 목차">
          <ol className={styles.toc}>
            <li><a href="#section1">제1조 (목적)</a></li>
            <li><a href="#section2">제2조 (서비스의 성격)</a></li>
            <li><a href="#section3">제3조 (약관의 효력 및 변경)</a></li>
            <li><a href="#section4">제4조 (회원가입 및 탈퇴)</a></li>
            <li><a href="#section5">제5조 (성분 정보의 한계)</a></li>
            <li><a href="#section6">제6조 (이용자가 올린 콘텐츠)</a></li>
            <li><a href="#section7">제7조 (금지 행위)</a></li>
            <li><a href="#section8">제8조 (서비스의 변경 및 중단)</a></li>
            <li><a href="#section9">제9조 (책임의 제한)</a></li>
            <li><a href="#section10">제10조 (문의)</a></li>
            <li><a href="#addendum">부칙</a></li>
          </ol>
        </nav>

        {/* 오른쪽 약관 본문 */}
        <div className={styles.content}>
          <TermsContent/>
          {/* 이용약관 동의 영역 */}
          <ConsentActions/>
        </div>
      </div>
    </main>
  );
}

export default TermsOfUseConsentPage;

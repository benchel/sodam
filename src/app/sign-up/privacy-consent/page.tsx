import ConsentActions from "./components/ConsentActions";
import PrivacyContent from "./components/PrivacyContent";
import styles from "./page.module.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보 수집 및 이용 동의",
  description: "소담의 개인정보 수집 항목, 이용 목적 및 보유 기간을 안내합니다.",
};

function PrivacyConsentPage() {
  return (
    <main className={styles.container}>
      {/* 페이지 제목 */}
      <h1 className={styles.title}>
        개인정보 수집 및 이용 동의
        <span className={styles.required}> (필수)</span>
      </h1>

      <div className={styles.layout}>
        {/* 왼쪽 목차 */}
        <nav className={styles.sidebar} aria-label="약관 목차">
          <ol className={styles.toc}>
            <li><a href="#section1">1. 수집하는 항목</a></li>
            <li><a href="#section2">2. 수집·이용 목적</a></li>
            <li><a href="#section3">3. 보유 및 이용 기간</a></li>
            <li><a href="#section4">4. 개인정보 처리 위탁</a></li>
            <li><a href="#section5">5. 보안 수준 및 책임 제한 안내</a></li>
            <li><a href="#section6">6. 동의를 거부할 권리</a></li>
            <li><a href="#section7">7. 프로필 이미지와 위치 정보</a></li>
            <li><a href="#section8">8. 문의처</a></li>
          </ol>
        </nav>

        {/* 오른쪽 약관 본문 */}
        <div className={styles.content}>
          <PrivacyContent/>
          {/* 개인정보 수집 및 이용 동의 영역 */}
          <ConsentActions/>
        </div>
      </div>
    </main>
  );
}

export default PrivacyConsentPage;

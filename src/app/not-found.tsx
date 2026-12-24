import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./components/css/NotFound.module.css";

// layout.tsx의 제목 템플릿("SODAM | %s")이 붙으므로 SODAM은 쓰지 않음
export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
};

// 404의 숫자 4. 마스코트 그림과 같은 외곽선 두께로 보이도록 두 번 겹쳐 그림
function Four() {
  return (
    <svg className={styles.four} viewBox="0 0 154 204" aria-hidden="true" focusable="false">
      <path className={styles.fourOutline} d="M90 26 L26 130 H128 M90 26 V178" />
      <path className={styles.fourFill} d="M90 26 L26 130 H128 M90 26 V178" />
    </svg>
  );
}

// 소담 공통 404: 없는 주소로 들어왔거나 notFound()가 호출됐을 때 표시
export default function NotFound() {
  return (
    <main className={styles.main}>
      <div className={styles.art} role="img" aria-label="404">
        <Four />
        <div className={styles.mascotBox}>
          <Image
            src="/images/sodam-mascot-404.webp"
            alt=""
            width={363}
            height={483}
            sizes="200px"
            loading="eager"
            className={styles.mascot}
          />
          {/* 눈 깜빡임: 평소에는 투명하고, 등장 직후 두 번만 보임 */}
          <svg className={styles.lids} viewBox="0 0 363 483" aria-hidden="true" focusable="false">
            <circle cx="120" cy="245" r="18" />
            <circle cx="268" cy="223" r="18" />
            <path d="M106 246 Q120 256 134 244 M254 225 Q268 234 282 221" />
          </svg>
        </div>
        <Four />
      </div>

      <div className={styles.text}>
        <h1 className={styles.title}>여기엔 담긴 페이지가 없어요</h1>
        <p className={styles.description}>
          주소가 잘못되었거나, 옮겨졌거나 삭제된 페이지일 수 있어요.
        </p>
      </div>

      <div className={styles.buttonGroup}>
        <Link href="/" className={styles.primaryButton}>
          홈으로 돌아가기
        </Link>
        <Link href="/analysis" className={styles.secondaryButton}>
          성분 분석하기
        </Link>
      </div>
    </main>
  );
}

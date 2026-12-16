import styles from "./css/PageLoading.module.css";

type PageLoadingProps = {
  /** 아이콘 아래 안내 문구 */
  message?: string;
  /** 아이콘 크기(px). 페이지 72, 페이지 안 영역 48, 카드 32, 버튼 20 권장 */
  size?: number;
  /** true면 페이지 안 일부 영역용. 문구는 보이고 바깥 여백만 줄임 (최소 높이 140px) */
  section?: boolean;
  /** true면 바깥 여백 없이 아이콘만 (카드·리스트 안 작은 영역용). 문구는 스크린리더 전용 */
  compact?: boolean;
};

// 소담 공통 로딩: 돋보기가 성분표를 읽어 내려가는 CSS 애니메이션
function PageLoading({
  message = "불러오는 중이에요.",
  size = 72,
  section = false,
  compact = false,
}: PageLoadingProps) {
  const areaClass = section ? `${styles.wrapper} ${styles.section}` : styles.wrapper;

  return (
    <div
      className={compact ? styles.compact : areaClass}
      role="status"
      aria-live="polite"
    >
      <svg
        className={styles.art}
        style={{ width: size, height: size }}
        viewBox="0 0 48 48"
        aria-hidden="true"
        focusable="false"
      >
        <rect className={styles.line} x="8" y="13" width="32" height="3.2" rx="1.6" />
        <rect className={styles.line} x="8" y="21" width="24" height="3.2" rx="1.6" />
        <rect className={styles.line} x="8" y="29" width="28" height="3.2" rx="1.6" />
        <g className={styles.lens}>
          <circle className={styles.glass} cx="17" cy="20" r="7" />
          <path className={styles.handle} d="M22.2 25.2 L27.4 30.4" />
        </g>
      </svg>
      <p className={compact ? styles.srOnly : styles.message}>{message}</p>
    </div>
  );
}

export default PageLoading;

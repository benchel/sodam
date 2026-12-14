import { FiFileText, FiInfo } from "react-icons/fi";
import styles from "../page.module.css";

function ComparisonNotice() {
  return (
    <>
      <p className={`${styles.card} ${styles.notice}`}>
        <FiFileText size={14} className={styles.noticeIcon} aria-hidden />
        문서 아이콘은 내가 메모를 남긴 성분에만 보여요. 숫자는 메모 개수이고,
        누르면 그 성분 바로 아래에 최신순으로 펼쳐져요.
        메모는 개인 사용 경험이며, 성분이 경험의 원인이라는 의미는 아니에요.
      </p>

      <p className={`${styles.card} ${styles.notice}`}>
        <FiInfo size={14} className={styles.noticeIcon} aria-hidden />
        비교 결과는 전성분 표기 여부만 기준으로 해요.
        성분의 함량과 배합 비율은 확인하지 않으므로,
        공통 성분이 많다고 해서 두 제품의 효과가 같거나
        서로 대체할 수 있다는 의미는 아니에요.
      </p>
    </>
  );
}

export default ComparisonNotice;
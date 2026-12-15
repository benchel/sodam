import styles from "../page.module.css";
import { FiCheck, FiHelpCircle, FiFileText } from "react-icons/fi";

/* ------------------------------------------------------------------
 * 성분 칩
 * ------------------------------------------------------------------ */
interface IngredientChipProps {
  name: string;
  isCommon: boolean;
  memoCount: number;
  isMemoOpen: boolean;
  unverifiedReason?: string;
  onMemoClick: () => void;
}

function IngredientChip({ name, isCommon, memoCount, isMemoOpen, unverifiedReason, onMemoClick }: IngredientChipProps) {
  const chipClassName = [
    styles.chip,
    isCommon ? styles.chipCommon : "",
    unverifiedReason ? styles.chipUnverified : "",
    isMemoOpen ? styles.chipActive : "",
  ].join(" ");

  return (
    <span className={chipClassName}>
      <span className={styles.chipName}>
        {isCommon && <FiCheck size={12} aria-hidden />}
        {name}
        {unverifiedReason && (
          <span className={styles.helpIcon} title={unverifiedReason}>
            <FiHelpCircle size={12} aria-label={unverifiedReason} />
          </span>
        )}
      </span>

      {memoCount > 0 && (
        <button
          type="button"
          className={styles.memoButton}
          onClick={onMemoClick}
          aria-expanded={isMemoOpen}
          aria-label={`${name} 메모 ${memoCount}개 ${isMemoOpen ? "닫기" : "보기"}`}
        >
          <FiFileText size={12} aria-hidden />
          {memoCount > 1 && <span className={styles.memoBadge}>{memoCount}</span>}
        </button>
      )}
    </span>
  );
}
export default IngredientChip
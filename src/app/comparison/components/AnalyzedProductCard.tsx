import Link from "next/link";
import { FiArrowRight, FiPackage, FiRotateCcw } from "react-icons/fi";
import styles from "../page.module.css";
import type { AnalyzedProductCardProps } from "../types";

export default function AnalyzedProductCard({
  productName,
  handleResetProductA,
}: AnalyzedProductCardProps) {
  return(
    /* A: 알아보고 싶은 제품 */
    <section className={`${styles.card} ${styles.productCard}`}>
      {/* 카드 제목 + 초기화 버튼 */}
      <div className={styles.productHead}>
        <p className={styles.productLabel}>
          <span className={`${styles.letterBadge} ${styles.letterBadgeA}`}>A</span>
          알아보고 싶은 제품
        </p>
        {productName !== null && (
          <button
            type="button"
            onClick={handleResetProductA}
            className={styles.resetButton}
            aria-label="알아보고 싶은 제품 초기화"
          >
            <FiRotateCcw size={11} className={styles.outlineButtonIcon} aria-hidden />
            초기화
          </button>
        )}
      </div>

      {/* 제품 이름 */}
      {productName !== null && <p className={styles.productName}>{productName}</p>}

      {/* 제품이 없을 때 안내 */}
      {productName === null && (
        <div className={styles.productEmpty}>
          <FiPackage size={22} className={styles.productEmptyIcon} aria-hidden />
          <p className={styles.productEmptyText}>성분이 궁금한 제품을 분석해 주세요.</p>
        </div>
      )}


      {productName === null && (
        <div className={styles.productActions}>
          <Link href="/analysis" className={styles.outlineButton}>
            성분 분석하러 가기
            <FiArrowRight
              size={14}
              className={styles.outlineButtonIcon}
              aria-hidden
            />
          </Link>
        </div>
      )}
    </section>
  )
}
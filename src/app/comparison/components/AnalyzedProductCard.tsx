import Link from "next/link";
import styles from "../page.module.css";
import type { AnalyzedProductCardProps } from "../types";
import { FiArrowLeft, FiArrowRight, FiChevronDown, FiPackage, FiRotateCcw } from "react-icons/fi";

export default function AnalyzedProductCard({
  productName,
  savedProducts,
  selectedProductId,
  isSelectingProduct,
  handleResetProductA,
  handleSelectProductA,
  handleOpenProductSelect,
  handleCloseProductSelect,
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
      {productName === null && !isSelectingProduct && (
        <div className={styles.productEmpty}>
          <FiPackage size={22} className={styles.productEmptyIcon} aria-hidden />
          <p className={styles.productEmptyText}>성분이 궁금한 제품을 불러와 주세요.</p>
        </div>
      )}

      {/* 관심 제품 선택 화면 */}
      {productName === null && isSelectingProduct && (
        <>
          <div className={styles.selectBox}>
            <select
              aria-label="관심 제품 선택"
              value={selectedProductId}
              onChange={(e) => handleSelectProductA(e.target.value)}
              className={styles.select}
            >
              <option value="" disabled>
                관심 제품을 선택해 주세요.
              </option>

              {savedProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.product_name}
                </option>
              ))}
            </select>
            <FiChevronDown size={16} className={styles.selectIcon} aria-hidden />
          </div>

          <div className={styles.productActions}>
            <button
              type="button"
              onClick={handleCloseProductSelect}
              className={styles.textButton}
            >
              <FiArrowLeft size={14} className={styles.outlineButtonIcon} aria-hidden />
              돌아가기
            </button>
          </div>
        </>
      )}

      {/* 제품이 없고 관심 제품 선택 화면이 아닐 때 표시 */}
      {productName === null && !isSelectingProduct && (
        <div className={`${styles.productActions} ${styles.productActionsPair}`}>
          <button
            type="button"
            onClick={handleOpenProductSelect}
            className={`${styles.outlineButton} ${styles.primaryButton}`}
          >
            관심 제품 불러오기
          </button>
          <Link href="/analysis" className={styles.outlineButton}>
            성분 분석하러 가기
            <FiArrowRight size={14} className={styles.outlineButtonIcon} aria-hidden />
          </Link>
        </div>
      )}
    </section>
  )
}
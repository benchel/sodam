import { FiArrowLeft, FiChevronDown, FiEdit2 } from "react-icons/fi";
import styles from "../page.module.css";
import type { CompareProductCardProps } from "../types";

export default function CompareProductCard({ inputMode, savedProducts, selectedProductId, manualName, manualIngredients, handleProductChange, handleModeChange, setManualName, handleManualIngredientsChange }: CompareProductCardProps){
  return(
    /* B: 저장한 제품 / 직접 입력 */
    <section className={`${styles.card} ${styles.productCard}`}>
      <p className={styles.productLabel}>
        <span className={`${styles.letterBadge} ${styles.letterBadgeB}`}>B</span>
        관심 제품
      </p>

      {inputMode === "select" ? (
        <>
          <div className={styles.selectBox}>
            <select
              value={selectedProductId}
              onChange={(e) => handleProductChange(e.target.value)}
              className={styles.select}
              aria-label="비교할 저장 제품 선택"
            >
              <option value="">
                관심 제품을 선택해 주세요.
              </option>

              {savedProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.product_name} ({product.category})
                </option>
              ))}
            </select>
            <FiChevronDown size={16} className={styles.selectIcon} aria-hidden />
          </div>
          <div className={styles.productActions}>
            <button type="button" className={styles.outlineButton} onClick={() => handleModeChange("manual")}>
              <FiEdit2 size={13} className={styles.outlineButtonIcon} aria-hidden />
              제품 직접 입력하기
            </button>
          </div>
        </>
      ) : (
        <>
          <input
            type="text"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            placeholder="제품 이름 (선택)"
            className={styles.textInput}
            aria-label="직접 입력할 제품 이름"
          />
          <textarea
            value={manualIngredients}
            onChange={(e) => handleManualIngredientsChange(e.target.value)}
            placeholder={"전성분을 쉼표(,)나 줄바꿈으로 구분해 입력해 주세요.\n예) 정제수, 글리세린, 판테놀"}
            className={styles.textarea}
            rows={4}
            aria-label="직접 입력할 전성분"
          />
          <div className={styles.productActions}>
            <button type="button" className={styles.textButton} onClick={() => handleModeChange("select")}>
              <FiArrowLeft size={14} className={styles.outlineButtonIcon} aria-hidden />
              저장한 제품에서 고르기
            </button>
          </div>
        </>
      )}
    </section>
  )
}
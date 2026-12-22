import styles from "../page.module.css";
import { FiAlertCircle, FiCheck } from "react-icons/fi";
import ComparisonSummary from "./ComparisonSummary";
import ExpandableChips from "./ExpandableChips";
import type { ComparisonResultProps } from "../types";

export default function ComparisonResult({ memoError, hasCompareTarget, inputMode, resetKey, result, productNameA, productNameB, renderChips }: ComparisonResultProps) {
  return(
    <>
      {/* ===================== 비교 결과 ===================== */}
      <h2 className={styles.sectionHeading}>비교 결과</h2>

      {/* 성분 메모 오류 안내: 비교 기능은 계속 쓸 수 있다는 보조 문구 포함 */}
      {memoError && (
        <div role="alert" className={`${styles.memoStatus} ${styles.memoStatusError}`}>
          <FiAlertCircle size={15} className={styles.memoStatusIcon} aria-hidden />
          <div>
            <p className={styles.memoStatusTitle}>성분 메모를 불러오지 못했어요.</p>
            <p className={styles.memoStatusDesc}>제품 비교는 계속 이용할 수 있어요.</p>
          </div>
        </div>
      )}


      {!hasCompareTarget ? (
        <div className={`${styles.card} ${styles.emptyResult}`}>비교할 제품의 전성분을 입력하면 결과가 나와요.</div>
      ) : (
        <>
          {/* 요약 + 차트 */}
          <ComparisonSummary
            result={result}
            labelA="방금 분석한 제품"
            labelB={inputMode === "select" ? "저장한 제품" : "직접 입력한 제품"}
          />

          {/* 성분 3단 비교 */}
          <div className={styles.resultGrid}>
            {/* 공통 성분 */}
            <section className={`${styles.card} ${styles.resultCard} ${styles.resultCardCommon}`}>
              <div className={`${styles.resultHead} ${styles.resultHeadCommon}`}>
                <div className={styles.resultTitleRow}>
                  <span className={styles.checkBox}>
                    <FiCheck size={13} aria-hidden />
                  </span>
                  <h3 className={styles.resultTitle}>공통 성분</h3>
                </div>
                <p className={`${styles.resultCount} ${styles.resultCountCommon}`}>
                  {result.common.length}
                  <span className={styles.resultUnit}>개</span>
                </p>
              </div>
              <p className={styles.resultDesc}>두 제품의 전성분에 모두 표기된 성분</p>
              {result.common.length === 0 ? (
                <p className={styles.emptyText}>공통 성분이 없어요.</p>
              ) : (
                <ExpandableChips
                  key={`common-${resetKey}`}
                  items={result.common}
                  renderChips={(ingredients) => renderChips(ingredients, true)}
                />
              )}
            </section>

            {/* A에만 있는 성분 */}
            <section className={`${styles.card} ${styles.resultCard} ${styles.resultCardA}`}>
              <div className={`${styles.resultHead} ${styles.resultHeadA}`}>
                <div className={styles.resultTitleRow}>
                  <span className={`${styles.letterBadge} ${styles.letterBadgeA}`}>A</span>
                  <h3 className={styles.resultTitle}>‘{productNameA ?? "A 제품"}’에만 표기된 성분</h3>
                </div>
                <p className={styles.resultCount}>
                  {result.onlyA.length}
                  <span className={styles.resultUnit}>개</span>
                </p>
              </div>
              <p className={styles.resultDesc}>방금 분석한 제품</p>
              {result.onlyA.length === 0 ? (
                <p className={styles.emptyText}>
                  이 제품에만 있는 성분이 없어요.
                </p>
              ) : (
                <ExpandableChips
                  key={`a-${resetKey}`}
                  items={result.onlyA}
                  renderChips={(ingredients) => renderChips(ingredients, false)}
                />
              )}
            </section>

            {/* B에만 있는 성분 */}
            <section className={`${styles.card} ${styles.resultCard} ${styles.resultCardB}`}>
              <div className={`${styles.resultHead} ${styles.resultHeadB}`}>
                <div className={styles.resultTitleRow}>
                  <span className={`${styles.letterBadge} ${styles.letterBadgeB}`}>B</span>
                  <h3 className={styles.resultTitle}>‘{productNameB}’에만 표기된 성분</h3>
                </div>
                <p className={styles.resultCount}>
                  {result.onlyB.length}
                  <span className={styles.resultUnit}>개</span>
                </p>
              </div>
              <p className={styles.resultDesc}>{inputMode === "select" ? "저장한 제품" : "직접 입력한 제품"}</p>
              {result.onlyB.length === 0 ? (
                <p className={styles.emptyText}>
                  이 제품에만 있는 성분이 없어요.
                </p>
              ) : (
                <ExpandableChips
                  key={`b-${resetKey}`}
                  items={result.onlyB}
                  renderChips={(ingredients) => renderChips(ingredients, false)}
                />
              )}
            </section>
          </div>
        </>
      )}
    </>
  )
}
import Link from "next/link";
import styles from "../page.module.css";
import type { AnalyzedProductCardProps } from "../types";
import { FiArrowRight } from "react-icons/fi";

export default function AnalyzedProductCard({ productName }: AnalyzedProductCardProps){
  return(
    /* A: 방금 분석한 제품 */
    <section className={`${styles.card} ${styles.productCard}`}>
      <p className={styles.productLabel}>
        <span className={`${styles.letterBadge} ${styles.letterBadgeA}`}>A</span>
        방금 분석한 제품
      </p>
      <p className={styles.productName}>{productName ?? "분석한 제품이 없어요."}</p>
      <Link href="/analysis" className={styles.outlineButton}>
        성분 분석하러 가기
        <FiArrowRight size={14} className={styles.outlineButtonIcon} aria-hidden />
      </Link>
    </section>
  )
}
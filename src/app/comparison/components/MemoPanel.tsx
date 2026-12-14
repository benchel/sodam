import styles from "../page.module.css";
import type { IngredientMemo } from "./ComparisonContent";

/* ------------------------------------------------------------------
 * 성분 메모 펼침
 * ------------------------------------------------------------------ */


function MemoPanel({ ingredient, memos }: { ingredient: string; memos: IngredientMemo[] }) {
  return (
    <div className={styles.memoPanel}>
      <p className={styles.memoPanelTitle}>‘{ingredient}’ 내 메모 {memos.length}개</p>
      <ul className={styles.memoList}>
        {memos.map((memo) => (
          <li key={memo.id} className={styles.memoItem}>
            <p className={styles.memoContent}>{memo.content}</p>
            <p className={styles.memoMeta}>
              {memo.productName} · {memo.createdAt}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
export default MemoPanel
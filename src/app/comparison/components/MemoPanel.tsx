import styles from "../page.module.css";
// [수정] 실제 API 메모 타입 사용
import type { IngredientMemo } from "@/types/ingredient";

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
            <p className={styles.memoContent}>{memo.memo}</p>
            <p className={styles.memoMeta}>
              {new Date(memo.created_at).toLocaleDateString("ko-KR", {
                timeZone: "Asia/Seoul",
              })}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
export default MemoPanel
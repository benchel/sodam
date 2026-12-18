
"use client";

import { useMemo, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import styles from "./page.module.css";



interface IngredientMemo {
  id: number;
  ingredient: string; // 성분 이름
  content: string;    // 메모 내용
  createdAt: string;  // 작성일
}

/* 임시 데이터 */
const MOCK_MEMOS: IngredientMemo[] = [
  { id: 1, ingredient: "알란토인", content: "자극받은 부위에 발랐을 때 진정되는 느낌이 들었다.", createdAt: "2026-12-14" },
  { id: 2, ingredient: "판테놀", content: "저녁에 바른 다음 날 아침까지 당김이 덜했다.", createdAt: "2026-12-02" },
  { id: 3, ingredient: "알란토인", content: "건조한 날에도 각질이 덜 일어났다.", createdAt: "2026-11-30" },
  { id: 4, ingredient: "향료", content: "향이 진한 제품은 아침보다 저녁에 쓰는 편이 더 편했다.", createdAt: "2026-11-29" },
];

const MAX_MEMO_LENGTH = 500; // 메모 글자 수 제한
const ALL_TAB = "전체";

function getToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function IngredientMemosPage() {
  const [memos, setMemos] = useState<IngredientMemo[]>(MOCK_MEMOS);
  const [selectedTab, setSelectedTab] = useState<string>(ALL_TAB);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const groups = useMemo(() => {
    const sorted = [...memos].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
    const map = new Map<string, IngredientMemo[]>();
    for (const memo of sorted) {
      const list = map.get(memo.ingredient) ?? [];
      list.push(memo);
      map.set(memo.ingredient, list);
    }
    return Array.from(map, ([ingredient, items]) => ({ ingredient, items }));
  }, [memos]);

  const visibleGroups =
    selectedTab === ALL_TAB ? groups : groups.filter((group) => group.ingredient === selectedTab);

  const handleDraftChange = (ingredient: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [ingredient]: value.slice(0, MAX_MEMO_LENGTH) }));
  };

  const handleSave = (ingredient: string) => {
    const content = (drafts[ingredient] ?? "").trim();
    if (!content) {
      alert("메모 내용을 입력해 주세요.");
      return;
    }

    const newMemo: IngredientMemo = {
      id: Date.now(),
      ingredient,
      content,
      createdAt: getToday(),
    };
    setMemos((prev) => [newMemo, ...prev]);
    setDrafts((prev) => ({ ...prev, [ingredient]: "" }));
  };

  const handleDelete = (memoId: number) => {
    if (!confirm("이 메모를 삭제할까요?")) return;

    const deleted = memos.find((memo) => memo.id === memoId);
    const remaining = memos.filter((memo) => memo.id !== memoId);
    setMemos(remaining);

    if (deleted && !remaining.some((memo) => memo.ingredient === deleted.ingredient)) {
      setSelectedTab(ALL_TAB);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <div className={styles.pageHead}>
          <div>
            <h1 className={styles.pageTitle}>성분 메모</h1>
            <p className={styles.pageDesc}>
              성분별로 남긴 나만의 사용 경험을 모아 보고, 새로 기록할 수 있어요.
            </p>
          </div>
        </div>

        <div className={styles.tabs} role="group" aria-label="성분별 보기">
          <button
            type="button"
            aria-pressed={selectedTab === ALL_TAB}
            className={`${styles.tab} ${selectedTab === ALL_TAB ? styles.tabActive : ""}`}
            onClick={() => setSelectedTab(ALL_TAB)}
          >
            {ALL_TAB} <span className={styles.tabCount}>{memos.length}</span>
          </button>
          {groups.map((group) => (
            <button
              key={group.ingredient}
              type="button"
              aria-pressed={selectedTab === group.ingredient}
              className={`${styles.tab} ${selectedTab === group.ingredient ? styles.tabActive : ""}`}
              onClick={() => setSelectedTab(group.ingredient)}
            >
              {group.ingredient} <span className={styles.tabCount}>{group.items.length}</span>
            </button>
          ))}
        </div>

        {visibleGroups.length === 0 ? (
          <div className={`${styles.card} ${styles.empty}`}>
            <p>아직 작성한 성분 메모가 없어요.</p>
            <p className={styles.emptySub}>성분 분석 결과에서 궁금한 성분에 메모를 남겨 보세요.</p>
          </div>
        ) : (
          <div className={styles.groupList}>
            {visibleGroups.map((group, index) => {
              const draft = drafts[group.ingredient] ?? "";
              // id에는 띄어쓰기가 들어가면 안 돼서 성분 이름 대신 순서 번호 사용
              const textareaId = `memo-input-${index}`;
              const counterId = `memo-counter-${index}`;

              return (
                <section key={group.ingredient} className={`${styles.card} ${styles.group}`}>
                  <h2 className={styles.groupTitle}>
                    {group.ingredient} 메모 {group.items.length}개
                  </h2>

                  <ul className={styles.memoList}>
                    {group.items.map((memo) => (
                      <li key={memo.id} className={styles.memoItem}>
                        <p className={styles.memoDate}>{memo.createdAt}</p>
                        <div className={styles.memoBody}>
                          <p className={styles.memoContent}>{memo.content}</p>
                          <button
                            type="button"
                            className={styles.deleteButton}
                            onClick={() => handleDelete(memo.id)}
                            aria-label={`${group.ingredient} 메모 삭제 (${memo.createdAt} 작성)`}
                          >
                            <FiTrash2 size={14} aria-hidden /> 삭제
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.writeBox}>
                    <label htmlFor={textareaId} className={styles.srOnly}>
                      {group.ingredient} 메모 작성
                    </label>
                    <textarea
                      id={textareaId}
                      className={styles.textarea}
                      value={draft}
                      onChange={(e) => handleDraftChange(group.ingredient, e.target.value)}
                      placeholder="예: 이 성분이 포함된 제품을 사용했을 때 촉촉한 느낌이 좋았다."
                      maxLength={MAX_MEMO_LENGTH}
                      rows={4}
                      aria-describedby={counterId} // 최대 글자 수 읽기
                    />
                    <div className={styles.writeFooter}>
                      <span id={counterId} className={styles.counter}>
                        {draft.length}/{MAX_MEMO_LENGTH}
                        <span className={styles.srOnly}>자, 최대 {MAX_MEMO_LENGTH}자</span>
                      </span>
                      <button
                        type="button"
                        className={styles.saveButton}
                        onClick={() => handleSave(group.ingredient)}
                        disabled={!draft.trim()}
                        aria-label={`${group.ingredient} 메모 저장`}
                      >
                        메모 저장
                      </button>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
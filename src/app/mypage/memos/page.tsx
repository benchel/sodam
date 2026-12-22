
"use client";

import { useEffect, useMemo, useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import type { IngredientMemo } from "@/types/ingredient";
import styles from "./page.module.css";

/* 
성분 메모 페이지(메모 조회 / 등록 / 삭제)
 1. 조회: GET    /api/ingredient/list   (최신순)
 2. 등록: POST   /api/ingredient/regist { ingredient_name, memo }
 3. 삭제: DELETE /api/ingredient/delete { id }
*/

const MAX_MEMO_LENGTH = 500; // 메모 글자 수 제한
const ALL_TAB = "전체";

type LoadStatus = "loading" | "error" | "ready";

function formatMemoDate(isoDate: string): string {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(isoDate));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export default function IngredientMemosPage() {
  const [memos, setMemos] = useState<IngredientMemo[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [selectedTab, setSelectedTab] = useState<string>(ALL_TAB);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingIngredient, setSavingIngredient] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string>("");

  // 페이지 접속 시 메모 목록 불러오기
  useEffect(() => {
    async function loadMemos() {
      try {
        const response = await fetch("/api/ingredient/list", { cache: "no-store" });
        if (!response.ok) throw new Error(`성분 메모 목록 응답 오류: ${response.status}`);

        const data: IngredientMemo[] = await response.json();
        setMemos(data);
        setLoadStatus("ready");
      } catch (error) {
        console.error(error);
        setLoadStatus("error");
      }
    }

    loadMemos();
  }, []);

  // 같은 성분끼리 묶기
  const groups = useMemo(() => {
    const map = new Map<string, IngredientMemo[]>();
    for (const memo of memos) {
      const list = map.get(memo.ingredient_name) ?? [];
      list.push(memo);
      map.set(memo.ingredient_name, list);
    }
    return Array.from(map, ([ingredient, items]) => ({ ingredient, items }));
  }, [memos]);

  const visibleGroups =
    selectedTab === ALL_TAB ? groups : groups.filter((group) => group.ingredient === selectedTab);

  const handleDraftChange = (ingredient: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [ingredient]: value.slice(0, MAX_MEMO_LENGTH) }));
  };

  // 메모 저장(DB에 등록하고, 돌려받은 메모를 목록 맨 앞에 추가)
  const handleSave = async (ingredient: string) => {
    const content = (drafts[ingredient] ?? "").trim();
    if (!content) {
      alert("메모 내용을 입력해 주세요.");
      return;
    }

    setSavingIngredient(ingredient);
    try {
      const response = await fetch("/api/ingredient/regist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredient_name: ingredient, memo: content }),
      });
      if (!response.ok) throw new Error(`성분 메모 등록 응답 오류: ${response.status}`);

      const newMemo: IngredientMemo = await response.json();
      setMemos((prev) => [newMemo, ...prev]);
      setDrafts((prev) => ({ ...prev, [ingredient]: "" }));
    } catch (error) {
      console.error(error);
      alert("메모를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSavingIngredient("");
    }
  };

  // 메모 삭제(DB에서 지우고, 성공하면 페이지에서도 제거)
  const handleDelete = async (memo: IngredientMemo) => {
    if (!confirm("이 메모를 삭제할까요?")) return;

    setDeletingId(memo.id);
    try {
      const response = await fetch("/api/ingredient/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: memo.id }),
      });
      if (!response.ok) throw new Error(`성분 메모 삭제 응답 오류: ${response.status}`);

      const remaining = memos.filter((item) => item.id !== memo.id);
      setMemos(remaining);

      // 그 성분의 마지막 메모를 지웠으면 전체보기로 돌아가기
      if (!remaining.some((item) => item.ingredient_name === memo.ingredient_name)) {
        setSelectedTab(ALL_TAB);
      }
    } catch (error) {
      console.error(error);
      alert("메모를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setDeletingId("");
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

        {loadStatus === "loading" ? (
          <div className={`${styles.card} ${styles.empty}`} role="status">
            <p>성분 메모를 불러오는 중이에요...</p>
          </div>
        ) : loadStatus === "error" ? (
          <div className={`${styles.card} ${styles.empty}`} role="alert">
            <p>성분 메모를 불러오지 못했어요.</p>
            <p className={styles.emptySub}>잠시 후 다시 시도해 주세요.</p>
          </div>
        ) : visibleGroups.length === 0 ? (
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
                        <p className={styles.memoDate}>{formatMemoDate(memo.created_at)}</p>
                        <div className={styles.memoBody}>
                          <p className={styles.memoContent}>{memo.memo}</p>
                          <button
                            type="button"
                            className={styles.deleteButton}
                            onClick={() => handleDelete(memo)}
                            disabled={deletingId === memo.id}
                            aria-label={`${group.ingredient} 메모 삭제 (${formatMemoDate(memo.created_at)} 작성)`}
                          >
                            <FiTrash2 size={14} aria-hidden /> {deletingId === memo.id ? "삭제 중..." : "삭제"}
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
                      aria-describedby={counterId}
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
                        disabled={!draft.trim() || savingIngredient === group.ingredient}
                        aria-label={`${group.ingredient} 메모 저장`}
                      >
                        {savingIngredient === group.ingredient ? "저장 중..." : "메모 저장"}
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
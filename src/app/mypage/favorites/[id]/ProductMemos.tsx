"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { IngredientMemo } from "@/types/ingredient";
import { dateFormatter } from "@/utils/date";
import { parseIngredients } from "@/utils/parser";

type MemoState =
  | { status: "loading" }
  | { status: "unauthorized" }
  | { status: "error" }
  | { status: "ready"; memos: IngredientMemo[] };

interface ProductMemosProps {
  ownerId: string;
  productId: string;
  ingredientList: string | null;
}

// 공통 서울 기준 포맷터를 재사용해 기존 메모 날짜 표시(예: 2026. 12. 24.)를 유지한다.
function formatMemoDate(value: string) {
  return dateFormatter.format(new Date(value));
}

// 제품의 전체 성분에 해당하는 메모를 최신순으로 표시한다.
export default function ProductMemos({ ownerId, productId, ingredientList }: ProductMemosProps) {
  const [state, setState] = useState<MemoState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const request = useRef<AbortController | null>(null);
  // 성분이 없으면 맞는 메모도 없으므로 메모 API를 부르지 않고 빈 상태를 바로 보여 준다.
  const hasIngredients = parseIngredients(ingredientList).length > 0;

  // Activity가 화면을 숨기면 이전 요청과 메모를 복원 전에 정리한다.
  useLayoutEffect(() => () => {
    request.current?.abort();
    setState({ status: "loading" });
  }, [ownerId, productId, ingredientList]);

  // 검증된 제품이 바뀌거나 재시도할 때만 메모를 조회한다.
  useEffect(() => {
    if (!hasIngredients) return;
    const controller = new AbortController();
    request.current = controller;

    async function loadMemos() {
      try {
        const response = await fetch("/api/ingredient/list", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          setState({ status: "unauthorized" });
          return;
        }
        if (!response.ok) {
          setState({ status: "error" });
          return;
        }

        const memos: IngredientMemo[] = await response.json();
        // 취소된 요청이 늦게 끝나도 이전 사용자의 메모를 표시하지 않는다.
        if (controller.signal.aborted) return;
        // 성분 분석 화면은 공백을 제거한 성분명으로 메모를 저장하므로 양쪽 공백을 모두 제거해 비교한다.
        const ingredients = new Set(parseIngredients(ingredientList).map((name) => name.replace(/\s/g, "")));
        // API가 최신순(created_at DESC, id DESC)으로 주므로 filter만 해도 최신순이 유지된다.
        const matchingMemos = memos.filter((memo) => ingredients.has(memo.ingredient_name.replace(/\s/g, "")));
        setState({ status: "ready", memos: matchingMemos });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void loadMemos();
    // 재조회나 화면 이탈 시 진행 중인 요청을 취소한다.
    return () => {
      controller.abort();
      if (request.current === controller) request.current = null;
    };
  }, [ownerId, productId, ingredientList, hasIngredients, attempt]);

  function handleRetry() {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return (
    <section className="mt-5 rounded-lg border border-chartreuse-green-86 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-grey-17">이 제품 성분에 남긴 메모</h2>
        <Link href="/mypage/memos" className="text-sm font-semibold text-chartreuse-green-37 underline underline-offset-4">
          메모 전체 보기
        </Link>
      </div>
      {!hasIngredients && <p className="mt-3 text-sm text-grey-39">이 제품의 성분에 남긴 메모가 없어요.</p>}
      {hasIngredients && state.status === "loading" && <p role="status" className="mt-3 text-sm text-grey-39">메모를 불러오고 있어요.</p>}
      {state.status === "unauthorized" && <p role="alert" className="mt-3 text-sm text-grey-39">메모를 보려면 다시 로그인해 주세요.</p>}
      {state.status === "error" && (
        <div role="alert" className="mt-3 text-sm text-grey-39">
          <p>메모를 불러오지 못했어요.</p>
          <button type="button" className="mt-2 min-h-11 text-chartreuse-green-37 underline" onClick={handleRetry}>
            다시 시도하기
          </button>
        </div>
      )}
      {state.status === "ready" && (state.memos.length === 0 ? (
        <p className="mt-3 text-sm text-grey-39">이 제품의 성분에 남긴 메모가 없어요.</p>
      ) : (
        <ul className="mt-3 divide-y divide-chartreuse-green-86">
          {state.memos.map((memo) => (
            <li key={memo.id} className="py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="min-w-0 break-keep [overflow-wrap:anywhere] font-semibold text-grey-17">{memo.ingredient_name}</h3>
                <time dateTime={memo.created_at} className="text-xs text-grey-39">
                  {formatMemoDate(memo.created_at)}
                </time>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-keep [overflow-wrap:anywhere] text-sm text-grey-17">{memo.memo}</p>
            </li>
          ))}
        </ul>
      ))}
    </section>
  );
}

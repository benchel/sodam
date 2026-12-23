"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { LuSearch } from "react-icons/lu";
import type { InterestProduct } from "@/types/interest";
import { createClient } from "@/utils/supabase/client";
import DeleteToast, { consumeDeletedProduct } from "./DeleteToast";
import PageLoading from "@/app/components/PageLoading";
import DeleteConfirmModal from "./DeleteConfirmModal";
import FavoriteProductCard from "./FavoriteProductCard";

type ListState =
  | { status: "loading" }
  | { status: "unauthorized" }
  | { status: "error" }
  | { status: "ready"; products: InterestProduct[]; ownerId: string };

// 서버에서 조회를 마친 최초 목록 상태
export type FavoritesInitialState = Exclude<ListState, { status: "loading" }>;

type FavoritesClientProps = {
  ownerId: string | null;
  initialState: FavoritesInitialState;
};

const categories = ["전체", "화장품", "생활화학제품"] as const;
type CategoryFilter = (typeof categories)[number];
const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded border border-chartreuse-green-37 bg-chartreuse-green-37 px-4 text-sm font-semibold text-white hover:bg-chartreuse-green-19 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37";

export default function FavoritesClient({ ownerId, initialState }: FavoritesClientProps) {
  // 목록 조회 상태
  const [state, setState] = useState<ListState>(initialState);
  const [attempt, setAttempt] = useState(0);
  // 인증으로 확인한 현재 사용자. 화면 표시는 이 값과 목록 소유자가 같을 때만 한다.
  const [viewerId, setViewerId] = useState<string | null | undefined>(undefined);
  // undefined는 세션 확인 전, null은 비로그인, 문자열은 현재 사용자 ID다.
  const userId = useRef<string | null | undefined>(undefined);
  // Activity 복귀 시 사용자 변경 여부를 비교할 수 있도록 cleanup에서 유지한다.
  const lastUserId = useRef<string | null | undefined>(undefined);
  const activeRequest = useRef<AbortController | null>(null);
  // 서버 목록은 세션 확인 시 한 번만 사용한다. 이미 사용한 목록이면 Activity 복귀 시 다시 조회한다.
  const serverData = useRef({ ownerId, initialState });
  const usedServerState = useRef<FavoritesInitialState | null>(null);

  // 삭제 상태
  const deleteRequest = useRef<AbortController | null>(null);
  // 삭제 중 미룬 목록 재확인이 있는지 기록한다.
  const revalidateAfterDelete = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [focusOwner, setFocusOwner] = useState<{ owner: string } | null>(null);
  const [selection, setSelection] = useState<{ product: InterestProduct; owner: string } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [toast, setToast] = useState<number | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  // 화면 필터
  const [filter, setFilter] = useState<CategoryFilter>("전체");

  // 로그인 사용자가 바뀌면 진행 중인 요청과 화면 상태를 정리하고 목록을 다시 불러온다.
  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUserId = session?.user.id ?? null;
      // INITIAL_SESSION은 재구독 직후 목록을 다시 확인해야 하므로 같은 ID여도 처리한다.
      if (event !== "INITIAL_SESSION" && nextUserId === userId.current) return;

      const userChanged = lastUserId.current !== undefined && lastUserId.current !== nextUserId;
      if (userChanged) {
        setToast(null);
        setFilter("전체");
      }
      const deletedFromDetail = consumeDeletedProduct(nextUserId) && nextUserId !== null;
      if (deletedFromDetail) {
        setToast((previous) => (previous ?? 0) + 1);
      }
      lastUserId.current = nextUserId;
      userId.current = nextUserId;

      activeRequest.current?.abort();
      deleteRequest.current?.abort();
      deleteRequest.current = null;
      revalidateAfterDelete.current = false;
      setDeleting(null);
      setSelection(null);
      // 상세에서 삭제하고 돌아오면 사라진 삭제 버튼 대신 목록에서 삭제할 때처럼 제목으로 포커스를 옮긴다.
      setFocusOwner(deletedFromDetail ? { owner: nextUserId } : null);
      setDeleteError("");

      // 서버가 같은 사용자로 조회한 목록을 아직 사용하지 않았으면 목록을 다시 요청하지 않는다.
      // 단, 상세에서 삭제하고 돌아온 경우 서버 목록이 삭제 이전 결과일 수 있어 목록 API로 다시 확인한다.
      const { ownerId: serverOwnerId, initialState: serverState } = serverData.current;
      const isUnusedServerState = usedServerState.current !== serverState;
      usedServerState.current = serverState;
      if (isUnusedServerState && nextUserId === serverOwnerId && !deletedFromDetail) {
        setState(serverState);
        setViewerId(nextUserId);
        return;
      }

      setState(nextUserId ? { status: "loading" } : { status: "unauthorized" });
      setViewerId(nextUserId);
      if (nextUserId) setAttempt((value) => value + 1);
    });

    return () => {
      activeRequest.current?.abort();
      deleteRequest.current?.abort();
      deleteRequest.current = null;
      revalidateAfterDelete.current = false;
      userId.current = undefined;
      subscription.unsubscribe();
    };
  }, []);

  // 최신 서버 props를 기록한다. 숨겨진 동안 받은 props는 복귀 시 그대로 사용한다.
  useLayoutEffect(() => {
    serverData.current = { ownerId, initialState };
    if (userId.current === undefined) return;

    // 화면에 보이는 중 받은 props는 삭제 이전 결과일 수 있어 직접 반영하지 않고 목록 API로 다시 확인한다.
    // 삭제 중이면 삭제가 끝난 뒤 확인한다.
    usedServerState.current = initialState;
    if (!userId.current || userId.current !== ownerId) return;
    if (deleteRequest.current) {
      revalidateAfterDelete.current = true;
      return;
    }
    // 진행 중인 요청은 새 props보다 먼저 시작돼 최신 변경을 놓칠 수 있으므로 취소하고 다시 요청한다.
    activeRequest.current?.abort();
    activeRequest.current = null;
    setAttempt((value) => value + 1);
  }, [ownerId, initialState]);

  // Activity가 페이지를 숨길 때 이전 사용자의 목록을 지운다.
  useLayoutEffect(() => () => {
    setState({ status: "loading" });
    setViewerId(undefined);
    setToast(null);
    setSelection(null);
    setFocusOwner(null);
  }, []);

  useEffect(() => {
    // 서버 목록을 사용한 최초 진입(attempt 0)에서는 목록을 다시 요청하지 않는다.
    if (!viewerId || attempt === 0) return;

    const owner = viewerId;
    const controller = new AbortController();
    activeRequest.current = controller;

    async function load() {
      try {
        const response = await fetch("/api/interest/list", {
          cache: "no-store",
          signal: controller.signal,
        });
        // 요청한 사용자와 현재 사용자가 다르면 응답을 반영하지 않는다.
        if (controller.signal.aborted || userId.current !== owner) return;

        if (response.status === 401) {
          setState({ status: "unauthorized" });
        } else if (!response.ok) {
          setState({ status: "error" });
        } else {
          const products: InterestProduct[] = await response.json();
          if (!controller.signal.aborted && userId.current === owner) setState({ status: "ready", products, ownerId: owner });
        }
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      } finally {
        // 끝난 요청은 진행 중 요청으로 보지 않도록 비운다.
        if (activeRequest.current === controller) activeRequest.current = null;
      }
    }

    void load();
    // 재조회나 화면 이탈 시 이전 목록 요청을 취소한다.
    return () => {
      controller.abort();
      if (activeRequest.current === controller) activeRequest.current = null;
    };
  }, [attempt, viewerId]);

  // 삭제 후 모달이 닫히면 같은 사용자일 때만 제목으로 포커스를 옮긴다.
  useEffect(() => {
    if (!focusOwner || selection) return;

    const frame = requestAnimationFrame(() => {
      if (userId.current === focusOwner.owner) headingRef.current?.focus();
      setFocusOwner(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusOwner, selection]);

  function retryLoad() {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  // 현재 사용자와 진행 중인 삭제 요청을 확인한 뒤 모달을 연다.
  function openDeleteConfirmation(product: InterestProduct) {
    if (userId.current && !deleteRequest.current) {
      setFocusOwner(null);
      setSelection({ product, owner: userId.current });
    }
  }

  async function removeProduct() {
    // 모달을 연 사용자와 현재 사용자가 같고, 제품이 아직 목록에 있을 때만 삭제한다.
    const isListed = state.status === "ready" && state.ownerId === selection?.owner && state.products.some((item) => item.id === selection.product.id);
    if (!selection || deleteRequest.current || userId.current !== selection.owner || !isListed) return;

    const { product, owner } = selection;
    const controller = new AbortController();
    deleteRequest.current = controller;
    setDeleting(product.id);
    setDeleteError("");

    try {
      const response = await fetch("/api/interest/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id }),
        signal: controller.signal,
      });
      // 요청이 취소됐거나 그사이 사용자가 바뀌었으면 결과를 반영하지 않는다.
      if (controller.signal.aborted || userId.current !== owner) return;

      if (response.status === 401) {
        activeRequest.current?.abort();
        setState({ status: "unauthorized" });
      } else if (response.status === 404) {
        setDeleteError("제품을 찾을 수 없어요. 목록을 다시 확인해 주세요.");
        setState({ status: "loading" });
        setAttempt((value) => value + 1);
      } else if (!response.ok) {
        setDeleteError("삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
      } else {
        // 삭제 전에 시작된 목록 요청은 삭제한 제품을 다시 표시할 수 있어 취소하고 다시 확인한다.
        if (activeRequest.current) {
          activeRequest.current.abort();
          activeRequest.current = null;
          revalidateAfterDelete.current = true;
        }
        setToast((previous) => (previous ?? 0) + 1);
        setFocusOwner({ owner });
        setState((current) => {
          if (current.status !== "ready") return current;
          return { ...current, products: current.products.filter((item) => item.id !== product.id) };
        });
      }
    } catch {
      if (!controller.signal.aborted && userId.current === owner) {
        setDeleteError("연결을 확인하고 다시 시도해 주세요.");
      }
    } finally {
      if (deleteRequest.current === controller) {
        deleteRequest.current = null;
        setDeleting(null);
        setSelection(null);
        if (revalidateAfterDelete.current && userId.current === owner) setAttempt((value) => value + 1);
        revalidateAfterDelete.current = false;
      }
    }
  }

  // 인증 확인 전이거나 목록 소유자가 현재 사용자와 다르면 불러오는 중으로 표시한다.
  const isOwnList = state.status !== "ready" || state.ownerId === viewerId;
  const listState: ListState = viewerId !== undefined && isOwnList ? state : { status: "loading" };
  const products = listState.status === "ready" ? listState.products : [];
  const counts: Record<CategoryFilter, number> = { 전체: products.length, 화장품: 0, 생활화학제품: 0 };
  for (const product of products) {
    if (product.category === "화장품" || product.category === "생활화학제품") counts[product.category]++;
  }
  const filtered = filter === "전체" ? products : products.filter((product) => product.category === filter);
  let filterStatusMessage = "";
  if (listState.status === "ready") {
    filterStatusMessage = filtered.length === 0
      ? `${filter} 분류의 관심 제품이 없어요.`
      : `${filter} 분류 관심 제품 ${filtered.length}개예요.`;
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold text-grey-17">관심 제품</h1>
          <p className="mt-2 text-base text-grey-39">즐겨찾기를 눌러 저장한 제품을 모아 보고, 다른 제품과 비교할 수 있어요.</p>
        </div>
        <Link href="/analysis" className={buttonClass}>
          <LuSearch size={18} aria-hidden="true" />
          새 제품 분석하기
        </Link>
      </div>

      <p role="status" aria-atomic="true" className="sr-only">
        {filterStatusMessage}
      </p>

      {listState.status === "loading" && (
        <PageLoading section size={48} message="관심 제품을 불러오고 있어요." />
      )}

      {listState.status === "unauthorized" && (
        <div className="rounded-lg border border-chartreuse-green-86 p-8 text-center">
          <p className="text-grey-17">관심 제품을 보려면 로그인이 필요해요.</p>
          <Link
            href="/sign-in?next=%2Fmypage%2Ffavorites"
            className="mt-4 inline-block font-semibold text-chartreuse-green-37 underline underline-offset-4"
          >
            로그인하기
          </Link>
        </div>
      )}

      {listState.status === "error" && (
        <div role="alert" className="rounded-lg border border-chartreuse-green-86 p-8 text-center">
          <p className="text-grey-17">관심 제품을 불러오지 못했어요.</p>
          <button
            type="button"
            className="mt-4 font-semibold text-chartreuse-green-37 underline underline-offset-4"
            onClick={retryLoad}
          >
            다시 시도하기
          </button>
        </div>
      )}

      {deleteError && <p role="alert" className="mb-4 text-sm text-red-51">{deleteError}</p>}

      {listState.status === "ready" && (products.length === 0 ? (
        <div className="flex min-h-96 flex-col items-center justify-center rounded-lg border border-chartreuse-green-86 px-5 py-14 text-center">
          <Image
            src="/images/char_main_hero.png"
            alt=""
            aria-hidden="true"
            width={128}
            height={170}
            className="mb-5 h-auto w-24 sm:w-28"
          />
          <h2 className="text-xl font-bold text-grey-17">아직 관심 제품이 없어요.</h2>
          <p className="mt-2 text-grey-39">궁금한 제품의 성분을 분석하고<br />나만의 기록을 시작해 보세요.</p>
          <Link href="/analysis" className={`${buttonClass} mt-5`}>
            <LuSearch size={18} aria-hidden="true" />
            성분 분석하러 가기
          </Link>
        </div>
      ) : (
        <>
          <div role="group" aria-label="제품 분류 필터" className="mb-5 flex flex-wrap gap-2">
            {categories.map((category) => {
              const selected = filter === category;
              const stateClass = selected
                ? "border-chartreuse-green-37 bg-grey-94-2 text-chartreuse-green-37"
                : "border-grey-53 bg-white text-grey-17";

              return (
                <button
                  type="button"
                  key={category}
                  aria-pressed={selected}
                  onClick={() => setFilter(category)}
                  className={`min-h-11 rounded border px-4 text-sm font-semibold ${stateClass}`}
                >
                  {category} <span className="ml-1 text-xs">{counts[category]}</span>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <p className="rounded-lg border border-chartreuse-green-86 p-10 text-center text-grey-39">
              선택한 분류에 저장된 제품이 없어요.
            </p>
          ) : (
            <ul className="divide-y divide-chartreuse-green-86 rounded-lg border border-chartreuse-green-86 bg-white">
              {filtered.map((product) => (
                <FavoriteProductCard
                  key={product.id}
                  product={product}
                  isDeleting={deleting === product.id}
                  deleteDisabled={deleting !== null}
                  onDelete={openDeleteConfirmation}
                />
              ))}
            </ul>
          )}
        </>
      ))}

      {selection && (
        <DeleteConfirmModal
          productName={selection.product.product_name}
          busy={deleting !== null}
          onCancel={() => setSelection(null)}
          onConfirm={() => void removeProduct()}
        />
      )}

      {toast !== null && (
        <DeleteToast key={toast} message="관심 제품에서 삭제했어요." onClose={closeToast} />
      )}
    </main>
  );
}

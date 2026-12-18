"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { LuSearch, LuTrash2 } from "react-icons/lu";
import type { InterestProduct } from "@/types/interest";
import { createClient } from "@/utils/supabase/client";
import { formatRegistrationDate } from "@/utils/interest";
import DeleteToast, { consumeDeletedProduct } from "./DeleteToast";
import PageLoading from "@/app/components/PageLoading";
import DeleteConfirmModal from "./DeleteConfirmModal";

type ListState =
  | { status: "loading" }
  | { status: "unauthorized" }
  | { status: "error" }
  | { status: "ready"; products: InterestProduct[] };

const categories = ["전체", "화장품", "생활화학제품"] as const;
type CategoryFilter = (typeof categories)[number];

export default function FavoritesClient() {
  const [state, setState] = useState<ListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  // undefined는 세션 확인 전, null은 비로그인, 문자열은 현재 사용자 ID다.
  const userId = useRef<string | null | undefined>(undefined);
  // Activity 복귀 시 사용자 변경 여부를 비교할 수 있도록 cleanup에서 유지한다.
  const lastUserId = useRef<string | null | undefined>(undefined);
  const activeRequest = useRef<AbortController | null>(null);
  const deleteRequest = useRef<AbortController | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [focusOwner, setFocusOwner] = useState<{ owner: string } | null>(null);
  const [selection, setSelection] = useState<{ product: InterestProduct; owner: string } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [toast, setToast] = useState<number | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const [filter, setFilter] = useState<CategoryFilter>("전체");

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUserId = session?.user.id ?? null;
      // INITIAL_SESSION은 재구독 직후 목록을 다시 확인해야 하므로 같은 ID여도 처리한다.
      if (event !== "INITIAL_SESSION" && nextUserId === userId.current) return;
      if (lastUserId.current !== undefined && lastUserId.current !== nextUserId) setToast(null);
      if (consumeDeletedProduct(nextUserId) && nextUserId) setToast((previous) => (previous ?? 0) + 1);
      if (lastUserId.current !== undefined && lastUserId.current !== nextUserId) setFilter("전체");
      lastUserId.current = nextUserId;
      userId.current = nextUserId;
      activeRequest.current?.abort();
      deleteRequest.current?.abort();
      deleteRequest.current = null;
      setDeleting(null);
      setSelection(null);
      setFocusOwner(null);
      setDeleteError("");
      setState(nextUserId ? { status: "loading" } : { status: "unauthorized" });
      setAuthReady(true);
      if (nextUserId) setAttempt((value) => value + 1);
    });
    return () => {
      activeRequest.current?.abort();
      deleteRequest.current?.abort();
      deleteRequest.current = null;
      userId.current = undefined;
      subscription.unsubscribe();
    };
  }, []);

  // Activity가 페이지를 숨길 때 이전 사용자의 목록을 지운다.
  useLayoutEffect(() => () => { setState({ status: "loading" }); setToast(null); setSelection(null); setFocusOwner(null); }, []);

  useEffect(() => {
    if (!authReady || !userId.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    async function load() {
      try {
        const response = await fetch("/api/interest/list", { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          setState({ status: "unauthorized" });
        } else if (!response.ok) {
          setState({ status: "error" });
        } else {
          const products: InterestProduct[] = await response.json();
          if (!controller.signal.aborted) setState({ status: "ready", products });
        }
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }
    void load();
    return () => { controller.abort(); if (activeRequest.current === controller) activeRequest.current = null; };
  }, [attempt, authReady]);

  useEffect(() => {
    if (!focusOwner || selection) return;
    const frame = requestAnimationFrame(() => {
      if (userId.current === focusOwner.owner) headingRef.current?.focus();
      setFocusOwner(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [focusOwner, selection]);

  async function removeProduct() {
    if (!selection || deleteRequest.current || userId.current !== selection.owner || state.status !== "ready" || !state.products.some((item) => item.id === selection.product.id)) return;
    const { product, owner } = selection;
    const controller = new AbortController();
    deleteRequest.current = controller;
    setDeleting(product.id);
    setDeleteError("");
    try {
      const response = await fetch("/api/interest/delete", {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id }), signal: controller.signal,
      });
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
        setToast((previous) => (previous ?? 0) + 1);
        setFocusOwner({ owner });
        setState((current) => current.status === "ready" ? { ...current, products: current.products.filter((item) => item.id !== product.id) } : current);
      }
    } catch {
      if (!controller.signal.aborted && userId.current === owner) setDeleteError("연결을 확인하고 다시 시도해 주세요.");
    } finally {
      if (deleteRequest.current === controller) { deleteRequest.current = null; setDeleting(null); setSelection(null); }
    }
  }

  const products = state.status === "ready" ? state.products : [];
  const counts: Record<CategoryFilter, number> = { 전체: products.length, 화장품: 0, 생활화학제품: 0 };
  for (const product of products) {
    if (product.category === "화장품" || product.category === "생활화학제품") counts[product.category]++;
  }
  const filtered = filter === "전체" ? products : products.filter((product) => product.category === filter);
  const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded border border-chartreuse-green-37 bg-chartreuse-green-37 px-4 text-sm font-semibold text-white hover:bg-chartreuse-green-19 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold text-grey-17">관심 제품</h1>
          <p className="mt-2 text-base text-grey-39">즐겨찾기를 눌러 저장한 제품을 모아 보고, 다른 제품과 비교할 수 있어요.</p>
        </div>
        <Link href="/analysis" className={buttonClass}><LuSearch size={18} aria-hidden="true" />새 제품 분석하기</Link>
      </div>
      {state.status === "loading" && <PageLoading section size={48} message="관심 제품을 불러오고 있어요." />}
      {state.status === "unauthorized" && <div className="rounded-lg border border-chartreuse-green-86 p-8 text-center"><p className="text-grey-17">관심 제품을 보려면 로그인이 필요해요.</p><Link href="/sign-in?next=%2Fmypage%2Ffavorites" className="mt-4 inline-block font-semibold text-chartreuse-green-37 underline underline-offset-4">로그인하기</Link></div>}
      {state.status === "error" && <div role="alert" className="rounded-lg border border-chartreuse-green-86 p-8 text-center"><p className="text-grey-17">관심 제품을 불러오지 못했어요.</p><button type="button" className="mt-4 font-semibold text-chartreuse-green-37 underline underline-offset-4" onClick={() => { setState({ status: "loading" }); setAttempt((value) => value + 1); }}>다시 시도하기</button></div>}
      {deleteError && <p role="alert" className="mb-4 text-sm text-red-51">{deleteError}</p>}
      {state.status === "ready" && (products.length === 0 ? (
        <div className="flex min-h-96 flex-col items-center justify-center rounded-lg border border-chartreuse-green-86 px-5 py-14 text-center">
          <Image src="/images/char_main_hero.png" alt="" aria-hidden="true" width={128} height={170} className="mb-5 h-auto w-24 sm:w-28" />
          <h2 className="text-xl font-bold text-grey-17">아직 관심 제품이 없어요.</h2>
          <p className="mt-2 text-grey-39">궁금한 제품의 성분을 분석하고<br />나만의 기록을 시작해 보세요.</p>
          <Link href="/analysis" className={`${buttonClass} mt-5`}><LuSearch size={18} aria-hidden="true" />성분 분석하러 가기</Link>
        </div>
      ) : <>
        <div role="group" aria-label="제품 분류 필터" className="mb-5 flex flex-wrap gap-2">
          {categories.map((category) => <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)} className={`min-h-11 rounded border px-4 text-sm font-semibold ${filter === category ? "border-chartreuse-green-37 bg-grey-94-2 text-chartreuse-green-37" : "border-grey-53 bg-white text-grey-17"}`}>{category} <span className="ml-1 text-xs">{counts[category]}</span></button>)}
        </div>
        {filtered.length === 0 ? <p className="rounded-lg border border-chartreuse-green-86 p-10 text-center text-grey-39">선택한 분류에 저장된 제품이 없어요.</p> : <ul className="divide-y divide-chartreuse-green-86 rounded-lg border border-chartreuse-green-86 bg-white">{filtered.map((product) => {
          return <li key={product.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:flex-nowrap">
            <div className="min-w-0 lg:flex-1"><h2 className="break-keep [overflow-wrap:anywhere] text-lg font-bold text-chartreuse-green-19">{product.product_name}</h2><div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-grey-39"><span className="inline-flex items-center gap-1 rounded border border-chartreuse-green-86 px-2 py-1 text-xs font-semibold text-grey-17">{(product.category === "화장품" || product.category === "생활화학제품") && <Image src={product.category === "화장품" ? "/images/water-drop.svg" : "/images/empty-home.svg"} width={18} height={18} alt="" aria-hidden="true" />}{product.category}</span><span>{product.ingredient_list?.trim() ? "성분 정보 있음" : "성분 정보 없음"}</span><span>{formatRegistrationDate(product.created_at)}</span></div></div>
            <div className="grid w-full grid-cols-2 gap-2 text-sm font-semibold sm:flex sm:w-auto lg:shrink-0"><Link href={`/mypage/favorites/${encodeURIComponent(product.id)}`} className="inline-flex min-h-11 items-center justify-center rounded border border-chartreuse-green-37 px-4 text-chartreuse-green-37 hover:bg-grey-94-2 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37">상세 보기</Link>{product.ingredient_list?.trim() ? <Link href={`/comparison?interestId=${encodeURIComponent(product.id)}`} className="inline-flex min-h-11 items-center justify-center break-keep rounded border border-chartreuse-green-37 px-2 text-chartreuse-green-37 hover:bg-grey-94-2 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37 sm:px-4">비교하기</Link> : <button type="button" disabled className="min-h-11 break-keep rounded border border-grey-53 px-2 text-grey-39 opacity-60 sm:px-4">비교하기</button>}<button type="button" disabled={deleting !== null} onClick={() => { if (userId.current && !deleteRequest.current) { setFocusOwner(null); setSelection({ product, owner: userId.current }); } }} aria-label={`${product.product_name} 관심 제품에서 ${deleting === product.id ? "삭제 중" : "삭제"}`} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded border border-red-51 px-4 text-red-51 enabled:hover:bg-red-51 enabled:hover:text-white enabled:active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-51 disabled:opacity-50 sm:col-span-1"><LuTrash2 size={16} aria-hidden="true" />{deleting === product.id ? "삭제 중..." : "삭제"}</button></div>
          </li>;
        })}</ul>}
      </>)}
      {selection && <DeleteConfirmModal productName={selection.product.product_name} busy={deleting !== null} onCancel={() => setSelection(null)} onConfirm={() => void removeProduct()} />}
      {toast !== null && <DeleteToast key={toast} message="관심 제품에서 삭제했어요." onClose={closeToast} />}
    </main>
  );
}
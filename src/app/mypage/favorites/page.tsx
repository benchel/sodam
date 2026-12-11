"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LuHeart } from "react-icons/lu";
import type { InterestProduct } from "@/types/interest";
import { createClient } from "@/utils/supabase/client";

type ListState =
  | { status: "loading" }
  | { status: "unauthorized" }
  | { status: "error" }
  | { status: "ready"; products: InterestProduct[] };

export default function FavoritesPage() {
  const [state, setState] = useState<ListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const userId = useRef<string | null | undefined>(undefined);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUserId = session?.user.id ?? null;
      if (event !== "INITIAL_SESSION" && nextUserId === userId.current) return;
      userId.current = nextUserId;
      activeRequest.current?.abort();
      setState(nextUserId ? { status: "loading" } : { status: "unauthorized" });
      setAuthReady(true);
      if (nextUserId) setAttempt((value) => value + 1);
    });
    return () => {
      activeRequest.current?.abort();
      userId.current = undefined;
      subscription.unsubscribe();
    };
  }, []);

  // Activity가 페이지를 숨길 때 이전 사용자의 목록을 지운다.
  useLayoutEffect(() => () => setState({ status: "loading" }), []);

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

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8">
        <Link href="/mypage" className="text-sm text-chartreuse-green-37 underline underline-offset-4">마이페이지</Link>
        <h1 className="mt-4 flex items-center gap-2 text-2xl font-bold text-grey-17"><LuHeart aria-hidden="true" className="text-chartreuse-green-37" />관심 제품</h1>
        <p className="mt-2 text-sm text-grey-39">관심 있게 저장한 제품을 모아 볼 수 있어요.</p>
      </div>
      {state.status === "loading" && <p role="status" className="py-10 text-center text-grey-39">관심 제품을 불러오고 있어요.</p>}
      {state.status === "unauthorized" && <div className="rounded-xl border border-chartreuse-green-85 p-8 text-center"><p className="text-grey-17">관심 제품을 보려면 로그인이 필요해요.</p><Link href="/sign-in?next=%2Fmypage%2Ffavorites" className="mt-4 inline-block font-semibold text-chartreuse-green-37 underline underline-offset-4">로그인하기</Link></div>}
      {state.status === "error" && <div role="alert" className="rounded-xl border border-chartreuse-green-85 p-8 text-center"><p className="text-grey-17">관심 제품을 불러오지 못했어요.</p><button type="button" className="mt-4 font-semibold text-chartreuse-green-37 underline underline-offset-4" onClick={() => { setState({ status: "loading" }); setAttempt((value) => value + 1); }}>다시 시도하기</button></div>}
      {state.status === "ready" && (state.products.length === 0 ? <p className="rounded-xl border border-chartreuse-green-85 p-10 text-center text-grey-39">아직 저장한 관심 제품이 없어요.</p> : <ul className="grid gap-4 sm:grid-cols-2">{state.products.map((product) => <li key={product.id} className="min-w-0 rounded-xl border border-chartreuse-green-85 bg-white p-5"><p className="text-xs font-semibold text-chartreuse-green-37">{product.category}</p><h2 className="mt-2 break-words text-lg font-bold text-grey-17">{product.product_name}</h2>{product.ingredient_list && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-grey-39">{product.ingredient_list}</p>}</li>)}</ul>)}
    </main>
  );
}

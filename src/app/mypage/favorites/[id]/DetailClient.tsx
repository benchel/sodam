"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LuArrowLeft, LuTrash2 } from "react-icons/lu";
import { createClient } from "@/utils/supabase/client";
import type { InterestProduct } from "@/types/interest";
import { formatRegistrationDate, parseIngredients } from "@/utils/interest";
import { rememberDeletedProduct } from "../DeleteToast";
import PageLoading from "@/app/components/PageLoading";
import DeleteConfirmModal from "../DeleteConfirmModal";
import ProductMemos from "./ProductMemos";

export default function DetailClient({ product: initialProduct, ownerId }: { product: InterestProduct; ownerId: string }) {
  const router = useRouter();

  // 소유자·제품 검증 상태
  const [authorized, setAuthorized] = useState(false);
  const [verified, setVerified] = useState<{ status: "loading" } | { status: "missing" } | { status: "error" } | { status: "ready"; product: InterestProduct }>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // 화면 UI 상태
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // 삭제 요청 상태
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  const currentUser = useRef<string | null>(null);

  // Activity가 화면을 숨길 때 이전 검증 결과와 진행 중인 삭제 요청을 정리한다.
  useLayoutEffect(() => () => { setAuthorized(false); setVerified({ status: "loading" }); setConfirming(false); currentUser.current = null; request.current?.abort(); }, []);

  // 로그인 사용자가 바뀌면 소유자를 다시 확인하고 제품을 재검증한다.
  useEffect(() => {
    let validation: AbortController | null = null;
    let lastUserId: string | null | undefined;
    const { data: { subscription } } = createClient().auth.onAuthStateChange((event, session) => {
      const nextUserId = session?.user.id ?? null;
      if (event !== "INITIAL_SESSION" && nextUserId === lastUserId) return;

      lastUserId = nextUserId;
      currentUser.current = nextUserId;
      const matches = nextUserId === ownerId;
      validation?.abort();
      setAuthorized(matches);
      setVerified({ status: "loading" });

      if (!matches) { setConfirming(false); request.current?.abort(); router.replace("/mypage/favorites"); router.refresh(); return; }

      const controller = new AbortController();
      validation = controller;
      void (async () => {
        try {
          const response = await fetch("/api/interest/list", { cache: "no-store", signal: controller.signal });
          if (controller.signal.aborted) return;

          if (response.status === 401) { setAuthorized(false); router.replace("/mypage/favorites"); router.refresh(); return; }

          if (!response.ok) { setVerified({ status: "error" }); return; }

          const products: InterestProduct[] = await response.json();
          if (controller.signal.aborted) return;
          const current = products.find((item) => item.id === initialProduct.id);
          setVerified(current ? { status: "ready", product: current } : { status: "missing" });
        } catch { if (!controller.signal.aborted) setVerified({ status: "error" }); }
      })();
    });
    return () => { validation?.abort(); request.current?.abort(); currentUser.current = null; subscription.unsubscribe(); };
  }, [ownerId, initialProduct.id, router, attempt]);

  async function remove() {
    // 확인 모달, 중복 요청, 소유자, 검증 상태를 모두 통과해야 삭제한다.
    if (!confirming || request.current || currentUser.current !== ownerId || !authorized || verified.status !== "ready" || verified.product.id !== initialProduct.id) return;

    const controller = new AbortController();
    request.current = controller; setDeleting(true); setError("");

    try {
      const response = await fetch("/api/interest/delete", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: initialProduct.id }), signal: controller.signal });
      if (controller.signal.aborted) return;
      if (response.ok) { rememberDeletedProduct(ownerId); router.replace("/mypage/favorites"); router.refresh(); }
      else setError(response.status === 401 ? "로그인이 필요해요." : response.status === 403 ? "삭제 권한이 없어요. 계정 상태를 확인해 주세요." : response.status === 404 ? "제품을 찾을 수 없어요. 목록을 확인해 주세요." : "삭제하지 못했어요. 다시 시도해 주세요.");
    } catch { if (!controller.signal.aborted) setError("연결을 확인하고 다시 시도해 주세요."); }
    finally { if (request.current === controller) { request.current = null; setDeleting(false); setConfirming(false); } }
  }

  if (!authorized || verified.status === "loading") return <PageLoading message="제품을 확인하고 있어요." />;

  if (verified.status === "missing") return <main className="w-full flex-1 p-10 text-center"><p>제품을 찾을 수 없어요.</p><Link href="/mypage/favorites" className="mt-4 inline-block text-chartreuse-green-37 underline">관심 제품 목록으로</Link></main>;

  if (verified.status === "error") return <main className="w-full flex-1 p-10 text-center"><p role="alert">제품을 확인하지 못했어요.</p><button type="button" className="mt-4 text-chartreuse-green-37 underline" onClick={() => setAttempt((value) => value + 1)}>다시 시도하기</button></main>;

  const product = verified.product;
  const ingredients = parseIngredients(product.ingredient_list);

  return <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
    <Link href="/mypage/favorites" className="inline-flex items-center gap-2 font-semibold text-chartreuse-green-37"><LuArrowLeft aria-hidden="true" />관심 제품 목록으로</Link>

    <section className="mt-5 rounded-lg border border-chartreuse-green-86 bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><p className="inline-flex items-center gap-1 rounded border border-chartreuse-green-86 px-2 py-1 text-xs font-semibold"><Image src={product.category === "화장품" ? "/images/water-drop.svg" : "/images/empty-home.svg"} alt="" width={16} height={16} />{product.category}</p><h1 className="mt-3 break-keep [overflow-wrap:anywhere] text-2xl font-bold text-grey-17">{product.product_name}</h1><p className="mt-3 text-sm text-grey-39">{formatRegistrationDate(product.created_at)} · 성분 {ingredients.length}개</p></div>
        <div className="grid w-full grid-cols-2 gap-2 text-sm font-semibold sm:flex sm:w-auto">{product.ingredient_list?.trim() ? <Link href={`/comparison?interestId=${encodeURIComponent(product.id)}`} className="inline-flex min-h-11 items-center justify-center rounded border border-chartreuse-green-37 px-2 text-chartreuse-green-37 hover:bg-grey-94-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37 sm:px-4">새 제품과 비교</Link> : <button type="button" disabled className="min-h-11 rounded border border-grey-53 px-2 text-grey-39 opacity-60 sm:px-4">새 제품과 비교</button>}{product.ingredient_list?.trim() ? <Link href={`/analysis?interestId=${encodeURIComponent(product.id)}`} className="inline-flex min-h-11 items-center justify-center rounded border border-chartreuse-green-37 px-2 text-chartreuse-green-37 hover:bg-grey-94-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37 sm:px-4">분석 화면에서 보기</Link> : <button type="button" disabled className="min-h-11 rounded border border-grey-53 px-2 text-grey-39 opacity-60 sm:px-4">성분 정보 없음</button>}<button type="button" disabled={deleting} onClick={() => { if (currentUser.current === ownerId && !request.current) setConfirming(true); }} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded border border-red-51 px-4 text-red-51 enabled:hover:bg-red-51 enabled:hover:text-white enabled:active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-51 disabled:opacity-50 sm:col-span-1"><LuTrash2 aria-hidden="true" />{deleting ? "삭제 중..." : "삭제"}</button></div></div>

      {error && <p role="alert" className="mt-4 text-sm text-red-51">{error}</p>}

      <div className="mt-6 border-t border-chartreuse-green-86 pt-6"><h2 className="font-semibold text-grey-17">전성분</h2><p className="text-sm text-grey-39">전성분 표기 순서예요.</p>{ingredients.length ? <><ul className="mt-4 flex flex-wrap gap-2">{(expanded ? ingredients : ingredients.slice(0, 8)).map((ingredient, index) => <li key={`${index}-${ingredient}`} className="max-w-full break-keep [overflow-wrap:anywhere] rounded border border-grey-53 px-3 py-2 text-sm text-grey-17"><span className="mr-2 text-grey-39">{index + 1}</span>{ingredient}</li>)}</ul>{ingredients.length > 8 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="mt-4 min-h-11 rounded border border-chartreuse-green-37 px-4 py-2 text-sm font-semibold text-chartreuse-green-37 hover:bg-grey-94-2 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37">{expanded ? "접기" : `더보기 (+${ingredients.length - 8})`}</button>}</> : <p className="mt-4 text-sm text-grey-39">등록된 성분 정보가 없어요.</p>}</div>
    </section>

    {confirming && <DeleteConfirmModal productName={product.product_name} busy={deleting} onCancel={() => setConfirming(false)} onConfirm={() => void remove()} />}

    <ProductMemos
      key={`${ownerId}:${product.id}:${product.ingredient_list ?? ""}`}
      ownerId={ownerId}
      productId={product.id}
      ingredientList={product.ingredient_list}
    />
  </main>;
}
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

export default function DetailClient({ product, ownerId }: { product: InterestProduct; ownerId: string }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  useLayoutEffect(() => () => { setAuthorized(false); request.current?.abort(); }, []);
  useEffect(() => {
    const { data: { subscription } } = createClient().auth.onAuthStateChange((_event, session) => {
      const matches = session?.user.id === ownerId;
      setAuthorized(matches);
      if (!matches) { request.current?.abort(); router.replace("/mypage/favorites"); router.refresh(); }
    });
    return () => { request.current?.abort(); subscription.unsubscribe(); };
  }, [ownerId, router]);
  async function remove() {
    if (request.current || !window.confirm("이 제품을 관심 제품에서 삭제할까요?")) return;
    const controller = new AbortController();
    request.current = controller; setDeleting(true); setError("");
    try {
      const response = await fetch("/api/interest/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: product.id }), signal: controller.signal });
      if (controller.signal.aborted) return;
      if (response.ok) { rememberDeletedProduct(ownerId); router.replace("/mypage/favorites"); router.refresh(); }
      else setError(response.status === 401 ? "로그인이 필요해요." : response.status === 403 ? "삭제 권한이 없어요. 계정 상태를 확인해 주세요." : response.status === 404 ? "제품을 찾을 수 없어요. 목록을 확인해 주세요." : "삭제하지 못했어요. 다시 시도해 주세요.");
    } catch { if (!controller.signal.aborted) setError("연결을 확인하고 다시 시도해 주세요."); }
    finally { if (request.current === controller) { request.current = null; setDeleting(false); } }
  }
  if (!authorized) return <p role="status" className="p-10 text-center text-grey-39">사용자 정보를 확인하고 있어요.</p>;
  const ingredients = parseIngredients(product.ingredient_list);
  return <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
    <Link href="/mypage/favorites" className="inline-flex items-center gap-2 font-semibold text-chartreuse-green-37"><LuArrowLeft aria-hidden="true" />관심 제품 목록으로</Link>
    <section className="mt-5 rounded-lg border border-chartreuse-green-86 bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><p className="inline-flex items-center gap-1 rounded border border-chartreuse-green-86 px-2 py-1 text-xs font-semibold"><Image src={product.category === "화장품" ? "/images/water-drop.svg" : "/images/empty-home.svg"} alt="" width={16} height={16} />{product.category}</p><h1 className="mt-3 break-words text-2xl font-bold text-grey-17">{product.product_name}</h1><p className="mt-3 text-sm text-grey-39">{formatRegistrationDate(product.created_at)} · 성분 {ingredients.length}개</p></div>
        <div className="flex flex-wrap gap-2 text-sm font-semibold"><button type="button" disabled className="min-h-10 rounded border border-grey-53 px-4 text-grey-39 opacity-60">새 제품과 비교 (준비 중)</button><button type="button" disabled className="min-h-10 rounded border border-grey-53 px-4 text-grey-39 opacity-60">분석 화면에서 보기 (준비 중)</button><button type="button" disabled={deleting} onClick={() => void remove()} className="inline-flex min-h-10 items-center gap-2 rounded border border-red-51 px-4 text-red-51 disabled:opacity-50"><LuTrash2 aria-hidden="true" />{deleting ? "삭제 중..." : "삭제"}</button></div></div>
      {error && <p role="alert" className="mt-4 text-sm text-red-51">{error}</p>}
      <div className="mt-6 border-t border-chartreuse-green-86 pt-6"><h2 className="font-semibold text-grey-17">전성분</h2><p className="text-sm text-grey-39">전성분 표기 순서예요.</p>{ingredients.length ? <><ul className="mt-4 flex flex-wrap gap-2">{(expanded ? ingredients : ingredients.slice(0, 8)).map((ingredient, index) => <li key={`${index}-${ingredient}`} className="rounded border border-grey-53 px-3 py-2 text-sm text-grey-17"><span className="mr-2 text-grey-39">{index + 1}</span>{ingredient}</li>)}</ul>{ingredients.length > 8 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="mt-4 rounded border border-chartreuse-green-37 px-4 py-2 text-sm font-semibold text-chartreuse-green-37">{expanded ? "접기" : `더보기 (+${ingredients.length - 8})`}</button>}</> : <p className="mt-4 text-sm text-grey-39">등록된 성분 정보가 없어요.</p>}</div>
    </section>
    <section className="mt-5 rounded-lg border border-chartreuse-green-86 p-6"><h2 className="font-bold text-grey-17">이 제품 성분에 남긴 메모</h2><p className="mt-3 text-sm text-grey-39">메모 기능은 준비 중이에요.</p></section>
  </main>;
}
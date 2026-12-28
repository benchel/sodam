"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LuArrowLeft, LuTrash2 } from "react-icons/lu";
import { createClient } from "@/utils/supabase/client";
import type { InterestProduct } from "@/types/interest";
import { parseIngredients } from "@/utils/parser";
import { rememberDeletedProduct } from "../deletedProduct";
import { formatRegistrationDate } from "../formatRegistrationDate";
import PageLoading from "@/app/components/PageLoading";
import DeleteConfirmModal from "../DeleteConfirmModal";
import ProductMemos from "./ProductMemos";
import IngredientList from "./IngredientList";

interface DetailClientProps {
  // 서버에서 존재·소유를 확인한 제품 ID. 화면에 쓸 제품 정보는 아래에서 다시 조회한다.
  productId: string;
  ownerId: string;
}

type VerifiedState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "error" }
  | { status: "ready"; product: InterestProduct };

const linkButtonClass = "inline-flex min-h-11 items-center justify-center rounded border border-chartreuse-green-37 px-2 text-chartreuse-green-37 hover:bg-grey-94-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37 sm:px-4";
const disabledButtonClass = "min-h-11 rounded border border-grey-53 px-2 text-grey-39 opacity-60 sm:px-4";

function getDeleteErrorMessage(status: number) {
  if (status === 401) return "로그인이 필요해요.";
  if (status === 403) return "삭제 권한이 없어요. 계정 상태를 확인해 주세요.";
  if (status === 404) return "제품을 찾을 수 없어요. 목록을 확인해 주세요.";
  return "삭제하지 못했어요. 다시 시도해 주세요.";
}

export default function DetailClient({ productId, ownerId }: DetailClientProps) {
  const router = useRouter();

  // 소유자·제품 검증 상태
  const [authorized, setAuthorized] = useState(false);
  const [verified, setVerified] = useState<VerifiedState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // 화면 UI 상태
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // 삭제 요청 상태
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deleteRequest = useRef<AbortController | null>(null);
  const currentUser = useRef<string | null>(null);

  // Activity가 화면을 숨길 때 이전 검증 결과와 진행 중인 삭제 요청을 정리한다.
  useLayoutEffect(() => () => {
    setAuthorized(false);
    setVerified({ status: "loading" });
    setConfirming(false);
    currentUser.current = null;
    deleteRequest.current?.abort();
  }, []);

  // 로그인 사용자가 바뀌면 소유자를 다시 확인하고 제품을 재검증한다.
  useEffect(() => {
    let validation: AbortController | null = null;
    let lastUserId: string | null | undefined;

    function leaveToList() {
      router.replace("/mypage/favorites");
      router.refresh();
    }

    const { data: { subscription } } = createClient().auth.onAuthStateChange((event, session) => {
      const nextUserId = session?.user.id ?? null;
      if (event !== "INITIAL_SESSION" && nextUserId === lastUserId) return;

      lastUserId = nextUserId;
      currentUser.current = nextUserId;
      const matches = nextUserId === ownerId;
      validation?.abort();
      setAuthorized(matches);
      setVerified({ status: "loading" });

      // 다른 사용자이거나 로그아웃했으면 삭제 요청을 취소하고 목록으로 보낸다.
      if (!matches) {
        setConfirming(false);
        deleteRequest.current?.abort();
        leaveToList();
        return;
      }

      const controller = new AbortController();
      validation = controller;

      void (async () => {
        try {
          // 서버에서 확인한 제품이 아직 현재 사용자의 것인지 다시 조회하고, 화면에 쓸 제품 정보도 함께 받는다.
          const detailUrl = `/api/interest/list/detail?id=${encodeURIComponent(productId)}`;
          const response = await fetch(detailUrl, {
            cache: "no-store",
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;

          if (response.status === 401) {
            setAuthorized(false);
            leaveToList();
            return;
          }

          // 삭제됐거나 다른 사용자의 제품이면 404, 잘못된 ID면 400이므로 모두 찾을 수 없음으로 표시한다.
          if (response.status === 404 || response.status === 400) {
            setVerified({ status: "missing" });
            return;
          }

          if (!response.ok) {
            setVerified({ status: "error" });
            return;
          }

          const current: InterestProduct = await response.json();
          if (controller.signal.aborted) return;

          setVerified({ status: "ready", product: current });
        } catch {
          if (!controller.signal.aborted) setVerified({ status: "error" });
        }
      })();
    });

    return () => {
      validation?.abort();
      deleteRequest.current?.abort();
      currentUser.current = null;
      subscription.unsubscribe();
    };
  }, [ownerId, productId, router, attempt]);

  function openDeleteConfirmation() {
    if (currentUser.current === ownerId && !deleteRequest.current) setConfirming(true);
  }

  async function removeProduct() {
    // 확인 모달, 중복 요청, 소유자, 검증 상태를 모두 통과해야 삭제한다.
    const isOwner = currentUser.current === ownerId && authorized;
    const isVerifiedProduct = verified.status === "ready" && verified.product.id === productId;
    if (!confirming || deleteRequest.current || !isOwner || !isVerifiedProduct) return;

    const controller = new AbortController();
    deleteRequest.current = controller;
    setDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch("/api/interest/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productId }),
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      if (response.ok) {
        rememberDeletedProduct(ownerId);
        router.replace("/mypage/favorites");
        // 이전에 방문한 서버 조회 화면(제품 비교 등)에 삭제한 제품이 남지 않도록 라우터 캐시를 무효화한다.
        router.refresh();
      } else {
        setDeleteError(getDeleteErrorMessage(response.status));
      }
    } catch {
      if (!controller.signal.aborted) setDeleteError("연결을 확인하고 다시 시도해 주세요.");
    } finally {
      if (deleteRequest.current === controller) {
        deleteRequest.current = null;
        setDeleting(false);
        setConfirming(false);
      }
    }
  }

  if (!authorized || verified.status === "loading") {
    return <PageLoading message="제품을 확인하고 있어요." />;
  }

  if (verified.status === "missing") {
    return (
      <main className="w-full flex-1 p-10 text-center">
        <p>제품을 찾을 수 없어요.</p>
        <Link href="/mypage/favorites" className="mt-4 inline-block text-chartreuse-green-37 underline">
          관심 제품 목록으로
        </Link>
      </main>
    );
  }

  if (verified.status === "error") {
    return (
      <main className="w-full flex-1 p-10 text-center">
        <p role="alert">제품을 확인하지 못했어요.</p>
        <button
          type="button"
          className="mt-4 text-chartreuse-green-37 underline"
          onClick={() => setAttempt((value) => value + 1)}
        >
          다시 시도하기
        </button>
      </main>
    );
  }

  const product = verified.product;
  const ingredients = parseIngredients(product.ingredient_list);
  const hasIngredients = !!product.ingredient_list?.trim();
  const categoryIcon = product.category === "화장품" ? "/images/water-drop.svg" : "/images/empty-home.svg";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <Link href="/mypage/favorites" className="inline-flex items-center gap-2 font-semibold text-chartreuse-green-37">
        <LuArrowLeft aria-hidden="true" />
        관심 제품 목록으로
      </Link>

      <section className="mt-5 rounded-lg border border-chartreuse-green-86 bg-white p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1 rounded border border-chartreuse-green-86 px-2 py-1 text-xs font-semibold">
              <Image src={categoryIcon} alt="" width={16} height={16} />
              {product.category}
            </p>
            <h1 className="mt-3 break-keep [overflow-wrap:anywhere] text-2xl font-bold text-grey-17">
              {product.product_name}
            </h1>
            <p className="mt-3 text-sm text-grey-39">
              {formatRegistrationDate(product.created_at)} · 성분 {ingredients.length}개
            </p>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 text-sm font-semibold sm:flex sm:w-auto">
            {hasIngredients ? (
              <Link href={`/comparison?interestId=${encodeURIComponent(product.id)}`} className={linkButtonClass}>
                새 제품과 비교
              </Link>
            ) : (
              <button type="button" disabled className={disabledButtonClass}>
                새 제품과 비교
              </button>
            )}

            {hasIngredients ? (
              <Link href={`/analysis?interestId=${encodeURIComponent(product.id)}`} className={linkButtonClass}>
                분석 화면에서 보기
              </Link>
            ) : (
              <button type="button" disabled className={disabledButtonClass}>
                성분 정보 없음
              </button>
            )}

            <button
              type="button"
              disabled={deleting}
              onClick={openDeleteConfirmation}
              className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded border border-red-51 px-4 text-red-51 enabled:hover:bg-red-51 enabled:hover:text-white enabled:active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-51 disabled:opacity-50 sm:col-span-1"
            >
              <LuTrash2 aria-hidden="true" />
              {deleting ? "삭제 중..." : "삭제"}
            </button>
          </div>
        </div>

        {deleteError && <p role="alert" className="mt-4 text-sm text-red-51">{deleteError}</p>}

        <IngredientList
          ingredients={ingredients}
          expanded={expanded}
          onToggle={() => setExpanded((value) => !value)}
        />
      </section>

      {confirming && (
        <DeleteConfirmModal
          productName={product.product_name}
          busy={deleting}
          onCancel={() => setConfirming(false)}
          onConfirm={() => void removeProduct()}
        />
      )}

      <ProductMemos
        key={`${ownerId}:${product.id}:${product.ingredient_list ?? ""}`}
        ownerId={ownerId}
        productId={product.id}
        ingredientList={product.ingredient_list}
      />
    </main>
  );
}

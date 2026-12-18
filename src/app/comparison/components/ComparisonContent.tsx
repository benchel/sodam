
"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { isValidInterestId } from "@/utils/interest";
// [수정] 메모 로딩·오류 안내 아이콘(FiLoader, FiAlertCircle) 추가
import { FiAlertCircle, FiCheck, FiChevronDown, FiChevronUp, FiLoader } from "react-icons/fi";
import styles from "../page.module.css";
import ComparisonNotice from "./ComparisonNotice";
import IngredientChip from "./IngredientChip";
import MemoPanel from "./MemoPanel";
import ComparisonSummary from "./ComparisonSummary";
import { UNVERIFIED_INGREDIENTS } from "../data/mockData";
import { parseIngredients, compareIngredients } from "../utils/compareIngredients";
import { useUser } from "@/utils/user/AuthProvider";
import { getItem } from "@/utils/sessionController";
import PageLoading from "@/app/components/PageLoading";
import LoginRequired from "@/app/components/LoginRequired";

import type { Product, InputMode } from "../types";
import type { IngredientMemo as ApiIngredientMemo } from "@/types/ingredient";
import type { InterestProduct } from "@/types/interest";
import type { Product as AnalyzedProduct } from "@/types/product";


const COMMON_PREVIEW_COUNT = 6; // 공통 성분을 처음에 보여줄 개수 (나머지는 "더보기")


export default function ComparisonContent() {

  const { user, loading: authLoading } = useUser();
  const userId = user?.id ?? null;
  const interestId = useSearchParams().get("interestId");
  const requestKey = JSON.stringify([userId, interestId]);
  const lastInterestId = useRef<string | null | undefined>(undefined);
  const [readyOwner, setReadyOwner] = useState<string | null>(null);
  const lastOwner = useRef<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  const [savedProducts, setSavedProducts] = useState<InterestProduct[]>([]);
  const [memos, setMemos] = useState<ApiIngredientMemo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMemoLoading, setIsMemoLoading] = useState<boolean>(true);
  const [memoError, setMemoError] = useState<string>("");
  const [analyzedProduct, setAnalyzedProduct] = useState<AnalyzedProduct | null>(null)

  const [error, setError] = useState<string>("");
  const [inputMode, setInputMode] = useState<InputMode>("select");
  const labelA = interestId === null ? "방금 분석한 제품" : "관심 제품";
  const labelB = inputMode === "select" ? "저장한 제품" : "직접 입력한 제품";
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [manualName, setManualName] = useState<string>("");
  const [manualIngredients, setManualIngredients] = useState<string>("");
  const [isCommonExpanded, setIsCommonExpanded] = useState<boolean>(false);
  const [openMemoIngredient, setOpenMemoIngredient] = useState<string | null>(null);
  const [isOnlyAExpanded, setIsOnlyAExpanded] = useState<boolean>(false);
  const [isOnlyBExpanded, setIsOnlyBExpanded] = useState<boolean>(false);

  useLayoutEffect(() => () => { setReadyOwner(null); }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!userId) { lastOwner.current = null; return; }
    const controller = new AbortController();
    const load = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      const changedOwner = lastOwner.current !== userId;
      const changedInterest = lastInterestId.current !== interestId;
      lastOwner.current = userId;
      lastInterestId.current = interestId;
      if (changedOwner) {
        setSavedProducts([]); setAnalyzedProduct(null); setSelectedProductId("");
        setInputMode(interestId === null ? "select" : "manual"); setManualName(""); setManualIngredients("");
        setIsCommonExpanded(false); setIsOnlyAExpanded(false); setIsOnlyBExpanded(false); setOpenMemoIngredient(null);
      }
      if (!changedOwner && changedInterest) {
        setInputMode(interestId === null ? "select" : "manual");
        setSelectedProductId(""); setManualName(""); setManualIngredients("");
      }
      setUnauthorized(false); setError(""); setIsLoading(true);
      try {
        if (interestId !== null && !isValidInterestId(interestId)) {
          setAnalyzedProduct(null); setSavedProducts([]);
          setError("올바르지 않은 관심 제품 정보예요.");
          return;
        }
        const stored = interestId === null && getItem("productOwner") === userId ? getItem("product") : null;
        setAnalyzedProduct(stored);
        const response = await fetch("/api/interest/list", { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) { setUnauthorized(true); setAnalyzedProduct(null); setSavedProducts([]); return; }
        if (!response.ok) {
          setSavedProducts([]);
          setError(interestId === null ? "관심 제품을 불러오지 못했습니다." : "서버에서 관심 제품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
          return;
        }
        const products: InterestProduct[] = await response.json();
        if (controller.signal.aborted) return;
        setSavedProducts(products);
        if (interestId !== null) {
          const product = products.find((item) => item.id === interestId);
          if (!product || !product.ingredient_list?.trim()) {
            setAnalyzedProduct(null);
            setError("관심 제품을 찾을 수 없거나 성분 정보가 없어요.");
          } else {
            setAnalyzedProduct({ name: product.product_name, ingredients: product.ingredient_list });
          }
        }
        setSelectedProductId((id) => id && !products.some((item) => item.id === id) ? "" : id);
      } catch {
        if (controller.signal.aborted) return;
        setSavedProducts([]);
        setError(interestId === null ? "관심 제품을 불러오지 못했습니다." : "연결을 확인하고 다시 시도해 주세요.");
      } finally {
        if (!controller.signal.aborted) { setIsLoading(false); setReadyOwner(requestKey); }
      }
    };
    void load();
    return () => controller.abort();
  }, [authLoading, userId, interestId, requestKey]);

  useEffect(() => {
    const fetchMemos = async () => {

      setIsMemoLoading(true);
      setMemoError("");


      try {
        const response = await fetch("/api/ingredient/list");

        if (!response.ok) {
          throw new Error("성분 메모를 불러오지 못했습니다.");
        }

        const data: ApiIngredientMemo[] = await response.json();

        setMemos(data);

      } catch (error) {
        console.error("성분 메모 조회 실패:", error);
        setMemoError('성분 메모를 불러오지 못했습니다.');
      } finally{
        setIsMemoLoading(false);
      }
    };

    fetchMemos();

  }, []);

  // 비교할 B 제품 (목록에서 고르거나, 직접 입력하거나)
  const compareProduct: Product = useMemo(() => {
    if (inputMode === "manual") {
      return {
        id: "",
        name: manualName.trim() || "직접 입력한 제품",
        category: "",
        ingredients: parseIngredients(manualIngredients),
      };
    }
    const selectedProduct =  savedProducts.find((product) => product.id === selectedProductId);
    if(!selectedProduct){
      return {
        id: "",
        name: "",
        category: "",
        ingredients:[]
      }
    }
    return {
      id: selectedProduct.id,
      name: selectedProduct.product_name,
      category: selectedProduct.category,
      ingredients: parseIngredients(selectedProduct.ingredient_list ?? ""),
    };
    }, [inputMode, selectedProductId, manualName, manualIngredients, savedProducts]);

  const result = useMemo(
    () => compareIngredients(parseIngredients(analyzedProduct?.ingredients ?? ''), compareProduct.ingredients),
    [analyzedProduct, compareProduct],
  );

  const ingredientsA = parseIngredients(analyzedProduct?.ingredients ?? "");
  const ingredientsB = compareProduct.ingredients;

  const hasCompareTarget = ingredientsA.length > 0 && ingredientsB.length > 0;

  const visibleCommon = isCommonExpanded ? result.common : result.common.slice(0, COMMON_PREVIEW_COUNT);
  const hiddenCommonCount = result.common.length - COMMON_PREVIEW_COUNT;

  const visibleOnlyA = isOnlyAExpanded ? result.onlyA : result.onlyA.slice(0, COMMON_PREVIEW_COUNT);
  const hiddenOnlyACount = result.onlyA.length - COMMON_PREVIEW_COUNT;

  const visibleOnlyB = isOnlyBExpanded ? result.onlyB : result.onlyB.slice(0, COMMON_PREVIEW_COUNT);
  const hiddenOnlyBCount = result.onlyB.length - COMMON_PREVIEW_COUNT;

  const handleProductChange = (id: string) => {
    setSelectedProductId(id);
    setIsCommonExpanded(false);
    setIsOnlyAExpanded(false);
    setIsOnlyBExpanded(false);
    setOpenMemoIngredient(null);
  };

  const handleModeChange = (mode: InputMode) => {
    setInputMode(mode);
    setIsCommonExpanded(false);
    setOpenMemoIngredient(null);
  };

  const toggleMemo = (ingredient: string) => {
    setOpenMemoIngredient((prev) => (prev === ingredient ? null : ingredient));
  };

  const getIngredientMemos = (ingredient: string): ApiIngredientMemo[] => {
    return memos.filter((memo) => memo.ingredient_name === ingredient);
  };

  /** 성분 칩 목록 + (열려 있으면) 그 아래 메모 목록 */
  const renderChips = (ingredients: string[], isCommon: boolean) => {
    const memoTarget = openMemoIngredient && ingredients.includes(openMemoIngredient) ? openMemoIngredient : null;

    return (
      <>
        <div className={styles.chipList}>
          {ingredients.map((name) => (
            <IngredientChip
              key={name}
              name={name}
              isCommon={isCommon}
              memoCount={getIngredientMemos(name).length}
              isMemoOpen={openMemoIngredient === name}
              unverifiedReason={UNVERIFIED_INGREDIENTS[name]}
              onMemoClick={() => toggleMemo(name)}
            />
          ))}
        </div>
        {memoTarget && <MemoPanel ingredient={memoTarget} memos={getIngredientMemos(memoTarget)} />}
      </>
    );
  };

  if (!authLoading && (!userId || unauthorized)) return <LoginRequired />;
  if (authLoading || readyOwner !== requestKey) return <PageLoading message="비교 정보를 확인하고 있어요." />;

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        {/* 페이지 타이틀 */}
        <div className={styles.pageHead}>
          <h1 className={styles.pageTitle}>제품 성분 비교</h1>
          <p className={styles.pageDesc}>두 제품의 전성분 표기를 비교해 공통 성분과 차이를 보여 드려요.</p>
        </div>

        {/* ===================== 비교할 두 제품 ===================== */}
        {error && <p role="alert" className="text-red-51">{error}</p>}
        <div className={styles.productGrid}>
          {/* A: 방금 분석한 제품 */}
          <section className={`${styles.card} ${styles.productCard}`}>
            <p className={styles.productLabel}>
              <span className={`${styles.letterBadge} ${styles.letterBadgeA}`}>A</span>
              {labelA}
            </p>
            <p className={styles.productName}>{analyzedProduct?.name ?? (interestId === null ? "분석한 제품이 없어요." : "관심 제품을 불러오지 못했어요.")}</p>
          </section>

          {/* B: 저장한 제품 / 직접 입력 */}
          <section className={`${styles.card} ${styles.productCard}`}>
            <p className={styles.productLabel}>
              <span className={`${styles.letterBadge} ${styles.letterBadgeB}`}>B</span>
              {labelB}
            </p>

            {inputMode === "select" ? (
              <>
                <div className={styles.selectBox}>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductChange(e.target.value)}
                    className={styles.select}
                    aria-label="비교할 저장 제품 선택"
                  >
                    <option value="">
                      {isLoading ? "저장한 제품을 불러오는 중..." : "비교할 제품을 선택해 주세요."}
                    </option>

                    {savedProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.product_name} ({product.category})
                      </option>
                    ))}
                  </select>
                  <FiChevronDown size={16} className={styles.selectIcon} aria-hidden />
                </div>
                <button type="button" className={styles.textButton} onClick={() => handleModeChange("manual")}>
                  목록에 없는 예전 제품 직접 입력하기
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="제품 이름 (선택)"
                  className={styles.textInput}
                  aria-label="직접 입력할 제품 이름"
                />
                <textarea
                  value={manualIngredients}
                  onChange={(e) => {
                    setManualIngredients(e.target.value);
                    setOpenMemoIngredient(null);
                  }}
                  placeholder={"전성분을 쉼표(,)나 줄바꿈으로 구분해 입력해 주세요.\n예) 정제수, 글리세린, 판테놀"}
                  className={styles.textarea}
                  rows={4}
                  aria-label="직접 입력할 전성분"
                />
                <button type="button" className={styles.textButton} onClick={() => handleModeChange("select")}>
                  저장한 제품에서 고르기
                </button>
              </>
            )}
          </section>
        </div>

        {/* ===================== 비교 결과 ===================== */}
        <h2 className={styles.sectionHeading}>비교 결과</h2>

        {/* [수정] 성분 메모 로딩 안내: 스피너 + 문구 */}
        {isMemoLoading && (
          <p role="status" className={`${styles.memoStatus} ${styles.memoStatusLoading}`}>
            <FiLoader size={14} className={styles.memoSpinner} aria-hidden />
            성분 메모를 불러오는 중이에요.
          </p>
        )}

        {/* [수정] 성분 메모 오류 안내: 비교 기능은 계속 쓸 수 있다는 보조 문구 포함 */}
        {memoError && (
          <div role="alert" className={`${styles.memoStatus} ${styles.memoStatusError}`}>
            <FiAlertCircle size={15} className={styles.memoStatusIcon} aria-hidden />
            <div>
              <p className={styles.memoStatusTitle}>성분 메모를 불러오지 못했어요.</p>
              <p className={styles.memoStatusDesc}>제품 비교는 계속 이용할 수 있어요.</p>
            </div>
          </div>
        )}


        {!hasCompareTarget ? (
          <div className={`${styles.card} ${styles.emptyResult}`}>비교할 제품의 전성분을 입력하면 결과가 나와요.</div>
        ) : (
          <>
            {/* 요약 + 차트 */}
            <ComparisonSummary result={result} labelA={labelA} labelB={labelB} />

            {/* 성분 3단 비교 */}
            <div className={styles.resultGrid}>
              {/* 공통 성분 */}
              <section className={`${styles.card} ${styles.resultCard} ${styles.resultCardCommon}`}>
                <div className={`${styles.resultHead} ${styles.resultHeadCommon}`}>
                  <div className={styles.resultTitleRow}>
                    <span className={styles.checkBox}>
                      <FiCheck size={13} aria-hidden />
                    </span>
                    <h3 className={styles.resultTitle}>공통 성분</h3>
                  </div>
                  <p className={`${styles.resultCount} ${styles.resultCountCommon}`}>
                    {result.common.length}
                    <span className={styles.resultUnit}>개</span>
                  </p>
                </div>
                <p className={styles.resultDesc}>두 제품의 전성분에 모두 표기된 성분</p>

                {result.common.length === 0 ? (
                  <p className={styles.emptyText}>공통 성분이 없어요.</p>
                ) : (
                  renderChips(visibleCommon, true)
                )}

                {hiddenCommonCount > 0 && (
                  <button
                    type="button"
                    className={styles.moreButton}
                    onClick={() => setIsCommonExpanded((prev) => !prev)}
                    aria-expanded={isCommonExpanded}
                  >
                    {isCommonExpanded ? (
                      <>
                        접기 <FiChevronUp size={13} aria-hidden />
                      </>
                    ) : (
                      <>
                        더보기 ( +{hiddenCommonCount} ) <FiChevronDown size={13} aria-hidden />
                      </>
                    )}
                  </button>
                )}
              </section>

              {/* A에만 있는 성분 */}
              <section className={`${styles.card} ${styles.resultCard} ${styles.resultCardA}`}>
                <div className={`${styles.resultHead} ${styles.resultHeadA}`}>
                  <div className={styles.resultTitleRow}>
                    <span className={`${styles.letterBadge} ${styles.letterBadgeA}`}>A</span>
                    <h3 className={styles.resultTitle}>‘{analyzedProduct?.name ?? "A 제품"}’에만 표기된 성분</h3>
                  </div>
                  <p className={styles.resultCount}>
                    {result.onlyA.length}
                    <span className={styles.resultUnit}>개</span>
                  </p>
                </div>
                <p className={styles.resultDesc}>{labelA}</p>
                {result.onlyA.length === 0 ? (<p className={styles.emptyText}>이 제품에만 있는 성분이 없어요.</p>) : (renderChips(visibleOnlyA, false))}
                {hiddenOnlyACount > 0 && (
                  <button
                    type="button"
                    className={styles.moreButton}
                    onClick={() => setIsOnlyAExpanded((prev) => !prev)}
                    aria-expanded={isOnlyAExpanded}
                  >
                    {isOnlyAExpanded ? (
                      <>
                        접기 <FiChevronUp size={13} aria-hidden />
                      </>
                    ) : (
                      <>
                        더보기 ( +{hiddenOnlyACount} ) <FiChevronDown size={13} aria-hidden />
                      </>
                    )}
                  </button>
                )}
              </section>

              {/* B에만 있는 성분 */}
              <section className={`${styles.card} ${styles.resultCard} ${styles.resultCardB}`}>
                <div className={`${styles.resultHead} ${styles.resultHeadB}`}>
                  <div className={styles.resultTitleRow}>
                    <span className={`${styles.letterBadge} ${styles.letterBadgeB}`}>B</span>
                    <h3 className={styles.resultTitle}>‘{compareProduct.name}’에만 표기된 성분</h3>
                  </div>
                  <p className={styles.resultCount}>
                    {result.onlyB.length}
                    <span className={styles.resultUnit}>개</span>
                  </p>
                </div>
                <p className={styles.resultDesc}>{labelB}</p>
                {result.onlyB.length === 0 ? (
                  <p className={styles.emptyText}>이 제품에만 있는 성분이 없어요.</p>
                ) : (
                  renderChips(visibleOnlyB, false)
                )}
                {hiddenOnlyBCount > 0 && (
                  <button
                    type="button"
                    className={styles.moreButton}
                    onClick={() => setIsOnlyBExpanded((prev) => !prev)}
                    aria-expanded={isOnlyBExpanded}
                  >
                    {isOnlyBExpanded ? (
                      <>
                        접기 <FiChevronUp size={13} aria-hidden />
                      </>
                    ) : (
                      <>
                        더보기 ( +{hiddenOnlyBCount} ) <FiChevronDown size={13} aria-hidden />
                      </>
                    )}
                  </button>
                )}
              </section>
            </div>
          </>
        )}

        {/* 안내 문구 */}
        <ComparisonNotice />
      </div>
    </main>
  );
}

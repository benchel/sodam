"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FiAlertCircle, FiCheck, FiChevronDown, FiLoader } from "react-icons/fi";
import styles from "../page.module.css";
import ComparisonNotice from "./ComparisonNotice";
import IngredientChip from "./IngredientChip";
import MemoPanel from "./MemoPanel";
import ComparisonSummary from "./ComparisonSummary";
import ExpandableChips from "./ExpandableChips";
import { UNVERIFIED_INGREDIENTS } from "../data/mockData";
import { parseIngredients, compareIngredients } from "../utils/compareIngredients";
import PageLoading from "@/app/components/PageLoading";
import LoginRequired from "@/app/components/LoginRequired";

import type { Product, InputMode } from "../types";
import type { IngredientMemo as ApiIngredientMemo } from "@/types/ingredient";
import type { InterestProduct } from "@/types/interest";

// 분석 제품 타입
import type { Product as AnalyzedProduct } from "@/types/product";

// 외부 저장소 함수 (Custom Hook 분리 전 상태)
function getSnapshot() {
  return sessionStorage.getItem("product");
}

function getServerSnapshot() {
  return null;
}

function subscribe(callback: () => void) {
  addEventListener("storage", callback);
  return () => {
    removeEventListener("storage", callback);
  };
}

function getOwnerSnapshot() {
  return sessionStorage.getItem("productOwner");
}

// 서버에서 전달받는 사용자 ID
interface Props {
  userId: string;
}

export default function ComparisonContent({ userId }: Props) {
  // 분석 제품 및 소유자 조회
  const productSnapshot = useSyncExternalStore(
    subscribe, getSnapshot, getServerSnapshot
  );
  const ownerSnapshot = useSyncExternalStore(
    subscribe, getOwnerSnapshot, getServerSnapshot
  );

  const parsedProduct = useMemo(() => {
    try {
      return productSnapshot ? JSON.parse(productSnapshot) : null;
    } catch {
      return null;
    }
  }, [productSnapshot]);

  // 기존 소유자 조회 로직
  const parsedOwner = ownerSnapshot ? JSON.parse(ownerSnapshot) : null;
  const isSameOwner = userId === parsedOwner;
  const analyzedProduct: AnalyzedProduct | null =
    isSameOwner ? parsedProduct : null;

  const [readyOwner, setReadyOwner] = useState<string | null>(null);
  const lastOwner = useRef<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  const [savedProducts, setSavedProducts] = useState<InterestProduct[]>([]);
  const [memos, setMemos] = useState<ApiIngredientMemo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMemoLoading, setIsMemoLoading] = useState<boolean>(true);
  const [memoError, setMemoError] = useState<string>("");

  const [error, setError] = useState<string>("");
  const [inputMode, setInputMode] = useState<InputMode>("select");
  const labelA = interestId === null ? "방금 분석한 제품" : "관심 제품";
  const labelB = inputMode === "select" ? "저장한 제품" : "직접 입력한 제품";
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [manualName, setManualName] = useState<string>("");
  const [manualIngredients, setManualIngredients] = useState<string>("");
  const [openMemoIngredient, setOpenMemoIngredient] = useState<string | null>(null);
  useLayoutEffect(() => () => { setReadyOwner(null); }, []);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      await Promise.resolve();
      if (controller.signal.aborted) return;
      const changedOwner = lastOwner.current !== userId;
      const changedInterest = lastInterestId.current !== interestId;
      lastOwner.current = userId;
      lastInterestId.current = interestId;
      if (changedOwner) {
        setSavedProducts([]);
        setSelectedProductId("");
        setInputMode("select");
        setManualName("");
        setManualIngredients("");
        setOpenMemoIngredient(null);
      }
      if (!changedOwner && changedInterest) {
        setInputMode(interestId === null ? "select" : "manual");
        setSelectedProductId(""); setManualName(""); setManualIngredients("");
      }
      setUnauthorized(false); setError(""); setIsLoading(true);
      try {
        
        const response = await fetch("/api/interest/list", { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) { setUnauthorized(true); setSavedProducts([]); return; }
        if (!response.ok) throw new Error("load failed");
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
  }, [userId]);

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
  const resetKey = `${inputMode}:${selectedProductId}`;

  const handleProductChange = (id: string) => {
    setSelectedProductId(id);
    setOpenMemoIngredient(null);
  };

  const handleModeChange = (mode: InputMode) => {
    setInputMode(mode);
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

  if (unauthorized) return <LoginRequired />;
  if (readyOwner !== userId) return <PageLoading message="비교 정보를 확인하고 있어요." />;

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
                  <ExpandableChips
                    key={`common-${resetKey}`}
                    items={result.common}
                    renderChips={(ingredients) => renderChips(ingredients, true)}
                  />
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
                <p className={styles.resultDesc}>방금 분석한 제품</p>
                {result.onlyA.length === 0 ? (
                  <p className={styles.emptyText}>
                    이 제품에만 있는 성분이 없어요.
                  </p>
                ) : (
                  <ExpandableChips
                    key={`a-${resetKey}`}
                    items={result.onlyA}
                    renderChips={(ingredients) => renderChips(ingredients, false)}
                  />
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
                  <p className={styles.emptyText}>
                    이 제품에만 있는 성분이 없어요.
                  </p>
                ) : (
                  <ExpandableChips
                    key={`b-${resetKey}`}
                    items={result.onlyB}
                    renderChips={(ingredients) => renderChips(ingredients, false)}
                  />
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

"use client";

import styles from "../page.module.css";
import { Fragment, useMemo } from "react";
import { UNVERIFIED_INGREDIENTS } from "../data/mockData";
import { useBaseProduct } from "../hooks/useBaseProduct";
import { useCompareProduct } from "../hooks/useCompareProduct";
import { useIngredientMemos } from "../hooks/useIngredientMemos";
import { compareIngredients, parseIngredients } from "../utils/compareIngredients";
import AnalyzedProductCard from "./AnalyzedProductCard";
import CompareProductCard from "./CompareProductCard";
import ComparisonNotice from "./ComparisonNotice";
import ComparisonResult from "./ComparisonResult";
import IngredientChip from "./IngredientChip";
import MemoPanel from "./MemoPanel";

import type { ComparisonContentProps, InputMode } from "../types";

export default function ComparisonContent({ userId, savedProducts, memos, error, memoError, initialProductId }: ComparisonContentProps) {

  // 제품 A 상태 및 기준 제품 관리
  const {
    productNameA,
    productIngredientsA,
    selectedProductId: selectedProductIdA,
    isSelectingProduct,
    handleResetProductA,
    handleSelectProductA,
    handleOpenProductSelect,
    handleCloseProductSelect,
  } = useBaseProduct(userId, savedProducts, initialProductId);

  // 제품 B 상태 및 비교 제품 관리
  const {
    inputMode,
    setInputMode,
    selectedProductId,
    setSelectedProductId,
    manualName,
    setManualName,
    manualIngredients,
    setManualIngredients,
    compareProduct } = useCompareProduct(savedProducts);

  //memo
  const {openMemoIngredient, setOpenMemoIngredient, toggleMemo, getIngredientMemos} = useIngredientMemos(memos);

  // 제품 A의 성분이 변경될 때만 파싱하고 기존 계산 결과 재사용
  const ingredientsA = useMemo(
    () => parseIngredients(productIngredientsA),
    [productIngredientsA]);
  const ingredientsB = compareProduct.ingredients;

  const result = useMemo(
    () => compareIngredients(ingredientsA, ingredientsB),
    [ingredientsA, ingredientsB]
  );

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

  /** 성분 칩 목록 + (열려 있으면) 선택한 성분 바로 아래 메모 목록 */
  const renderChips = (ingredients: string[], isCommon: boolean) => {
    return (
      <div className={styles.chipList}>
        {ingredients.map((name) => {
          // 성분별 메모 검색 결과 재사용
          const ingredientMemos = getIngredientMemos(name);
          return(
            <Fragment key={name}>
              <IngredientChip
                name={name}
                isCommon={isCommon}
                memoCount={ingredientMemos.length}
                isMemoOpen={openMemoIngredient === name}
                unverifiedReason={UNVERIFIED_INGREDIENTS[name]}
                onMemoClick={() => toggleMemo(name)}
              />
              {openMemoIngredient === name && <MemoPanel ingredient={name} memos={ingredientMemos} />}
            </Fragment>
          )
        })}
      </div>
    );
  };

  // 직접 입력한 성분 변경 처리
  const handleManualIngredientsChange = (ingredients: string) => {
    setManualIngredients(ingredients);
    setOpenMemoIngredient(null);
  };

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
          {/* A: 알아보고 싶은 제품 */}
          <AnalyzedProductCard
            productName={productNameA}
            savedProducts={savedProducts}
            selectedProductId={selectedProductIdA}
            isSelectingProduct={isSelectingProduct}
            handleResetProductA={handleResetProductA}
            handleSelectProductA={handleSelectProductA}
            handleOpenProductSelect={handleOpenProductSelect}
            handleCloseProductSelect={handleCloseProductSelect}
          />

          {/* B: 저장한 제품 / 직접 입력 */}
          <CompareProductCard
            inputMode={inputMode}
            savedProducts={savedProducts}
            selectedProductId={selectedProductId}
            manualName={manualName}
            manualIngredients={manualIngredients}
            handleProductChange={handleProductChange}
            handleModeChange={handleModeChange}
            setManualName={setManualName}
            handleManualIngredientsChange={handleManualIngredientsChange}
          ></CompareProductCard>
        </div>

        {/* 비교 결과 */}
        <ComparisonResult
          memoError={memoError}
          hasCompareTarget={hasCompareTarget}
          resetKey={resetKey}
          result={result}
          productNameA={productNameA}
          productNameB={compareProduct.name}
          renderChips={renderChips}
        />

        {/* 안내 문구 */}
        <ComparisonNotice />
      </div>
    </main>
  );
}

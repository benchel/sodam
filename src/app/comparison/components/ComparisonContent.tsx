"use client";

import styles from "../page.module.css";
import { Fragment, useMemo, useState } from "react";
import { UNVERIFIED_INGREDIENTS } from "../data/mockData";
import { useAnalyzedProduct } from "../hooks/useAnalyzedProduct";
import { useCompareProduct } from "../hooks/useCompareProduct";
import { compareIngredients, parseIngredients } from "../utils/compareIngredients";
import AnalyzedProductCard from "./AnalyzedProductCard";
import ComparisonNotice from "./ComparisonNotice";
import IngredientChip from "./IngredientChip";
import MemoPanel from "./MemoPanel";
import CompareProductCard from "./CompareProductCard";
import ComparisonResult from "./ComparisonResult";

import type { IngredientMemo as ApiIngredientMemo } from "@/types/ingredient";
import type { ComparisonContentProps, InputMode } from "../types";

export default function ComparisonContent({ userId, savedProducts, memos, error, memoError, initialProductId }: ComparisonContentProps) {
  const analyzedProduct = useAnalyzedProduct(userId);
  // 제품 B 상태 및 비교 제품 관리
  const { inputMode, setInputMode, selectedProductId, setSelectedProductId, manualName, setManualName, manualIngredients, setManualIngredients, compareProduct } = useCompareProduct(savedProducts, initialProductId);
  const [openMemoIngredient, setOpenMemoIngredient] = useState<string | null>(null);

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
    // 성분명 내 일반·특수 공백을 제거하여 메모 조회 오류 방지
    const key = ingredient.replace(/\s/g, "");
    return memos.filter((memo) => memo.ingredient_name.replace(/\s/g, "") === key);
  };

  /** 성분 칩 목록 + (열려 있으면) 선택한 성분 바로 아래 메모 목록 */
  const renderChips = (ingredients: string[], isCommon: boolean) => {
    return (
      <div className={styles.chipList}>
        {ingredients.map((name) => (
          <Fragment key={name}>
            <IngredientChip
              name={name}
              isCommon={isCommon}
              memoCount={getIngredientMemos(name).length}
              isMemoOpen={openMemoIngredient === name}
              unverifiedReason={UNVERIFIED_INGREDIENTS[name]}
              onMemoClick={() => toggleMemo(name)}
            />
            {openMemoIngredient === name && <MemoPanel ingredient={name} memos={getIngredientMemos(name)} />}
          </Fragment>
        ))}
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
          {/* A: 방금 분석한 제품 */}
          <AnalyzedProductCard productName={analyzedProduct?.name ?? null}></AnalyzedProductCard>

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
          inputMode={inputMode}
          resetKey={resetKey}
          result={result}
          productNameA={analyzedProduct?.name ?? null}
          productNameB={compareProduct.name}
          renderChips={renderChips}
        />

        {/* 안내 문구 */}
        <ComparisonNotice />
      </div>
    </main>
  );
}

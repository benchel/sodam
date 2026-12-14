
"use client";

import { useMemo, useState } from "react";
import { FiCheck, FiFileText, FiHelpCircle, FiInfo, FiChevronDown, FiChevronUp } from "react-icons/fi";
import styles from "../page.module.css";



/* ------------------------------------------------------------------
 * 타입 정의
 * ------------------------------------------------------------------ */
interface Product {
  id: number;
  name: string;
  category: string;
  ingredients: string[];
}

interface IngredientMemo {
  id: number;
  content: string;
  productName: string;
  createdAt: string;
}

type InputMode = "select" | "manual";

/* ------------------------------------------------------------------
 * 임시 데이터 (나중에 Supabase 연동 시 교체)
 * ------------------------------------------------------------------ */
// A. 방금 분석한 제품 (나중에는 성분 분석 페이지에서 넘겨받음)
const ANALYZED_PRODUCT: Product = {
  id: 100,
  name: "데일리 수분 토너 (리뉴얼)",
  category: "화장품",
  ingredients: [
    "정제수",
    "글리세린",
    "부틸렌글라이콜",
    "판테놀",
    "1,2-헥산다이올",
    "소듐하이알루로네이트",
    "나이아신아마이드",
    "카멜리아시넨시스잎추출물",
    "향료",
    "알란토인",
    "베타인",
    "에틸헥실글리세린",
  ],
};

// B. 내가 저장한 제품 목록
const SAVED_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "수분 진정 토너",
    category: "화장품",
    ingredients: [
      "정제수",
      "글리세린",
      "부틸렌글라이콜",
      "판테놀",
      "마데카소사이드",
      "1,2-헥산다이올",
      "소듐하이알루로네이트",
      "알란토인",
      "베타인",
      "에틸헥실글리세린",
      "다이소듐이디티에이",
    ],
  },
  {
    id: 2,
    name: "데일리 장벽 크림",
    category: "화장품",
    ingredients: ["정제수", "글리세린", "세라마이드엔피", "판테놀", "스쿠알란", "부틸렌글라이콜", "1,2-헥산다이올", "향료"],
  }
];

// 내가 성분에 남긴 메모 (성분 이름 + 메모 목록)
const MY_MEMOS: Record<string, IngredientMemo[]> = {
  판테놀: [
    { id: 1, content: "저녁에 바른 다음 날 아침까지 당김이 덜했다.", productName: "수분 진정 토너", createdAt: "2026.12.02" },
    { id: 2, content: "건조한 날 여러 번 덧발라도 따갑지 않았다.", productName: "데일리 장벽 크림", createdAt: "2026.11.18" },
    { id: 3, content: "각질이 일어난 부위에 쓰니 진정이 빨랐다.", productName: "수분 진정 토너", createdAt: "2026.10.30" },
  ],
  향료: [
    { id: 4, content: "향이 진한 제품은 아침보다 저녁에 쓰는 편이 더 편했다.", productName: "데일리 장벽 크림", createdAt: "2026.11.29" },
  ],
};

// 표준 성분명과 일치하지 않아 확인이 필요한 성분
const UNVERIFIED_INGREDIENTS: Record<string, string> = {
  카멜리아시넨시스잎추출물: "표준 성분명과 정확히 일치하지 않아 확인이 필요한 성분이에요.",
};

const COMMON_PREVIEW_COUNT = 6; // 공통 성분을 처음에 보여줄 개수 (나머지는 "더보기")

const CHART_COLORS = {
  common: "#5b6b45",
  onlyA: "#a8b38c",
  onlyB: "#c49b7c",
};


function parseIngredients(text: string): string[] {
  const list = text
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return Array.from(new Set(list));
}

/** 두 성분 목록을 비교해 공통 / A에만 & B에만 으로 나눔 */
function compareIngredients(a: string[], b: string[]) {
  const setA = new Set(a);
  const setB = new Set(b);
  return {
    common: a.filter((item) => setB.has(item)),
    onlyA: a.filter((item) => !setB.has(item)),
    onlyB: b.filter((item) => !setA.has(item)),
  };
}

/** 메모를 최신순으로 정렬 */
function getSortedMemos(ingredient: string): IngredientMemo[] {
  return [...(MY_MEMOS[ingredient] ?? [])].sort((x, y) => y.createdAt.localeCompare(x.createdAt));
}


export default function ComparisonContent() {
  const analyzedProduct = ANALYZED_PRODUCT;

  const [inputMode, setInputMode] = useState<InputMode>("select");
  const [selectedProductId, setSelectedProductId] = useState<number>(SAVED_PRODUCTS[0].id);
  const [manualName, setManualName] = useState<string>("");
  const [manualIngredients, setManualIngredients] = useState<string>("");
  const [isCommonExpanded, setIsCommonExpanded] = useState<boolean>(false);
  const [openMemoIngredient, setOpenMemoIngredient] = useState<string | null>(null);

  // 비교할 B 제품 (목록에서 고르거나, 직접 입력하거나)
  const compareProduct: Product = useMemo(() => {
    if (inputMode === "manual") {
      return {
        id: 0,
        name: manualName.trim() || "직접 입력한 제품",
        category: "",
        ingredients: parseIngredients(manualIngredients),
      };
    }
    return SAVED_PRODUCTS.find((product) => product.id === selectedProductId) ?? SAVED_PRODUCTS[0];
  }, [inputMode, selectedProductId, manualName, manualIngredients]);

  const result = useMemo(
    () => compareIngredients(analyzedProduct.ingredients, compareProduct.ingredients),
    [analyzedProduct, compareProduct],
  );

  const hasCompareTarget = compareProduct.ingredients.length > 0;
  const visibleCommon = isCommonExpanded ? result.common : result.common.slice(0, COMMON_PREVIEW_COUNT);
  const hiddenCommonCount = result.common.length - COMMON_PREVIEW_COUNT;

  const handleProductChange = (id: number) => {
    setSelectedProductId(id);
    setIsCommonExpanded(false);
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
              memoCount={MY_MEMOS[name]?.length ?? 0}
              isMemoOpen={openMemoIngredient === name}
              unverifiedReason={UNVERIFIED_INGREDIENTS[name]}
              onMemoClick={() => toggleMemo(name)}
            />
          ))}
        </div>
        {memoTarget && <MemoPanel ingredient={memoTarget} memos={getSortedMemos(memoTarget)} />}
      </>
    );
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
        <div className={styles.productGrid}>
          {/* A: 방금 분석한 제품 */}
          <section className={`${styles.card} ${styles.productCard}`}>
            <p className={styles.productLabel}>
              <span className={`${styles.letterBadge} ${styles.letterBadgeA}`}>A</span>
              방금 분석한 제품
            </p>
            <p className={styles.productName}>{analyzedProduct.name}</p>
          </section>

          {/* B: 저장한 제품 / 직접 입력 */}
          <section className={`${styles.card} ${styles.productCard}`}>
            <p className={styles.productLabel}>
              <span className={`${styles.letterBadge} ${styles.letterBadgeB}`}>B</span>
              {inputMode === "select" ? "저장한 제품" : "직접 입력한 제품"}
            </p>

            {inputMode === "select" ? (
              <>
                <div className={styles.selectBox}>
                  <select
                    value={selectedProductId}
                    onChange={(e) => handleProductChange(Number(e.target.value))}
                    className={styles.select}
                    aria-label="비교할 저장 제품 선택"
                  >
                    {SAVED_PRODUCTS.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} ({product.category})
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

        {!hasCompareTarget ? (
          <div className={`${styles.card} ${styles.emptyResult}`}>비교할 제품의 전성분을 입력하면 결과가 나와요.</div>
        ) : (
          <>
            {/* 요약 + 차트 */}
            <section className={`${styles.card} ${styles.summaryCard}`}>
              <DonutChart
                segments={[
                  { value: result.common.length, color: CHART_COLORS.common },
                  { value: result.onlyA.length, color: CHART_COLORS.onlyA },
                  { value: result.onlyB.length, color: CHART_COLORS.onlyB },
                ]}
                centerValue={result.common.length}
                centerLabel="공통"
              />
              <div>
                <p className={styles.summaryText}>
                  공통 {result.common.length}개 · 새 제품에만 {result.onlyA.length}개 · 저장 제품에만 {result.onlyB.length}개
                </p>
                <ul className={styles.legend}>
                  <li>
                    <span className={styles.legendDot} style={{ background: CHART_COLORS.common }} /> 공통
                  </li>
                  <li>
                    <span className={styles.legendDot} style={{ background: CHART_COLORS.onlyA }} /> 방금 분석한 제품에만
                  </li>
                  <li>
                    <span className={styles.legendDot} style={{ background: CHART_COLORS.onlyB }} /> 저장한 제품에만
                  </li>
                </ul>
              </div>
            </section>

            {/* 성분 3단 비교 */}
            <div className={styles.resultGrid}>
              {/* 공통 성분 */}
              <section className={`${styles.card} ${styles.resultCard} ${styles.resultCardCommon}`}>
                <div className={`${styles.resultHead} ${styles.resultHeadCommon}`}>
                  <span className={styles.checkBox}>
                    <FiCheck size={13} aria-hidden />
                  </span>
                  <h3 className={styles.resultTitle}>
                    공통 성분 <span className={styles.resultCountInline}>{result.common.length}</span>
                  </h3>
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
              <section className={`${styles.card} ${styles.resultCard}`}>
                <div className={styles.resultHead}>
                  <span className={`${styles.letterBadge} ${styles.letterBadgeA}`}>A</span>
                  <h3 className={styles.resultTitle}>‘{analyzedProduct.name}’에만 표기된 성분</h3>
                  <span className={styles.resultCount}>{result.onlyA.length}</span>
                </div>
                <p className={styles.resultDesc}>방금 분석한 제품</p>
                {result.onlyA.length === 0 ? (
                  <p className={styles.emptyText}>이 제품에만 있는 성분이 없어요.</p>
                ) : (
                  renderChips(result.onlyA, false)
                )}
              </section>

              {/* B에만 있는 성분 */}
              <section className={`${styles.card} ${styles.resultCard}`}>
                <div className={styles.resultHead}>
                  <span className={`${styles.letterBadge} ${styles.letterBadgeB}`}>B</span>
                  <h3 className={styles.resultTitle}>‘{compareProduct.name}’에만 표기된 성분</h3>
                  <span className={styles.resultCount}>{result.onlyB.length}</span>
                </div>
                <p className={styles.resultDesc}>{inputMode === "select" ? "저장한 제품" : "직접 입력한 제품"}</p>
                {result.onlyB.length === 0 ? (
                  <p className={styles.emptyText}>이 제품에만 있는 성분이 없어요.</p>
                ) : (
                  renderChips(result.onlyB, false)
                )}
              </section>
            </div>
          </>
        )}

        {/* 안내 문구 */}
        <p className={`${styles.card} ${styles.notice}`}>
          <FiFileText size={14} className={styles.noticeIcon} aria-hidden />
          문서 아이콘은 내가 메모를 남긴 성분에만 보여요. 숫자는 메모 개수이고, 누르면 그 성분 바로 아래에 최신순으로 펼쳐져요.
          메모는 개인 사용 경험이며, 성분이 경험의 원인이라는 의미는 아니에요.
        </p>
        <p className={`${styles.card} ${styles.notice}`}>
          <FiInfo size={14} className={styles.noticeIcon} aria-hidden />
          비교 결과는 전성분 표기 여부만 기준으로 해요. 성분의 함량과 배합 비율은 확인하지 않으므로, 공통 성분이 많다고 해서 두
          제품의 효과가 같거나 서로 대체할 수 있다는 의미는 아니에요.
        </p>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------
 * 성분 칩
 * ------------------------------------------------------------------ */
interface IngredientChipProps {
  name: string;
  isCommon: boolean;
  memoCount: number;
  isMemoOpen: boolean;
  unverifiedReason?: string;
  onMemoClick: () => void;
}

function IngredientChip({ name, isCommon, memoCount, isMemoOpen, unverifiedReason, onMemoClick }: IngredientChipProps) {
  const chipClassName = [
    styles.chip,
    isCommon ? styles.chipCommon : "",
    unverifiedReason ? styles.chipUnverified : "",
    isMemoOpen ? styles.chipActive : "",
  ].join(" ");

  return (
    <span className={chipClassName}>
      <span className={styles.chipName}>
        {isCommon && <FiCheck size={12} aria-hidden />}
        {name}
        {unverifiedReason && (
          <span className={styles.helpIcon} title={unverifiedReason}>
            <FiHelpCircle size={12} aria-label={unverifiedReason} />
          </span>
        )}
      </span>

      {memoCount > 0 && (
        <button
          type="button"
          className={styles.memoButton}
          onClick={onMemoClick}
          aria-expanded={isMemoOpen}
          aria-label={`${name} 메모 ${memoCount}개 ${isMemoOpen ? "닫기" : "보기"}`}
        >
          <FiFileText size={12} aria-hidden />
          {memoCount > 1 && <span className={styles.memoBadge}>{memoCount}</span>}
        </button>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------
 * 성분 메모 펼침
 * ------------------------------------------------------------------ */
function MemoPanel({ ingredient, memos }: { ingredient: string; memos: IngredientMemo[] }) {
  return (
    <div className={styles.memoPanel}>
      <p className={styles.memoPanelTitle}>‘{ingredient}’ 내 메모 {memos.length}개</p>
      <ul className={styles.memoList}>
        {memos.map((memo) => (
          <li key={memo.id} className={styles.memoItem}>
            <p className={styles.memoContent}>{memo.content}</p>
            <p className={styles.memoMeta}>
              {memo.productName} · {memo.createdAt}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------
 * 차트 (SVG)
 * ------------------------------------------------------------------ */
interface DonutSegment {
  value: number;
  color: string;
}

function DonutChart({ segments, centerValue, centerLabel }: { segments: DonutSegment[]; centerValue: number; centerLabel: string }) {
  const radius = 38;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  let offset = 0;

  return (
    <div className={styles.donut}>
      <svg width="100" height="100" viewBox="0 0 100 100" role="img" aria-label={`${centerLabel} ${centerValue}개`}>
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#eeeeea" strokeWidth={strokeWidth} />
        {total > 0 &&
          segments.map((segment, index) => {
            const length = (segment.value / total) * circumference;
            const circle = (
              <circle
                key={index}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 50 50)"
              />
            );
            offset += length;
            return circle;
          })}
      </svg>
      <div className={styles.donutCenter}>
        <strong>{centerValue}</strong>
        <span>{centerLabel}</span>
      </div>
    </div>
  );
}


"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FiLoader, FiMousePointer } from "react-icons/fi";
import PageLoading from "./PageLoading";
import styles from "./css/AnalysisDemo.module.css";



/*
메인 페이지 - 성분 분석 애니메이션
장면: 제품명 타이핑 → 전성분 타이핑 → [성분 분석하기] 클릭 → 결과 화면
      → 성분 목록에서 성분 클릭 → 선택한 성분 정보 → 잠시 후 반복
 - 버튼들은 실제로 동작하지 않음.
 - 아이콘, 색, 사이즈는 분석 페이지와 동일.
 - 일시정지 버튼 제공
 - "동작 줄이기" 설정을 켠 경우, 결과 화면을 멈춘 상태로 표시.
*/

const PRODUCT_NAME = "데일리 수분 토너(리뉴얼)";
const INGREDIENTS: string[] = [
  "정제수",
  "글리세린",
  "부틸렌글라이콜",
  "나이아신아마이드",
  "판테놀",
  "1,2-헥산다이올",
  "소듐하이알루로네이트",
  "병풀추출물",
  "카멜리아시넨시스잎추출물",
  "알란토인",
  "에틸헥실글리세린",
  "향료",
];
const INGREDIENT_TEXT = INGREDIENTS.join(", ");

/* 성분 목록에서 클릭할 성분 (INGREDIENTS에 있는 이름이어야 함, 내용은 실제 조회 결과와 동일) */
const SELECTED = {
  name: "글리세린",
  enName: "Glycerin",
  purpose: "변성제, 착향제, 헤어컨디셔닝제, 보습제, 피부보호제, 피부컨디셔닝제(보습제), 점도감소제",
  definition: "이 원료는 주로 다음의 구조를 갖는 폴리하이드릭알코올이다.",
};

/* 장면별 시간표 */
const TICK = 40; // 화면을 다시 그리는 간격
const NAME_START = 700; // 제품명 타이핑
const NAME_SPEED = 80;  // 제품명 한 글자당 시간
const NAME_END = NAME_START + PRODUCT_NAME.length * NAME_SPEED;
const LIST_START = NAME_END + 400; // 전성분 타이핑
const LIST_SPEED = 32;             // 전성분 한 글자당 시간
const LIST_END = LIST_START + INGREDIENT_TEXT.length * LIST_SPEED;
const CURSOR_AT = LIST_END + 400;  // 마우스 포인터 등장
const PRESS_AT = CURSOR_AT + 500;  // 버튼 클릭 → 분석 중
const RESULT_AT = PRESS_AT + 1000; // 결과 화면으로 전환
const CHIP_SPEED = 160; // 성분 하나가 나타나는 간격
const CHIP_CURSOR_AT = RESULT_AT + INGREDIENTS.length * CHIP_SPEED + 600; // 성분 위에 마우스 포인터 등장
const CHIP_PRESS_AT = CHIP_CURSOR_AT + 700; // 성분 클릭 → 조회 중
const DETAIL_AT = CHIP_PRESS_AT + 900;      // 선택한 성분 정보 표시
const LOOP_END = DETAIL_AT + 5000;          // 결과를 보여준 뒤 반복

export default function AnalysisDemo() {
  const [time, setTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(false);

  // "동작 줄이기" 설정 확인(설정을 바꾸면 바로 반영)
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => setIsReducedMotion(mediaQuery.matches);
    handleChange();
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // 재생 중일 때만 시간을 흘려보냄(끝까지 가면 0으로 돌아가 반복)
  useEffect(() => {
    if (!isPlaying || isReducedMotion) return;
    const timer = setInterval(() => {
      setTime((prev) => (prev + TICK >= LOOP_END ? 0 : prev + TICK));
    }, TICK);
    return () => clearInterval(timer); // 다른 페이지로 가거나 멈추면 타이머 정리
  }, [isPlaying, isReducedMotion]);

  // 동작 줄이기: 결과까지 다 나온 마지막 장면으로 고정
  const t = isReducedMotion ? LOOP_END - 1 : time;

  const nameLength = clamp(Math.floor((t - NAME_START) / NAME_SPEED), 0, PRODUCT_NAME.length);
  const listLength = clamp(Math.floor((t - LIST_START) / LIST_SPEED), 0, INGREDIENT_TEXT.length);
  const isAnalyzing = t >= PRESS_AT && t < RESULT_AT;
  const isResult = t >= RESULT_AT;
  const chipCount = isResult
    ? clamp(Math.floor((t - RESULT_AT) / CHIP_SPEED) + 1, 0, INGREDIENTS.length)
    : 0;

  const isChipSelected = t >= CHIP_PRESS_AT;
  const isDetailLoading = t >= CHIP_PRESS_AT && t < DETAIL_AT;
  const isDetail = t >= DETAIL_AT;

  const showNameCaret = !isReducedMotion && t >= NAME_START - 300 && t < LIST_START;
  const showListCaret = !isReducedMotion && t >= LIST_START && t < CURSOR_AT;
  const showCursor = !isReducedMotion && t >= CURSOR_AT && t < RESULT_AT + 300;
  const showChipCursor = !isReducedMotion && t >= CHIP_CURSOR_AT && t < DETAIL_AT + 300;

  const togglePlay = () => setIsPlaying((prev) => !prev);

  return (
    <div className={styles.window}>
      <div className={styles.titleBar}>
        <div className={styles.dots} aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <span className={styles.titleText}>sodam · 성분 분석</span>
        {!isReducedMotion && (
          <button
            type="button"
            className={styles.playButton}
            onClick={togglePlay}
            aria-label={isPlaying ? "성분 분석 예시 화면 일시정지" : "성분 분석 예시 화면 재생"}
          >
            {isPlaying ? "일시정지" : "재생"}
          </button>
        )}
      </div>

      <p className={styles.srOnly}>
        성분 분석 사용 예시: 제품명과 전성분을 입력하고 성분 분석하기를 누르면, 오른쪽에 성분 목록이 번호와 함께 표시됩니다. 목록에서 성분을 누르면 주요 용도와 정의, 출처를 볼 수 있습니다.
      </p>

      <div className={`${styles.stage} ${isResult ? styles.stageResult : ""}`} aria-hidden>
        <div className={styles.form}>
          <div className={styles.formHead}>
            <strong className={styles.formTitle}>제품 성분 분석</strong>
            <div className={styles.headButtons}>
              <span className={styles.outlineButton}>
                <Icon src="eye" /> 예시로 체험하기
              </span>
              <span className={styles.outlineButton}>
                <Icon src="image-search" /> 이미지로 검색하기
              </span>
            </div>
          </div>

          <div className={styles.field}>
            <strong className={styles.label}>제품 분류</strong>
            <div className={styles.categoryRow}>
              <span className={`${styles.category} ${styles.categoryActive}`}>
                <Icon src="check" />
                <Icon src="water-drop" />
                화장품
              </span>
              <span className={styles.category}>
                <Icon src="empty-home" />
                생활화학제품
              </span>
            </div>
          </div>

          <div className={styles.field}>
            <strong className={styles.label}>
              제품명<span className={styles.required}>*</span>
            </strong>
            <div className={styles.input}>
              {PRODUCT_NAME.slice(0, nameLength)}
              {showNameCaret && <span className={styles.caret} />}
            </div>
          </div>

          <div className={styles.field}>
            <strong className={styles.label}>
              전성분<span className={styles.required}>*</span>
            </strong>
            <div className={`${styles.input} ${styles.textarea}`}>
              {INGREDIENT_TEXT.slice(0, listLength)}
              {showListCaret && <span className={styles.caret} />}
            </div>
            <span className={styles.help}>
              제품 상세 페이지나 제품 포장의 전성분을 입력해 주세요. 성분은 쉼표(,)로 구분합니다.
            </span>
            <strong className={styles.clearText}>입력 지우기</strong>
          </div>

          <div className={styles.submitWrap}>
            <span className={`${styles.submit} ${isAnalyzing ? styles.submitPressed : ""}`}>
              {isAnalyzing ? <FiLoader size={18} className={styles.spin} /> : <Icon src="magnifier" />}
              {isAnalyzing ? "분석 중…" : "성분 분석하기"}
            </span>
            {showCursor && <FiMousePointer size={22} className={styles.cursor} />}
          </div>
        </div>

        {isResult && (
          <div className={styles.result}>
            <div className={styles.resultHead}>
              <strong className={styles.resultTitle}>성분 분석 결과</strong>
              <span className={styles.resultBadge}>
                <Icon src="water-drop" /> 화장품
              </span>
              <strong className={styles.productName}>{PRODUCT_NAME}</strong>
              <div className={styles.resultButtons}>
                <span className={`${styles.resultButton} ${styles.resultButtonBold}`}>
                  <Icon src="empty-heart" /> 관심 제품 등록
                </span>
                <span className={styles.resultButton}>
                  <Icon src="compare-link" /> 저장한 제품과 비교
                </span>
              </div>
            </div>
            <div className={styles.listBox}>
              <span>성분 목록</span>
              <ul className={styles.chipList}>
                {INGREDIENTS.slice(0, chipCount).map((name, index) => {
                  const isTarget = name === SELECTED.name;
                  return (
                    <li
                      key={name}
                      className={`${styles.chip} ${isTarget && isChipSelected ? styles.chipSelected : ""}`}
                    >
                      <span className={styles.chipNumber}>{index + 1}</span>
                      {name}
                      {isTarget && showChipCursor && (
                        <FiMousePointer size={22} className={styles.chipCursor} />
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {isDetailLoading && <PageLoading section size={48} />}

            {isDetail && (
              <div className={styles.detail}>
                <div className={styles.detailHead}>
                  <strong className={styles.detailLabel}>선택한 성분</strong>
                  <strong className={styles.detailName}>{SELECTED.name}</strong>
                  <span>{SELECTED.enName}</span>
                </div>
                <div className={styles.purpose}>
                  <strong>주요용도</strong>
                  <span className={styles.purposeText}>{SELECTED.purpose}</span>
                </div>
                <div className={styles.definition}>
                  <span>정의와 출처</span>
                  <div className={styles.definitionRow}>
                    <span>정의</span>
                    <span>{SELECTED.definition}</span>
                  </div>
                  <div className={styles.definitionRow}>
                    <span>데이터 출처</span>
                    <span>
                      대한화장품협회(KCIA) 성분사전 <strong className={styles.sourceLink}>바로가기</strong>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


function Icon({ src }: { src: string }) {
  return <Image src={`/images/${src}.svg`} width={18} height={18} className={styles.icon} alt="" />;
}

/* 숫자를 최소 ~ 최대값 사이로 맞춤 */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
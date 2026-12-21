const INGREDIENT_REGEX = /(?:^|[,\r\n])[ \t]*(?:'([^']*)'([^,\r\n]*)|(\d+(?:,\d+)+-[^,\r\n]+|[^,\r\n]+))/g;

/**
 * 전성분 문자열을 입력 순서대로 성분 이름 배열로 변환합니다.
 * @param text 쉼표 또는 줄바꿈으로 구분된 전성분 문자열. 저장된 값이 없으면 null을 전달합니다.
 * @returns 앞뒤 공백과 저장 형식의 작은따옴표를 제거한 성분 배열. 빈 값은 빈 배열입니다.
 *
 * 항목 시작의 숫자·쉼표·하이픈 패턴(예: 1,2-헥산다이올)을 하나의 성분으로 묶습니다.
 * 기존에 작은따옴표로 감싸 저장된 값과 null도 처리합니다.
 * 예: parseFullIngr("정제수,1,2-헥산다이올") → ["정제수", "1,2-헥산다이올"]
 * 따옴표 없이 숫자와 쉼표가 이어지는 모호한 경계는 원본 문자열만으로 확정할 수 없습니다.
 */
export function parseFullIngr(text: string | null): string[] {
  if (!text) return [];

  return Array.from(text.matchAll(INGREDIENT_REGEX), (match) =>
    (match[1] !== undefined ? match[1] + match[2] : match[3]).trim().replace(/^'|'$/g, "").trim(),
  ).filter(Boolean);
}

export const parseIngredients = parseFullIngr;

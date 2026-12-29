// 입력값 길이 제한: 프런트와 서버가 같은 기준을 쓰도록 여기서 함께 관리한다.

/** 제품명 최대 글자 수 (DB 컬럼 product_name이 varchar(200)) */
export const PRODUCT_NAME_MAX_LENGTH = 200;

/** 전성분 최대 글자 수 (DB 컬럼 ingredient_list는 text라 제한이 없어 서비스 기준으로 정함) */
export const INGREDIENTS_MAX_LENGTH = 5000;

/**
 * value가 문자열이고 글자 수가 maxLength 이하이면 true를 반환한다. (같으면 허용)
 * - 글자 수는 Array.from 기준이라 이모지도 1글자로 센다. (DB varchar와 같은 방식)
 * - 값을 자르거나 바꾸지 않는다. trim이 필요하면 호출하는 쪽에서 한다.
 */
export function isWithinLength(value: unknown, maxLength: number): boolean {
  if (typeof value !== "string") return false;

  // 글자 수는 항상 length의 절반 이상, length 이하다.
  // length만으로 결과가 정해지면 배열을 만들지 않고 바로 반환한다. (아주 긴 입력 대비)
  if (value.length <= maxLength) return true;
  if (value.length > maxLength * 2) return false;

  return Array.from(value).length <= maxLength;
}

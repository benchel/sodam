import { getYYYYMMDD_dot } from "./date";

export function isValidInterestId(value: string): boolean {
  return /^[1-9][0-9]{0,18}$/.test(value) && BigInt(value) <= BigInt("9223372036854775807");
}

// 서울 기준 YYYY.MM.DD 등록 형식. 공통 함수는 잘못된 날짜에서 오류가 나므로 먼저 확인한다.
export function formatRegistrationDate(value: string): string {
  if (Number.isNaN(new Date(value).getTime())) return "등록일 정보 없음";
  return `${getYYYYMMDD_dot(value)} 등록`;
}

export { parseIngredients } from "./parser";

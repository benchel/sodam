export function isValidInterestId(value: string): boolean {
  return /^[1-9][0-9]{0,18}$/.test(value) && BigInt(value) <= BigInt("9223372036854775807");
}

// 포맷터 생성 비용이 커서 목록 카드마다 새로 만들지 않고 하나를 재사용한다.
const registrationDateFormatter = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

export function formatRegistrationDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "등록일 정보 없음";
  const parts = registrationDateFormatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value;
  return `${part("year")}.${part("month")}.${part("day")} 등록`;
}

export { parseIngredients } from "./parser";

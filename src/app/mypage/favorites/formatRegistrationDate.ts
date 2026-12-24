import { getYYYYMMDD_dot } from "@/utils/date";

// 목록 카드와 상세 화면이 함께 쓰는 "YYYY.MM.DD 등록" 표시(서울 기준).
// getYYYYMMDD_dot는 잘못된 날짜에서 오류가 나므로 먼저 확인한다.
export function formatRegistrationDate(value: string): string {
  if (Number.isNaN(new Date(value).getTime())) return "등록일 정보 없음";
  return `${getYYYYMMDD_dot(value)} 등록`;
}

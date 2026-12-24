// 날짜 포맷(아시아/서울)
export const dateFormatter = new Intl.DateTimeFormat("ko-KR", 
    { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }
);

/**
 * 날짜 텍스트를 YYYY.MM.DD(타임존 : 서울) 형식으로 반환하는 함수
 * @param isoDate 
 * @returns YYYY.MM.DD 
 */
export function getYYYYMMDD_dot(isoDate:string) {
    const parts = dateFormatter.formatToParts(new Date(isoDate));
    const part = (type:Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value;
    return `${part("year")}.${part("month")}.${part("day")}`;
}

/**
 * 날짜 텍스트를 YYYY-MM-DD(타임존 : 서울) 형식으로 반환하는 함수
 * @param isoDate 
 * @returns YYYY-MM-DD 
 */
export function getYYYYMMDD_hyphen(isoDate:string) {
    const parts = dateFormatter.formatToParts(new Date(isoDate));
    const part = (type:Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value;
    return `${part("year")}-${part("month")}-${part("day")}`;
}
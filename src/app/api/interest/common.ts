// 관심제품·메모 id 검증: PostgreSQL bigint 범위의 양의 정수 문자열만 허용한다.
export function isValidInterestId(value: string): boolean {
  return /^[1-9][0-9]{0,18}$/.test(value) && BigInt(value) <= BigInt("9223372036854775807");
}

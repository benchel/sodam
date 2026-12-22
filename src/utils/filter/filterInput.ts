// utils/filterInput.ts

// 숫자, 쉼표, 하이픈, 소괄호, 한글(완성형 + 자음/모음)을 뺀 나머지 전부
const DISALLOWED = /[^0-9A-Za-z,\-ㄱ-ㅎㅏ-ㅣ가-힣()\s]/g;

// 전체 문자열이 허용 문자로만 이루어졌는지 검사 (submit 시 검증용)
const ALLOWED_ONLY = /^[0-9A-Za-z,\-ㄱ-ㅎㅏ-ㅣ가-힣()\s]*$/;

export function filterInput(value: string): string {
  // macOS 등에서 붙여넣은 한글이 자모 분리(NFD) 상태일 수 있으므로 NFC로 합침
  return value
    .normalize('NFC')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(DISALLOWED, '');
}

export function isValidInput(value: string): boolean {
  return ALLOWED_ONLY.test(value.normalize('NFC'));
}
import { parseIngredients as parseInterestIngredients } from '@/utils/interest'
// 입력한 성분 문자열을 배열로 변환
export function parseIngredients(text: string): string[] {
  const list = parseInterestIngredients(text)

  return Array.from(new Set(list));
}

// 두 제품의 공통 성분과 서로 다른 성분 비교
export function compareIngredients(a: string[], b: string[]) {
  const setA = new Set(a);
  const setB = new Set(b);

  return {
    common: a.filter((item) => setB.has(item)),
    onlyA: a.filter((item) => !setB.has(item)),
    onlyB: b.filter((item) => !setA.has(item)),
  };
}
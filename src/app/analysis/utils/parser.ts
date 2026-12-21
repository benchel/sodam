const INGREDIENT_REGEX = /\s*\d+(?:,\d+)+-[^,\r\n]+|[^,\r\n]+/g;

// 전성분 파싱
export function parseFullIngr(text: string) {
    return (text.match(INGREDIENT_REGEX) ?? []).map((s) => s.trim()).filter(Boolean);
}
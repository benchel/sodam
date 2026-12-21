"use client";

// 접힌 상태에서 먼저 보여 줄 성분 수
const COLLAPSED_COUNT = 8;

interface IngredientListProps {
  ingredients: string[];
  expanded: boolean;
  onToggle: () => void;
}

// 제품의 전성분과 더보기·접기 버튼을 표시한다.
export default function IngredientList({ ingredients, expanded, onToggle }: IngredientListProps) {
  const visibleIngredients = expanded ? ingredients : ingredients.slice(0, COLLAPSED_COUNT);
  const hiddenCount = ingredients.length - COLLAPSED_COUNT;

  return (
    <div className="mt-6 border-t border-chartreuse-green-86 pt-6">
      <h2 className="font-semibold text-grey-17">전성분</h2>
      <p className="text-sm text-grey-39">전성분 표기 순서예요.</p>
      {ingredients.length ? (
        <>
          <ul className="mt-4 flex flex-wrap gap-2">
            {visibleIngredients.map((ingredient, index) => (
              <li
                key={`${index}-${ingredient}`}
                className="max-w-full break-keep [overflow-wrap:anywhere] rounded border border-grey-53 px-3 py-2 text-sm text-grey-17"
              >
                <span className="mr-2 text-grey-39">{index + 1}</span>
                {ingredient}
              </li>
            ))}
          </ul>

          {hiddenCount > 0 && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={onToggle}
              className="mt-4 min-h-11 rounded border border-chartreuse-green-37 px-4 py-2 text-sm font-semibold text-chartreuse-green-37 hover:bg-grey-94-2 active:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chartreuse-green-37"
            >
              {expanded ? "접기" : `더보기 (+${hiddenCount})`}
            </button>
          )}
        </>
      ) : (
        <p className="mt-4 text-sm text-grey-39">등록된 성분 정보가 없어요.</p>
      )}
    </div>
  );
}

export const categories = ["전체", "화장품", "생활화학제품"] as const;
export type CategoryFilter = (typeof categories)[number];

interface FavoritesFilterProps {
  filter: CategoryFilter;
  counts: Record<CategoryFilter, number>;
  onChange: (category: CategoryFilter) => void;
}

// 관심 제품 분류 필터. 선택 상태는 aria-pressed로 알린다.
export default function FavoritesFilter({ filter, counts, onChange }: FavoritesFilterProps) {
  return (
    <div role="group" aria-label="제품 분류 필터" className="mb-5 flex flex-wrap gap-2">
      {categories.map((category) => {
        const selected = filter === category;
        const stateClass = selected
          ? "border-chartreuse-green-37 bg-grey-94-2 text-chartreuse-green-37"
          : "border-grey-53 bg-white text-grey-17";

        return (
          <button
            type="button"
            key={category}
            aria-pressed={selected}
            onClick={() => onChange(category)}
            className={`min-h-11 rounded border px-4 text-sm font-semibold ${stateClass}`}
          >
            {category} <span className="ml-1 text-xs">{counts[category]}</span>
          </button>
        );
      })}
    </div>
  );
}

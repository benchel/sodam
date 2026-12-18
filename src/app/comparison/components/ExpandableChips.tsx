"use client";
import styles from "../page.module.css";
import { useState, type ReactNode } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";

const COMMON_PREVIEW_COUNT = 6;

function ExpandableChips({ items, renderChips }: { items: string[]; renderChips: (ingredients: string[]) => ReactNode; }) {
  const [expanded, setExpanded] = useState<boolean>(false);

  const visible = expanded ? items : items.slice(0, COMMON_PREVIEW_COUNT);

  const hidden = items.length - COMMON_PREVIEW_COUNT;
  
  return (
    <>
      {renderChips(visible)}
      {hidden > 0 && (
        <button
          type="button"
          className={styles.moreButton}
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          {expanded ? (
            <>
              접기 <FiChevronUp size={13} aria-hidden />
            </>
          ) : (
            <>
              더보기 ( +{hidden} )
              <FiChevronDown size={13} aria-hidden />
            </>
          )}
        </button>
      )}
    </>
  );
}
export default ExpandableChips
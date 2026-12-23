import styles from "../page.module.css";
import DonutChart from "./DonutChart";

interface ComparisonSummaryProps {
  labelA: string;
  labelB: string;
  result: {
    common: string[];
    onlyA: string[];
    onlyB: string[];
  };
}

const CHART_COLORS = {
  common: "#5b6b45",
  onlyA: "#a8b38c",
  onlyB: "#c49b7c",
};

function ComparisonSummary({ result, labelA, labelB }: ComparisonSummaryProps) {
  return (
    <section className={`${styles.card} ${styles.summaryCard}`}>
      <DonutChart
        segments={[
          { value: result.common.length, color: CHART_COLORS.common },
          { value: result.onlyA.length, color: CHART_COLORS.onlyA },
          { value: result.onlyB.length, color: CHART_COLORS.onlyB },
        ]}
        centerValue={result.common.length}
        centerLabel="공통"
      />

      <div>
        <p className={styles.summaryText}>
          공통 성분 {result.common.length}개 · {labelA}에만{" "}
          {result.onlyA.length}개 · {labelB}에만 {result.onlyB.length}개
        </p>

        <ul className={styles.legend}>
          <li>
            <span
              className={styles.legendDot}
              style={{ background: CHART_COLORS.common }}
            />{" "}
            공통 성분
          </li>
          <li>
            <span
              className={styles.legendDot}
              style={{ background: CHART_COLORS.onlyA }}
            />{" "}
            {labelA}에만
          </li>
          <li>
            <span
              className={styles.legendDot}
              style={{ background: CHART_COLORS.onlyB }}
            />{" "}
            {labelB}에만
          </li>
        </ul>
      </div>
    </section>
  );
}

export default ComparisonSummary;
'use client'

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import styles from "../page.module.css";
ChartJS.register(ArcElement, Tooltip, Legend)

/* ------------------------------------------------------------------
 * 차트 (Chart.js 도넛)
 * ------------------------------------------------------------------ */

interface DonutSegment {
  value: number;
  color: string;
}

function DonutChart({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: DonutSegment[];
  centerValue: number;
  centerLabel: string;
}) {

  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const isEmpty = centerValue === 0;

  const data = {
    datasets: [
      total > 0
        ? {
            data: segments.map((segment) => segment.value),
            backgroundColor: segments.map((segment) => segment.color),
            borderWidth: 0,
          }
        : { data: [1], backgroundColor: ['#eeeeea'], borderWidth: 0 },
    ],
  };

  return (
    <div
      className={styles.donut}
      role="img"
      aria-label={isEmpty ? `${centerLabel} 성분 없음` : `${centerLabel} ${centerValue}개`}
    >
      <Doughnut
        data={data}
        aria-hidden="true"
        options={{
          cutout: '65%',
          events: [],
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
        }}
      />
      <div className={styles.donutCenter} aria-hidden="true">
        <span>{centerLabel}</span>
        <strong className={isEmpty ? styles.donutEmpty : undefined}>
          {isEmpty ? '없음' : `${centerValue}개`}
        </strong>
      </div>
    </div>
  );
}
export default DonutChart;

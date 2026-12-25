"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/app/admin/analytics/analytics.module.css";

type Point = { bucket: string; visitors: number; pageviews: number };

const PLOT_HEIGHT = 190;
const AXIS_BAND = 28;
const LEFT = 36;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function label(bucket: string, hourly: boolean, long = false) {
  const [date, hour] = bucket.split(" ");
  const [, month, day] = date.split("-").map(Number);
  if (hourly) return long ? `${day} ${months[month - 1]}, ${hour}:00` : `${hour}:00`;
  return `${day} ${months[month - 1]}`;
}

/** Rounds the axis maximum up to a clean number (1, 2, 5 × 10ⁿ) so ticks read 0 / 5 / 10 / 15 / 20. */
function niceMax(value: number) {
  if (value <= 4) return 4;
  const exponent = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((candidate) => (candidate * exponent * 4) >= value) || 10;
  return step * exponent * 4;
}

export function TrafficChart({ series, hourly }: { series: Point[]; hourly: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.floor(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const max = niceMax(Math.max(0, ...series.map((point) => point.visitors)));
  const plotWidth = width - LEFT;
  const slot = plotWidth / Math.max(1, series.length);
  const barWidth = Math.max(2, Math.min(24, slot - 2));
  const y = (value: number) => PLOT_HEIGHT - (value / max) * PLOT_HEIGHT;
  const ticks = [0, 1, 2, 3, 4].map((index) => (max / 4) * index);
  const labelEvery = Math.max(1, Math.ceil(series.length / Math.max(2, Math.floor(plotWidth / 70))));
  const peak = series.reduce((best, point, index) => (point.visitors > (series[best]?.visitors ?? -1) ? index : best), 0);
  const current = active === null ? null : series[active];

  return (
    <figure className={styles.chartFigure}>
      <div ref={wrapper} className={styles.chartFrame} onPointerLeave={() => setActive(null)}>
        <svg width={width} height={PLOT_HEIGHT + AXIS_BAND + 8} role="img" aria-label={`Visitors ${hourly ? "per hour" : "per day"}. Peak ${series[peak]?.visitors ?? 0} on ${series[peak] ? label(series[peak].bucket, hourly, true) : "—"}.`}>
          <g transform="translate(0 8)">
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={LEFT} x2={width} y1={y(tick)} y2={y(tick)} className={styles.gridLine} />
                <text x={LEFT - 8} y={y(tick)} className={styles.axisText} textAnchor="end" dominantBaseline="middle">{Number.isInteger(tick) ? tick.toLocaleString() : tick.toFixed(1)}</text>
              </g>
            ))}
            {series.map((point, index) => {
              const x = LEFT + index * slot + (slot - barWidth) / 2;
              const height = PLOT_HEIGHT - y(point.visitors);
              const radius = Math.min(4, barWidth / 2, height);
              const top = PLOT_HEIGHT - height;
              // Rounded data end, square at the baseline.
              const path = height <= 0 ? "" : `M${x},${PLOT_HEIGHT} V${top + radius} Q${x},${top} ${x + radius},${top} H${x + barWidth - radius} Q${x + barWidth},${top} ${x + barWidth},${top + radius} V${PLOT_HEIGHT} Z`;
              return (
                <g key={point.bucket}>
                  {path && <path d={path} className={styles.bar} data-active={active === index} />}
                  {index === peak && point.visitors > 0 && <text x={x + barWidth / 2} y={top - 6} className={styles.valueText} textAnchor="middle">{point.visitors}</text>}
                  {index % labelEvery === 0 && <text x={LEFT + index * slot + slot / 2} y={PLOT_HEIGHT + 18} className={styles.axisText} textAnchor="middle">{label(point.bucket, hourly)}</text>}
                  <rect
                    x={LEFT + index * slot} y={0} width={slot} height={PLOT_HEIGHT} fill="transparent" tabIndex={0}
                    aria-label={`${label(point.bucket, hourly, true)}: ${point.visitors} visitors, ${point.pageviews} page views`}
                    onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}
                    className={styles.hit}
                  />
                </g>
              );
            })}
            <line x1={LEFT} x2={width} y1={PLOT_HEIGHT} y2={PLOT_HEIGHT} className={styles.baseLine} />
          </g>
        </svg>
        {current && active !== null && (
          <div className={styles.tooltip} style={{ left: Math.min(width - 160, Math.max(0, LEFT + active * slot + slot / 2 - 80)) }} role="status">
            <span>{label(current.bucket, hourly, true)}</span>
            <strong>{current.visitors.toLocaleString()} visitor{current.visitors === 1 ? "" : "s"}</strong>
            <span>{current.pageviews.toLocaleString()} page view{current.pageviews === 1 ? "" : "s"}</span>
          </div>
        )}
      </div>
      <details className={styles.tableToggle}>
        <summary>Show as table</summary>
        <table className={styles.table}>
          <thead><tr><th>{hourly ? "Hour" : "Day"}</th><th>Visitors</th><th>Page views</th></tr></thead>
          <tbody>{series.map((point) => <tr key={point.bucket}><td>{label(point.bucket, hourly, true)}</td><td>{point.visitors}</td><td>{point.pageviews}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}

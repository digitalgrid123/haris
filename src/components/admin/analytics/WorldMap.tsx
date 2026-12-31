"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "@/app/admin/analytics/analytics.module.css";

export type MapCountry = { code: string; name: string; visitors: number; views: number; share: number; href: string; level: number; selected: boolean; path?: string; dot?: [number, number]; centre: [number, number] };
type Props = { width: number; height: number; land: string; countries: MapCountry[]; levels: string[]; offset: number };

/** Darker means more visitors. Countries too small to see on the map get a dot instead. */
export function WorldMap({ width, height, land, countries, levels, offset }: Props) {
  const [active, setActive] = useState<MapCountry | null>(null);
  const place = active && { left: `${Math.min(88, Math.max(12, (active.centre[0] / width) * 100))}%`, top: `${(active.centre[1] / height) * 100}%` };
  return (
    <figure className={styles.map}>
      <div className={styles.mapFrame} onPointerLeave={() => setActive(null)}>
        <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="World map of visitors by country. The table below lists the same numbers.">
          <path d={land} className={styles.mapLand} />
          {countries.map((country) => (
            <Link key={country.code} href={country.href} scroll={false} aria-label={`${country.name}: ${country.visitors} ${country.visitors === 1 ? "visitor" : "visitors"}, ${country.share}%`} className={styles.mapCountry} data-level={country.level} data-selected={country.selected || undefined} onPointerEnter={() => setActive(country)} onFocus={() => setActive(country)} onBlur={() => setActive(null)}>
              {country.path && <path d={country.path} />}
              {country.dot && <><circle cx={country.dot[0]} cy={country.dot[1]} r="12" className={styles.mapHit} /><circle cx={country.dot[0]} cy={country.dot[1]} r="5" /></>}
            </Link>
          ))}
        </svg>
        {active && place && <div className={styles.mapTip} style={place} data-below={active.centre[1] < height * 0.3 || undefined}><span>{active.name}</span><strong>{active.visitors.toLocaleString()} {active.visitors === 1 ? "visitor" : "visitors"}</strong><span>{active.share}% of all · {active.views.toLocaleString()} {active.views === 1 ? "view" : "views"}</span></div>}
      </div>
      <figcaption className={styles.mapLegend}><span>Visitors</span>{levels.map((label, index) => <span key={label}><i style={{ background: `var(--m${index + 1 + offset})` }} />{label}</span>)}<span><i />None</span></figcaption>
    </figure>
  );
}

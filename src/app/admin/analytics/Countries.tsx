import { BackLink } from "@/components/ui/BackLink";
import Link from "next/link";
import { DownloadCsv } from "@/components/admin/analytics/DownloadCsv";
import { WorldMap, type MapCountry } from "@/components/admin/analytics/WorldMap";
import world from "@/config/world-map.json";
import type { CountryReport, CountryRow } from "@/server/analytics/country-report";
import { ranges, type RangeKey } from "@/server/analytics/report";
import { Bars, Delta, Empty, ago, clock, countryName, duration, pageName, plural, sourceName } from "./blocks";
import view from "./analytics.module.css";

type Change = { country?: string; tab?: string; visitor?: string };
const land = world.shapes.map((shape) => shape.d).join("");
const shapes = new Map(world.shapes.map((shape) => [shape.c, shape.d]));
const points = world.points as unknown as Record<string, [number, number, number]>;

/** Up to five steps from 1 to the highest count. Steps grow, because one country often has most of the visitors. */
function scale(max: number) {
  const starts = [...new Set([0, 1, 2, 3, 4].map((step) => Math.max(1, Math.ceil(max ** (step / 5)))))];
  const levels = starts.map((from, index) => { const to = (starts[index + 1] ?? max + 1) - 1; return from >= to ? `${from}` : `${from}–${to}`; });
  // Few steps use the darker end of the ramp, so a handful of visitors is still easy to see.
  const offset = 5 - starts.length;
  return { levels, offset, level: (value: number) => offset + starts.filter((from) => value >= from).length };
}

const Code = ({ code }: { code: string }) => <span className={view.countryCode} aria-hidden="true">{code || "?"}</span>;

export function Countries({ report, range, href, selected }: { report: CountryReport; range: RangeKey; href: (change: Change) => string; selected?: string }) {
  const { rows, visitors } = report;
  if (!rows.length) return <section className={view.card}><h2>Countries</h2><Empty>No visitors in this period yet. Locations come from Vercel, so only visits to the live site are included.</Empty></section>;
  const located = rows.filter((row) => row.country);
  const leader = located[0];
  const fresh = located.filter((row) => row.isNew);
  const share = (value: number) => Math.round((value / Math.max(1, visitors)) * 100);
  const max = leader?.visitors || 1;
  const { levels, offset, level } = scale(max);
  const countries: MapCountry[] = located.filter((row) => points[row.country]).map((row) => {
    const [x, y, small] = points[row.country];
    const path = shapes.get(row.country);
    return { code: row.country, name: countryName(row.country), visitors: row.visitors, views: row.views, share: share(row.visitors), href: href({ country: row.country }), level: level(row.visitors), selected: row.country === selected, path, dot: small || !path ? [x, y] : undefined, centre: [x, y] };
  });
  const chosen = selected === undefined ? undefined : rows.find((row) => row.country === selected);
  const csv = [["Country", "Code", "Visitors", "Share %", "Previous period", "Views", "Seconds per view", "Contacted you", "Top city", "Top source", "Last visit (UTC)"], ...rows.map((row) => [countryName(row.country), row.country, row.visitors, share(row.visitors), row.before, row.views, row.avgSeconds, row.contacts, row.cities[0]?.key || "", row.sources[0] ? sourceName(row.sources[0].key) : "", row.last])];
  return (
    <>
      <div className={view.kpis}>
        <div className={view.kpi}><span>Countries</span><strong>{located.length}</strong><span className={view.delta}>in the last {ranges[range].label}</span></div>
        <div className={view.kpi}><span>Top country</span><strong className={view.kpiText}>{leader ? countryName(leader.country) : "–"}</strong><span className={view.delta}>{leader ? `${share(leader.visitors)}% of visitors` : "No location data yet"}</span></div>
        <div className={view.kpi}><span>Outside your top country</span><strong>{visitors - (leader?.visitors || 0)}</strong><span className={view.delta}>of {plural(visitors, "visitor")}</span></div>
        <div className={view.kpi}><span>New countries</span><strong>{fresh.length}</strong><span className={view.delta}>{fresh.length ? fresh.slice(0, 3).map((row) => countryName(row.country)).join(", ") + (fresh.length > 3 ? "…" : "") : "None this period"}</span></div>
      </div>
      <section className={`${view.card} ${view.mapCard}`}>
        <div className={view.cardHead}><h2>Where visitors are</h2><span>Choose a country for details</span></div>
        <WorldMap width={world.width} height={world.height} land={land} countries={countries} levels={levels} offset={offset} />
      </section>
      {chosen && <Detail row={chosen} share={share(chosen.visitors)} range={range} href={href} />}
      {selected !== undefined && !chosen && <section className={view.card}><h2>{countryName(selected)}</h2><Empty>No visitors from here in this period. </Empty><BackLink href={href({ country: undefined })} scroll={false}>All countries</BackLink></section>}
      <section className={view.card}>
        <div className={view.cardHead}><h2>All countries</h2><DownloadCsv rows={csv} name={`visitors-by-country-${range}.csv`} /></div>
        <div className={view.tableScroll}>
          <table className={`${view.table} ${view.countryTable}`}>
            <thead><tr><th>Country</th><th>Visitors</th><th>Share</th><th>Change</th><th>Views</th><th>Time per view</th><th>Top city</th><th>Mostly from</th><th>Last visit</th></tr></thead>
            <tbody>{rows.map((row) => (
              <tr key={row.country || "unknown"} data-selected={row.country === selected || undefined}>
                <td><Code code={row.country} />{row.country ? <Link href={href({ country: row.country })} scroll={false} className={view.rowLink}>{countryName(row.country)}</Link> : "Unknown"}{row.isNew && <span className={view.tag}>New</span>}</td>
                <td><strong>{row.visitors.toLocaleString()}</strong></td>
                <td><span className={view.meter} aria-hidden="true"><span style={{ inlineSize: `${share(row.visitors)}%` }} /></span>{share(row.visitors)}%</td>
                <td><Delta now={row.visitors} before={row.before} /></td>
                <td>{row.views.toLocaleString()}</td>
                <td>{row.avgSeconds ? duration(row.avgSeconds) : "–"}</td>
                <td>{row.cities[0]?.key || "–"}</td>
                <td>{row.sources[0] ? sourceName(row.sources[0].key) : "–"}</td>
                <td>{ago(row.last)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <p className={view.footnote}>Locations are estimated from the visitor’s internet connection, so a VPN shows the VPN’s country and the city can be a nearby one. No IP addresses are stored.</p>
    </>
  );
}

function Detail({ row, share, range, href }: { row: CountryRow; share: number; range: RangeKey; href: (change: Change) => string }) {
  const name = countryName(row.country);
  const list = (title: string, items: { key: string; value: number }[], format: (key: string) => string) => <div><h3>{title}</h3>{items.length ? <Bars rows={items.slice(0, 5).map((item) => ({ key: item.key, value: item.value }))} format={(key) => format(key)} /> : <Empty>Nothing recorded.</Empty>}</div>;
  return (
    <section className={`${view.card} ${view.countryDetail}`} aria-label={`${name} details`}>
      <div className={view.cardHead}><h2><Code code={row.country} />{name}</h2><BackLink href={href({ country: undefined })} scroll={false}>All countries</BackLink></div>
      <dl className={view.facts}>
        <div><dt>Visitors</dt><dd>{row.visitors} <small>({share}%)</small></dd></div>
        <div><dt>Views</dt><dd>{row.views}</dd></div>
        <div><dt>Time per view</dt><dd>{row.avgSeconds ? duration(row.avgSeconds) : "–"}</dd></div>
        <div><dt>Contacted you</dt><dd>{row.contacts}</dd></div>
        <div><dt>Last visit</dt><dd>{clock(row.last)}</dd></div>
      </dl>
      <div className={view.countryLists}>
        {list("Cities", row.cities, (key) => key || "Unknown city")}
        {list("Came from", row.sources, sourceName)}
        {list("Pages they opened", row.pages, pageName)}
        {list("Devices", row.devices, (key) => key || "Unknown")}
      </div>
      <p><Link href={href({ tab: "visitors" })} className={view.rowLink}>See each visitor from {name} in the last {ranges[range].label} →</Link></p>
    </section>
  );
}

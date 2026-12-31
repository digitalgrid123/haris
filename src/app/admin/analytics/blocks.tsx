import Link from "next/link";
import { TIME_ZONE } from "@/server/analytics/report";
import view from "./analytics.module.css";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
export const flag = (code: string) => (/^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((char) => 127397 + char.charCodeAt(0))) : "🌐");
export const countryName = (code: string) => { try { return /^[A-Z]{2}$/.test(code) ? regionNames.of(code) || code : "Unknown"; } catch { return code || "Unknown"; } };
export const duration = (seconds: number) => (seconds < 60 ? `${seconds}s` : seconds < 3600 ? `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s` : `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`);
export const clock = (value: string) => new Date(value).toLocaleString("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const time = (value: string) => new Date(value).toLocaleTimeString("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" });
export const sourceName = (value: string) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : "Direct");
export const plural = (count: number, word: string) => `${count.toLocaleString()} ${count === 1 ? word : word === "person" ? "people" : `${word}s`}`;
export const pageName = (path: string) => (path === "/" ? "Home" : path);
export const projectName = (path: string) => path.replace("/work/", "").replace(/(^|-)([a-z])/g, (_, dash: string, letter: string) => (dash ? " " : "") + letter.toUpperCase());
export const place = (item: { city: string; country: string }) => [item.city, item.country ? countryName(item.country) : ""].filter(Boolean).join(", ") || "Unknown location";
export function ago(value: string) {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 1440)} d ago`;
}

export function Delta({ now, before }: { now: number; before: number }) {
  if (!now && !before) return <span className={view.delta}>No data yet</span>;
  if (!before) return <span className={view.delta} data-trend="up">New this period</span>;
  const change = Math.round(((now - before) / before) * 100);
  if (change === 0) return <span className={view.delta}>Same as before</span>;
  return <span className={view.delta} data-trend={change > 0 ? "up" : "down"}>{change > 0 ? "▲" : "▼"} {Math.abs(change)}% vs previous</span>;
}

export function Bars({ rows, max, hrefFor, format }: { rows: { key: string; value: number; note?: string }[]; max?: number; hrefFor?: (key: string) => string; format?: (key: string) => React.ReactNode }) {
  const top = max ?? Math.max(1, ...rows.map((row) => row.value));
  return (
    <ol className={view.bars}>
      {rows.map((row) => {
        const content = (
          <>
            <span className={view.barText}><span>{format ? format(row.key) : row.key || "Unknown"}</span>{row.note && <small>{row.note}</small>}</span>
            <strong>{row.value.toLocaleString()}</strong>
            <span className={view.barTrack} aria-hidden="true"><span style={{ inlineSize: row.value ? `${Math.max(1.5, (row.value / top) * 100)}%` : 0 }} /></span>
          </>
        );
        return <li key={row.key || "unknown"}>{hrefFor ? <Link href={hrefFor(row.key)} className={view.barRow}>{content}</Link> : <div className={view.barRow}>{content}</div>}</li>;
      })}
    </ol>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className={view.empty}>{children}</p>;
}


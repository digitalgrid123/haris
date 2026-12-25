import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth/admin";
import { getAnalyticsReport, getVisitorDetail, ranges, TIME_ZONE, type AnalyticsReport, type RangeKey, type ReportFilter, type VisitorDetail } from "@/server/analytics/report";
import { TrafficChart } from "@/components/admin/analytics/TrafficChart";
import styles from "../admin.module.css";
import view from "./analytics.module.css";

export const metadata = { title: "Analytics" };

const tabs = { overview: "Overview", pages: "Pages & clicks", audience: "Audience", visitors: "Visitors", crawlers: "Search & AI bots" } as const;
type Tab = keyof typeof tabs;
type Params = { range?: string; tab?: string; page?: string; source?: string; country?: string; device?: string; visitor?: string };

// ---- formatting ------------------------------------------------------------------------------------
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const flag = (code: string) => (/^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((char) => 127397 + char.charCodeAt(0))) : "🌐");
const countryName = (code: string) => { try { return /^[A-Z]{2}$/.test(code) ? regionNames.of(code) || code : "Unknown"; } catch { return code || "Unknown"; } };
const duration = (seconds: number) => (seconds < 60 ? `${seconds}s` : seconds < 3600 ? `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s` : `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`);
const clock = (value: string) => new Date(value).toLocaleString("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const time = (value: string) => new Date(value).toLocaleTimeString("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" });
const sourceName = (value: string) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : "Direct");
const plural = (count: number, word: string) => `${count.toLocaleString()} ${count === 1 ? word : word === "person" ? "people" : `${word}s`}`;
const pageName = (path: string) => (path === "/" ? "Home" : path);
const projectName = (path: string) => path.replace("/work/", "").replace(/(^|-)([a-z])/g, (_, dash: string, letter: string) => (dash ? " " : "") + letter.toUpperCase());
const place = (item: { city: string; country: string }) => [item.city, item.country ? countryName(item.country) : ""].filter(Boolean).join(", ") || "Unknown location";
function ago(value: string) {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 1440)} d ago`;
}
const kindLabel: Record<string, string> = { outbound: "Outbound link", contact: "Email / phone", internal: "Internal link", download: "Download", button: "Button" };
const crawlerKind: Record<string, string> = { search: "Search engine", ai: "AI assistant", social: "Link preview", seo: "SEO tool", other: "Other bot" };
// Fixed colour per device (colour follows the entity, never its rank). Validated as a set; labels always shown.
const deviceColor: Record<string, string> = { Desktop: "#2a78d6", Mobile: "#eb6834", Tablet: "#1baf7a" };

// ---- small building blocks -------------------------------------------------------------------------
function Delta({ now, before }: { now: number; before: number }) {
  if (!now && !before) return <span className={view.delta}>No data yet</span>;
  if (!before) return <span className={view.delta} data-trend="up">New this period</span>;
  const change = Math.round(((now - before) / before) * 100);
  if (change === 0) return <span className={view.delta}>Same as before</span>;
  return <span className={view.delta} data-trend={change > 0 ? "up" : "down"}>{change > 0 ? "▲" : "▼"} {Math.abs(change)}% vs previous</span>;
}

function Bars({ rows, max, hrefFor, format }: { rows: { key: string; value: number; note?: string }[]; max?: number; hrefFor?: (key: string) => string; format?: (key: string) => React.ReactNode }) {
  const top = max ?? Math.max(1, ...rows.map((row) => row.value));
  return (
    <ol className={view.bars}>
      {rows.map((row) => {
        const content = (
          <>
            <span className={view.barText}><span>{format ? format(row.key) : row.key || "Unknown"}</span>{row.note && <small>{row.note}</small>}</span>
            <strong>{row.value.toLocaleString()}</strong>
            <span className={view.barTrack} aria-hidden="true"><span style={{ inlineSize: `${Math.max(1.5, (row.value / top) * 100)}%` }} /></span>
          </>
        );
        return <li key={row.key || "unknown"}>{hrefFor ? <Link href={hrefFor(row.key)} className={view.barRow}>{content}</Link> : <div className={view.barRow}>{content}</div>}</li>;
      })}
    </ol>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className={view.empty}>{children}</p>;
}

// ---- page ------------------------------------------------------------------------------------------
export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<Params> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const params = await searchParams;
  const range: RangeKey = params.range && params.range in ranges ? (params.range as RangeKey) : "7d";
  const tab: Tab = params.tab && params.tab in tabs ? (params.tab as Tab) : "overview";
  const filter: ReportFilter = {
    ...(params.page && /^\/[^\s]{0,200}$/.test(params.page) ? { page: params.page } : {}),
    ...(params.source ? { source: params.source.slice(0, 60) } : {}),
    ...(params.country && /^[A-Z]{0,2}$/.test(params.country) ? { country: params.country } : {}),
    ...(params.device && params.device in deviceColor ? { device: params.device } : {}),
  };

  /** Builds a dashboard link that keeps the current range, tab and filters unless overridden. */
  const href = (change: Partial<Params>) => {
    const next = new URLSearchParams();
    const merged: Params = { range, tab, ...filter, ...change };
    for (const [key, value] of Object.entries(merged)) if (value && !(key === "range" && value === "7d") && !(key === "tab" && value === "overview")) next.set(key, value);
    const query = next.toString();
    return `/admin/analytics${query ? `?${query}` : ""}`;
  };

  let report: AnalyticsReport | null = null;
  let visitor: VisitorDetail | null = null;
  try {
    [report, visitor] = await Promise.all([getAnalyticsReport(range, filter), params.visitor ? getVisitorDetail(range, params.visitor) : Promise.resolve(null)]);
  } catch {}

  const filterChips = [
    filter.page && { label: `Page ${filter.page}`, remove: { page: undefined } },
    filter.source && { label: `Source: ${sourceName(filter.source)}`, remove: { source: undefined } },
    filter.country !== undefined && { label: `${flag(filter.country)} ${countryName(filter.country)}`, remove: { country: undefined } },
    filter.device && { label: `Device: ${filter.device}`, remove: { device: undefined } },
  ].filter(Boolean) as { label: string; remove: Partial<Params> }[];

  return (
    <div className={view.root}>
      <header className={view.header}>
        <div>
          <p className={styles.eyebrow}>Visitors</p>
          <h1 className={view.title}>Analytics<span>.</span></h1>
        </div>
        <div className={view.liveBadge} title="Visitors active in the last 5 minutes">
          <span className={view.pulse} aria-hidden="true" />
          <strong>{report?.live ?? 0}</strong> on the site now
        </div>
      </header>

      <div className={view.toolbar}>
        <nav className={view.tabs} aria-label="Analytics sections">
          {(Object.keys(tabs) as Tab[]).map((key) => <Link key={key} href={href({ tab: key, visitor: undefined })} aria-current={key === tab ? "page" : undefined}>{tabs[key]}</Link>)}
        </nav>
        <nav className={view.ranges} aria-label="Date range">
          {(Object.keys(ranges) as RangeKey[]).map((key) => <Link key={key} href={href({ range: key })} aria-current={key === range ? "page" : undefined}>{ranges[key].label}</Link>)}
        </nav>
      </div>

      {filterChips.length > 0 && (
        <div className={view.filters}>
          <span>Filtered to</span>
          {filterChips.map((chip) => <Link key={chip.label} href={href(chip.remove)} className={view.chip}>{chip.label}<span aria-label="Remove filter">✕</span></Link>)}
          {filterChips.length > 1 && <Link href={href({ page: undefined, source: undefined, country: undefined, device: undefined })} className={view.clear}>Clear all</Link>}
          {filter.page && <a href={filter.page} target="_blank" rel="noopener noreferrer" className={view.clear}>Open page ↗</a>}
        </div>
      )}

      {!report ? (
        <section className={view.card}><h2>Analytics are unavailable</h2><Empty>The database could not be reached. Refresh the page in a minute.</Empty></section>
      ) : tab === "overview" ? <Overview report={report} range={range} href={href} page={filter.page} />
        : tab === "pages" ? <Pages report={report} href={href} />
        : tab === "audience" ? <Audience report={report} href={href} />
        : tab === "visitors" ? <Visitors report={report} visitor={visitor} requested={params.visitor} href={href} />
        : <Crawlers report={report} />}

      <p className={view.footnote}>Anonymous and cookie-free: no IP addresses are stored, and each visitor gets a new random id every day. Your own visits are not counted while you are signed in. Times are Pakistan time.</p>
    </div>
  );
}

type Href = (change: Partial<Params>) => string;

function Overview({ report, range, href, page }: { report: AnalyticsReport; range: RangeKey; href: Href; page?: string }) {
  const { totals, previous } = report;
  const topSource = report.sources[0];
  const topStudy = page ? undefined : report.pages.find((item) => item.path.startsWith("/work/"));
  const reachedOut = report.funnel.at(-1)?.visitors || 0;
  return (
    <>
      <section className={view.story}>
        {totals.visitors ? (
          <p>
            {page
              ? <><b>{pageName(page)}</b> was opened <b>{plural(totals.pageviews, "time")}</b> by <b>{plural(totals.visitors, "visitor")}</b> in the last {ranges[range].label}, who read <b>{totals.avgScroll}%</b> of it in <b>{duration(totals.avgSeconds)}</b> on average.</>
              : <><b>{plural(totals.visitors, "visitor")}</b> in the last {ranges[range].label}, reading <b>{plural(totals.pageviews, "page")}</b> and staying <b>{duration(totals.avgSeconds)}</b> per page.</>}
            {topSource && <> Most arrived from <b>{sourceName(topSource.key)}</b>.</>}
            {topStudy && <> The most-read case study was <b>{projectName(topStudy.path)}</b>.</>}
            {reachedOut > 0 && <> <b>{plural(reachedOut, "person")}</b> reached out.</>}
          </p>
        ) : <p>No visitors in the last {ranges[range].label} yet. Once the site is live, visits appear here within seconds.</p>}
      </section>

      <div className={view.kpis}>
        {[
          { label: "Visitors", value: totals.visitors.toLocaleString(), now: totals.visitors, before: previous.visitors },
          { label: "Page views", value: totals.pageviews.toLocaleString(), now: totals.pageviews, before: previous.pageviews },
          { label: "Time on page", value: duration(totals.avgSeconds), now: totals.avgSeconds, before: previous.avgSeconds },
          { label: "Clicks", value: totals.clicks.toLocaleString(), now: totals.clicks, before: previous.clicks },
        ].map((kpi) => <div key={kpi.label} className={view.kpi}><span>{kpi.label}</span><strong>{kpi.value}</strong><Delta now={kpi.now} before={kpi.before} /></div>)}
      </div>

      <section className={`${view.card} ${view.wide}`}>
        <div className={view.cardHead}><h2>Visitors {range === "24h" ? "per hour" : "per day"}</h2><span>{totals.avgScroll}% of each page read on average{page ? "" : ` · ${totals.bounceRate}% left after one page`}</span></div>
        <TrafficChart series={report.series} hourly={range === "24h"} />
      </section>

      <div className={view.columns}>
        <section className={view.card}>
          <div className={view.cardHead}><h2>Road to an enquiry</h2><span>How far visitors got</span></div>
          <ol className={view.funnel}>
            {report.funnel.map((step, index) => {
              const share = report.funnel[0].visitors ? Math.round((step.visitors / report.funnel[0].visitors) * 100) : 0;
              return (
                <li key={step.label}>
                  <span className={view.step}>{index + 1}</span>
                  <div>
                    <div className={view.funnelText}><span>{step.label}</span><strong>{step.visitors}</strong><small>{index ? `${share}%` : ""}</small></div>
                    <span className={view.barTrack} aria-hidden="true"><span style={{ inlineSize: `${Math.max(1.5, share)}%` }} /></span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
        <section className={view.card}>
          <div className={view.cardHead}><h2>Live activity</h2><Link href={href({ tab: "visitors" })}>All visitors →</Link></div>
          {report.feed.length ? (
            <ol className={view.feed}>
              {report.feed.map((event, index) => (
                <li key={`${event.ts}${index}`}>
                  <Link href={href({ tab: "visitors", visitor: event.vid })}>
                    <span className={view.feedWho}>{flag(event.country)} {event.city || countryName(event.country)} <small>· {event.device}</small></span>
                    <span className={view.feedWhat}>{event.type === "pageview" ? <>viewed <b>{pageName(event.path)}</b></> : <>clicked <b>{event.label || kindLabel[event.kind || ""] || "a link"}</b></>}</span>
                    <time>{ago(event.ts)}</time>
                  </Link>
                </li>
              ))}
            </ol>
          ) : <Empty>Nothing yet.</Empty>}
        </section>
      </div>

      <div className={view.columns}>
        <section className={view.card}>
          <div className={view.cardHead}><h2>Top pages</h2><Link href={href({ tab: "pages" })}>All pages →</Link></div>
          {report.pages.length ? <Bars rows={report.pages.slice(0, 6).map((page) => ({ key: page.path, value: page.views, note: `${duration(page.avgSeconds)} avg` }))} hrefFor={(path) => href({ page: path })} /> : <Empty>No page views yet.</Empty>}
        </section>
        <section className={view.card}>
          <div className={view.cardHead}><h2>Where they came from</h2><Link href={href({ tab: "audience" })}>Audience →</Link></div>
          {report.sources.length ? <Bars rows={report.sources.slice(0, 6).map((row) => ({ key: row.key, value: row.visitors }))} hrefFor={(key) => href({ source: key })} format={sourceName} /> : <Empty>No visits yet.</Empty>}
        </section>
      </div>
    </>
  );
}

function Pages({ report, href }: { report: AnalyticsReport; href: Href }) {
  return (
    <div className={view.columns}>
      <section className={`${view.card} ${view.wide}`}>
        <div className={view.cardHead}><h2>Pages</h2><span>Click a page to see everything about it</span></div>
        {report.pages.length ? (
          <div className={view.tableScroll}>
            <table className={view.table}>
              <thead><tr><th>Page</th><th>Views</th><th>Visitors</th><th>Time on page</th><th>Read</th></tr></thead>
              <tbody>{report.pages.map((page) => (
                <tr key={page.path}>
                  <td><Link href={href({ page: page.path })} className={view.rowLink}>{page.path}</Link><span className={view.inlineBar} style={{ inlineSize: `${Math.max(2, (page.views / report.pages[0].views) * 100)}%` }} aria-hidden="true" /></td>
                  <td>{page.views.toLocaleString()}</td><td>{page.visitors.toLocaleString()}</td><td>{duration(page.avgSeconds)}</td>
                  <td><span className={view.meter} aria-label={`${page.avgScroll}% read`}><span style={{ inlineSize: `${page.avgScroll}%` }} /></span>{page.avgScroll}%</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <Empty>No page views in this period yet.</Empty>}
      </section>
      <section className={`${view.card} ${view.wide}`}>
        <div className={view.cardHead}><h2>What people clicked</h2><span>Buttons, links and contact details</span></div>
        {report.clicks.length ? (
          <div className={view.tableScroll}>
            <table className={view.table}>
              <thead><tr><th>Clicked</th><th>Type</th><th>Goes to</th><th>On page</th><th>Clicks</th></tr></thead>
              <tbody>{report.clicks.map((click) => (
                <tr key={`${click.kind}${click.label}${click.href}${click.path}`}>
                  <td><strong>{click.label || "(no text)"}</strong></td>
                  <td><span className={view.tag} data-kind={click.kind}>{kindLabel[click.kind] || click.kind}</span></td>
                  <td className={view.muted}>{click.href || "—"}</td>
                  <td><Link href={href({ page: click.path })} className={view.rowLink}>{click.path}</Link></td>
                  <td>{click.count} <small className={view.muted}>by {plural(click.visitors, "visitor")}</small></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <Empty>No clicks recorded in this period.</Empty>}
      </section>
    </div>
  );
}

function Audience({ report, href }: { report: AnalyticsReport; href: Href }) {
  const deviceTotal = report.devices.reduce((sum, row) => sum + row.visitors, 0);
  return (
    <div className={view.columns}>
      <section className={view.card}>
        <div className={view.cardHead}><h2>Traffic sources</h2><span>Where visits started</span></div>
        <p className={view.hint}>ChatGPT, Perplexity, Claude and Gemini show up here when an AI answer links to you.</p>
        {report.sources.length ? <Bars rows={report.sources.map((row) => ({ key: row.key, value: row.visitors }))} hrefFor={(key) => href({ source: key })} format={sourceName} /> : <Empty>No visits yet.</Empty>}
      </section>
      <section className={view.card}>
        <div className={view.cardHead}><h2>Locations</h2><span>Visitors by country and city</span></div>
        {report.locations.length ? (
          <Bars
            rows={report.locations.map((row) => ({ key: row.country, value: row.visitors, note: row.cities.map((city) => city.city).join(" · ") || undefined }))}
            hrefFor={(code) => href({ country: code })}
            format={(code) => <>{flag(code)} {countryName(code)}</>}
          />
        ) : <Empty>No location data yet. Locations come from Vercel, so they appear on the live site only.</Empty>}
      </section>
      <section className={`${view.card} ${view.wide}`}>
        <div className={view.cardHead}><h2>Devices</h2><span>{deviceTotal ? "Click a device to filter" : ""}</span></div>
        {deviceTotal ? (
          <>
            <div className={view.segmented} role="img" aria-label={report.devices.map((row) => `${row.key} ${Math.round((row.visitors / deviceTotal) * 100)}%`).join(", ")}>
              {report.devices.map((row) => {
                const share = Math.round((row.visitors / deviceTotal) * 100);
                return <Link key={row.key} href={href({ device: row.key })} style={{ flexGrow: row.visitors, background: deviceColor[row.key] || "#8a90a6" }} title={`${row.key}: ${row.visitors} (${share}%)`}>{share >= 12 ? `${share}%` : ""}</Link>;
              })}
            </div>
            <ul className={view.legend}>{report.devices.map((row) => <li key={row.key}><i style={{ background: deviceColor[row.key] || "#8a90a6" }} />{row.key} <b>{row.visitors}</b></li>)}</ul>
            <div className={view.split}>
              <div><h3>Browsers</h3><Bars rows={report.browsers.map((row) => ({ key: row.key, value: row.visitors }))} /></div>
              <div><h3>Operating systems</h3><Bars rows={report.systems.map((row) => ({ key: row.key, value: row.visitors }))} /></div>
            </div>
          </>
        ) : <Empty>No visits yet.</Empty>}
      </section>
    </div>
  );
}

function Visitors({ report, visitor, requested, href }: { report: AnalyticsReport; visitor: VisitorDetail | null; requested?: string; href: Href }) {
  if (requested) {
    if (!visitor) return <section className={view.card}><h2>Visitor not found</h2><Empty>This visit is outside the selected range. <Link href={href({ visitor: undefined })}>Back to all visitors</Link></Empty></section>;
    return (
      <section className={`${view.card} ${view.wide}`}>
        <Link href={href({ visitor: undefined })} className={view.back}>← All visitors</Link>
        <div className={view.profile}>
          <div className={view.avatar} aria-hidden="true">{flag(visitor.country)}</div>
          <div>
            <h2>{place(visitor)}</h2>
            <p className={view.muted}>{visitor.device} · {visitor.browser} · {visitor.os} · arrived from <b>{sourceName(visitor.source)}</b></p>
          </div>
        </div>
        <dl className={view.facts}>
          <div><dt>Pages</dt><dd>{visitor.pages}</dd></div>
          <div><dt>Clicks</dt><dd>{visitor.clicks}</dd></div>
          <div><dt>Time on site</dt><dd>{duration(visitor.seconds)}</dd></div>
          <div><dt>First seen</dt><dd>{clock(visitor.first)}</dd></div>
          <div><dt>Last seen</dt><dd>{ago(visitor.last)}</dd></div>
        </dl>
        <ol className={view.timeline}>
          {visitor.events.map((event, index) => {
            const at = new Date(event.ts).getTime();
            const before = index ? new Date(visitor.events[index - 1].ts).getTime() : at;
            const gap = at - before > 60000 ? Math.round((at - before) / 60000) : 0;
            return (
              <li key={`${event.ts}${index}`} data-type={event.type}>
                <time>{time(event.ts)}{gap ? <small>+{gap} min</small> : null}</time>
                {event.type === "pageview"
                  ? <div>Opened <Link href={href({ visitor: undefined, page: event.path, tab: "overview" })} className={view.rowLink}>{pageName(event.path)}</Link>{event.seconds ? <span className={view.muted}> · read for {duration(event.seconds)}</span> : null}</div>
                  : <div>Clicked <b>{event.label || "(no text)"}</b> <span className={view.tag} data-kind={event.kind}>{kindLabel[event.kind || ""] || "Click"}</span>{event.href && <span className={view.muted}> → {event.href}</span>}</div>}
              </li>
            );
          })}
        </ol>
      </section>
    );
  }
  return (
    <section className={`${view.card} ${view.wide}`}>
      <div className={view.cardHead}><h2>Visitors</h2><span>One row per anonymous visitor per day. Click to replay their visit.</span></div>
      {report.visitors.length ? (
        <ol className={view.people}>
          {report.visitors.map((person) => (
            <li key={person.vid}>
              <Link href={href({ visitor: person.vid })}>
                <span className={view.personFlag} aria-hidden="true">{flag(person.country)}</span>
                <span className={view.personMain}><b>{place(person)}</b><small>{person.device} · {person.browser} · from {sourceName(person.source)}</small></span>
                <span className={view.personPath}><small>Landed on</small>{pageName(person.landing)}{person.exit && person.exit !== person.landing && <><small>left from</small>{pageName(person.exit)}</>}</span>
                <span className={view.personStats}><b>{plural(person.pages, "page")}</b><small>{duration(person.seconds)} · {ago(person.last)}</small></span>
              </Link>
            </li>
          ))}
        </ol>
      ) : <Empty>No visitors in this period yet.</Empty>}
    </section>
  );
}

function Crawlers({ report }: { report: AnalyticsReport }) {
  return (
    <section className={`${view.card} ${view.wide}`}>
      <div className={view.cardHead}><h2>Search engines &amp; AI bots</h2><span>{plural(report.crawlTotal, "request")}</span></div>
      <p className={view.hint}>Bots that read your pages. Regular visits from Googlebot, Bingbot and AI assistants mean you are indexed and can be cited in answers. Bots are never counted as visitors.</p>
      {report.crawlKinds.length > 0 && <ul className={view.kindRow}>{report.crawlKinds.map((kind) => <li key={kind.kind}><b>{kind.visits}</b>{crawlerKind[kind.kind] || kind.kind}</li>)}</ul>}
      {report.crawlers.length ? (
        <div className={view.tableScroll}>
          <table className={view.table}>
            <thead><tr><th>Bot</th><th>Type</th><th>Requests</th><th>Last seen</th><th>Last page</th></tr></thead>
            <tbody>{report.crawlers.map((crawler) => (
              <tr key={crawler.bot}><td><strong>{crawler.bot}</strong></td><td><span className={view.tag} data-kind={crawler.kind}>{crawlerKind[crawler.kind] || crawler.kind}</span></td><td>{crawler.visits}</td><td>{clock(crawler.last)}</td><td className={view.muted}>{crawler.lastPath}</td></tr>
            ))}</tbody>
          </table>
        </div>
      ) : <Empty>No bot visits recorded in this period yet.</Empty>}
    </section>
  );
}

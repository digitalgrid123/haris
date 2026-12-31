import { BackLink } from "@/components/ui/BackLink";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { TrafficChart } from "@/components/admin/analytics/TrafficChart";
import { readingMinutes } from "@/config/blog";
import { getPostReport } from "@/server/analytics/blog-report";
import { ranges, type RangeKey } from "@/server/analytics/report";
import { getAdminSession } from "@/server/auth/admin";
import { blogCollection } from "@/server/services/blog";
import { Bars, Delta, Empty, clock, countryName, duration, flag, sourceName } from "../../../analytics/blocks";
import view from "../../../analytics/analytics.module.css";
import styles from "../../../admin.module.css";
import blog from "../../blog-admin.module.css";

export const metadata = { title: "Post stats" };

export default async function PostStatsPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ range?: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const { slug } = await params;
  const query = (await searchParams).range;
  const range: RangeKey = query && Object.hasOwn(ranges, query) ? (query as RangeKey) : "30d";
  const post = await (await blogCollection()).findOne({ _id: slug });
  if (!post) notFound();
  const report = await getPostReport(range, slug).catch(() => null);
  const title = post.content?.title || post.draft?.title || slug;
  const share = (value: number) => (report?.measured ? Math.round((value / report.measured) * 100) : 0);
  const bars = (rows: { label: string; views: number }[]) => <Bars max={report?.measured || 1} rows={rows.map((row) => ({ key: row.label, value: row.views, note: `${share(row.views)}% of views` }))} />;
  return <div className={view.root}>
    <div className={styles.titleRow}><div><BackLink href={`/admin/blog?range=${range}`}>All posts</BackLink><h1 className={blog.statsTitle}>{title}</h1><p className={styles.muted}>/blog/{slug} · {readingMinutes((post.content || post.draft)?.body || "")} min read</p></div><div className={styles.toolbarActions}>{post.published && <a className={styles.secondaryButton} href={`/blog/${slug}`} target="_blank" rel="noopener noreferrer">View post</a>}<Link className={styles.secondaryButton} href={`/admin/blog/${slug}`}>Edit</Link></div></div>
    <div className={blog.bar}><p>Live visitor data, last {ranges[range].label}</p><nav className={view.ranges} aria-label="Date range">{(Object.keys(ranges) as RangeKey[]).map((key) => <Link key={key} href={`?range=${key}`} aria-current={key === range ? "page" : undefined}>{ranges[key].label}</Link>)}</nav></div>
    {!report ? <section className={view.card}><h2>The numbers could not be loaded</h2><Empty>Refresh the page in a minute.</Empty></section> : <>
      <div className={view.kpis}>{([
        ["Impressions", report.now.impressions, report.before.impressions],
        ["Clicks to this post", report.now.opens, report.before.opens],
        ["Views", report.now.views, report.before.views],
        ["Visitors", report.now.visitors, report.before.visitors],
        ["Time per view", report.now.avgSeconds, report.before.avgSeconds, duration],
        ["Total reading time", report.now.totalSeconds, report.before.totalSeconds, duration],
        ["Average scroll (%)", report.now.avgScroll, report.before.avgScroll],
        ["Went to your portfolio", report.now.toPortfolio, report.before.toPortfolio],
      ] as [string, number, number, ((value: number) => string)?][]).map(([label, now, before, format]) => <div key={label} className={view.kpi}><span>{label}</span><strong>{format ? format(now) : now.toLocaleString()}</strong><Delta now={now} before={before} /></div>)}</div>
      <section className={view.card}><div className={view.cardHead}><h2>Visitors {range === "24h" ? "per hour" : "per day"}</h2></div><TrafficChart series={report.series} hourly={range === "24h"} /></section>
      <div className={view.columns}>
        <section className={view.card}><div className={view.cardHead}><h2>Time spent reading</h2><span>Only while the tab is in view</span></div>{report.measured ? bars(report.time) : <Empty>No reading time recorded yet.</Empty>}</section>
        <section className={view.card}><div className={view.cardHead}><h2>How far people scrolled</h2><span>The end includes the footer</span></div>{report.measured ? bars(report.depth) : <Empty>No scrolling recorded yet.</Empty>}</section>
        <section className={view.card}><div className={view.cardHead}><h2>Where readers came from</h2><span>Visits that started here</span></div>{report.sources.length ? <Bars rows={report.sources} format={sourceName} /> : <Empty>No visits have started on this post yet.</Empty>}</section>
        <section className={view.card}><div className={view.cardHead}><h2>Shown on your site</h2><span>Clicks from each page</span></div>{report.shownOn.length ? <Bars rows={report.shownOn.map((row) => ({ key: row.path, value: row.impressions, note: `${row.opens} ${row.opens === 1 ? "click" : "clicks"}` }))} /> : <Empty>No impressions yet.</Empty>}</section>
        <section className={view.card}><div className={view.cardHead}><h2>Countries</h2></div>{report.countries.length ? <Bars rows={report.countries} format={(code) => <>{flag(code)} {countryName(code)}</>} /> : <Empty>No visitors yet.</Empty>}</section>
        <section className={view.card}><div className={view.cardHead}><h2>Devices</h2></div>{report.devices.length ? <Bars rows={report.devices} /> : <Empty>No visitors yet.</Empty>}</section>
        <section className={view.card}><div className={view.cardHead}><h2>Clicked in this post</h2></div>{report.clicks.length ? <ul className={blog.clicks}>{report.clicks.map((click) => <li key={`${click.label}${click.href}`}><span>{click.label || "(no text)"}<small>{click.href || "Button"}</small></span><strong>{click.count}</strong></li>)}</ul> : <Empty>No clicks yet.</Empty>}</section>
        <section className={view.card}><div className={view.cardHead}><h2>Search and AI bots</h2><span>Not counted as visitors</span></div>{report.bots.length ? <ul className={blog.clicks}>{report.bots.map((bot) => <li key={bot.bot}><span>{bot.bot}<small>Last visit {clock(bot.last)}</small></span><strong>{bot.visits}</strong></li>)}</ul> : <Empty>No bot has read this post yet. Submit your sitemap in Search Console to speed this up.</Empty>}</section>
      </div>
      <p className={view.footnote}>Real visitors on the live site only: localhost, bots and your own signed-in visits are left out. A visitor gets a new anonymous id each day, so someone who returns tomorrow counts again. Times are Pakistan time.</p>
    </>}
  </div>;
}

import "server-only";
import type { Filter as MongoFilter } from "mongodb";
import { getDatabase } from "@/server/db/mongodb";
import { eventsCollection, type AnalyticsEvent } from "./events";
import type { CrawlEntry } from "./crawls";

export const ranges = { "24h": { label: "24 hours", days: 1 }, "7d": { label: "7 days", days: 7 }, "30d": { label: "30 days", days: 30 }, "90d": { label: "90 days", days: 90 } } as const;
export type RangeKey = keyof typeof ranges;
export const TIME_ZONE = "Asia/Karachi";

/** Drill-down filters. Every number on the dashboard is computed inside the same filter, so they always agree. */
export type ReportFilter = { page?: string; source?: string; country?: string; device?: string };

type Count = { key: string; visitors: number; views: number };
type TimelineEvent = { ts: string; type: string; path: string; label?: string; kind?: string; href?: string; seconds?: number };
export type VisitorSummary = { vid: string; first: string; last: string; country: string; region: string; city: string; device: string; browser: string; os: string; source: string; pages: number; clicks: number; seconds: number; landing: string; exit: string };
export type VisitorDetail = VisitorSummary & { events: TimelineEvent[] };
type Totals = { visitors: number; pageviews: number; clicks: number; contactClicks: number; avgSeconds: number; avgScroll: number; bounceRate: number };

export type AnalyticsReport = {
  range: RangeKey;
  live: number;
  totals: Totals;
  previous: Totals;
  series: { bucket: string; visitors: number; pageviews: number }[];
  pages: { path: string; views: number; visitors: number; avgSeconds: number; avgScroll: number }[];
  sources: Count[];
  locations: { country: string; visitors: number; cities: { city: string; visitors: number }[] }[];
  devices: Count[];
  browsers: Count[];
  systems: Count[];
  clicks: { kind: string; label: string; href: string; path: string; count: number; visitors: number }[];
  funnel: { label: string; visitors: number }[];
  feed: { ts: string; type: string; path: string; label?: string; kind?: string; vid: string; country: string; city: string; device: string }[];
  visitors: VisitorSummary[];
  crawlers: { bot: string; kind: string; visits: number; last: string; lastPath: string }[];
  crawlTotal: number;
  crawlKinds: { kind: string; visits: number }[];
};

const iso = (value: Date) => value.toISOString();
const CONTACT_LABEL = /contact|get in touch|hire|email|let'?s talk|message/i;

export async function scopeFor(filter: ReportFilter, inRange: MongoFilter<AnalyticsEvent>) {
  const events = await eventsCollection();
  const scope: MongoFilter<AnalyticsEvent> = {};
  if (filter.country) scope.country = filter.country;
  if (filter.device) scope.device = filter.device;
  if (filter.source) {
    // A source belongs to the first page view of a visit, so the filter keeps every event of those visitors.
    const vids = await events.distinct("vid", { ...inRange, type: "pageview", entry: true, source: filter.source });
    scope.vid = { $in: vids };
  }
  return scope;
}

async function totalsFor(match: MongoFilter<AnalyticsEvent>): Promise<Totals> {
  const events = await eventsCollection();
  const [people, engagement] = await Promise.all([
    events.aggregate<{ visitors: number; pageviews: number; clicks: number; contactClicks: number; single: number }>([
      { $match: match },
      { $group: { _id: "$vid", pageviews: { $sum: { $cond: [{ $eq: ["$type", "pageview"] }, 1, 0] } }, clicks: { $sum: { $cond: [{ $eq: ["$type", "click"] }, 1, 0] } }, contactClicks: { $sum: { $cond: [{ $eq: ["$kind", "contact"] }, 1, 0] } } } },
      { $match: { pageviews: { $gt: 0 } } },
      { $group: { _id: null, visitors: { $sum: 1 }, pageviews: { $sum: "$pageviews" }, clicks: { $sum: "$clicks" }, contactClicks: { $sum: "$contactClicks" }, single: { $sum: { $cond: [{ $eq: ["$pageviews", 1] }, 1, 0] } } } },
    ]).toArray().then((rows) => rows[0]),
    events.aggregate<{ avgSeconds: number; avgScroll: number }>([
      { $match: { ...match, type: "engage" } },
      { $group: { _id: "$pv", seconds: { $sum: "$seconds" }, scroll: { $max: "$scroll" } } },
      { $group: { _id: null, avgSeconds: { $avg: "$seconds" }, avgScroll: { $avg: "$scroll" } } },
    ]).toArray().then((rows) => rows[0]),
  ]);
  return {
    visitors: people?.visitors || 0,
    pageviews: people?.pageviews || 0,
    clicks: people?.clicks || 0,
    contactClicks: people?.contactClicks || 0,
    avgSeconds: Math.round(engagement?.avgSeconds || 0),
    avgScroll: Math.round(engagement?.avgScroll || 0),
    bounceRate: people?.visitors ? Math.round((people.single / people.visitors) * 100) : 0,
  };
}

function summarize(row: { _id: string; events: (TimelineEvent & { ts: Date })[]; country: string; region: string; city: string; device: string; browser: string; os: string; source?: string }): VisitorDetail {
  const timeline: TimelineEvent[] = [];
  for (const event of row.events) {
    if (event.type === "engage") {
      // Time on page is folded into the page view it belongs to, so the timeline stays readable.
      const view = [...timeline].reverse().find((item) => item.type === "pageview" && item.path === event.path);
      if (view) view.seconds = (view.seconds || 0) + (event.seconds || 0);
      continue;
    }
    timeline.push({ ts: iso(event.ts), type: event.type, path: event.path, label: event.label, kind: event.kind, href: event.href });
  }
  const views = timeline.filter((item) => item.type === "pageview");
  return {
    vid: row._id, country: row.country, region: row.region, city: row.city, device: row.device, browser: row.browser, os: row.os, source: row.source || "Direct",
    first: timeline[0]?.ts || "", last: timeline.at(-1)?.ts || "",
    pages: views.length, clicks: timeline.length - views.length,
    seconds: views.reduce((sum, item) => sum + (item.seconds || 0), 0),
    landing: views[0]?.path || "", exit: views.at(-1)?.path || "",
    events: timeline,
  };
}

const visitorGroup = {
  $group: {
    _id: "$vid",
    country: { $first: "$country" }, region: { $first: "$region" }, city: { $first: "$city" },
    device: { $first: "$device" }, browser: { $first: "$browser" }, os: { $first: "$os" },
    source: { $max: "$source" },
    events: { $push: { ts: "$ts", type: "$type", path: "$path", label: "$label", kind: "$kind", href: "$href", seconds: "$seconds" } },
  },
};

export async function getAnalyticsReport(range: RangeKey, filter: ReportFilter = {}): Promise<AnalyticsReport> {
  const hourly = range === "24h";
  const span = ranges[range].days * 86400000;
  const since = new Date(Date.now() - span);
  const events = await eventsCollection();
  const crawls = (await getDatabase()).collection<CrawlEntry>("analytics_crawls");
  const inRange: MongoFilter<AnalyticsEvent> = { ts: { $gte: since } };
  const scope = await scopeFor(filter, inRange);
  const base: MongoFilter<AnalyticsEvent> = { ...inRange, ...scope };
  // A page filter narrows page-level numbers to that page, but visitor lists keep everyone who opened it.
  const scoped: MongoFilter<AnalyticsEvent> = filter.page ? { ...base, path: filter.page } : base;
  const views: MongoFilter<AnalyticsEvent> = { ...scoped, type: "pageview" };
  const pageVisitors = filter.page ? await events.distinct("vid", views) : null;
  const people: MongoFilter<AnalyticsEvent> = pageVisitors ? { ...base, vid: { $in: pageVisitors } } : base;

  const previousScope = await scopeFor(filter, { ts: { $gte: new Date(since.getTime() - span), $lt: since } });
  const previousMatch: MongoFilter<AnalyticsEvent> = { ts: { $gte: new Date(since.getTime() - span), $lt: since }, ...previousScope, ...(filter.page ? { path: filter.page } : {}) };

  const byVisitors = (field: keyof AnalyticsEvent, match: MongoFilter<AnalyticsEvent>, limit = 10) => events.aggregate<Count>([
    { $match: match },
    { $group: { _id: `$${field}`, visitors: { $addToSet: "$vid" }, views: { $sum: 1 } } },
    { $project: { _id: 0, key: { $ifNull: ["$_id", ""] }, visitors: { $size: "$visitors" }, views: 1 } },
    { $sort: { visitors: -1, views: -1 } },
    { $limit: limit },
  ]).toArray();

  const distinctCount = (match: MongoFilter<AnalyticsEvent>) => events.distinct("vid", match).then((list) => list.length);

  const [live, totals, previous, series, pages, pageEngagement, sources, locations, devices, browsers, systems, clicks, funnel, feed, visitors, crawlers, crawlTotal, crawlKinds] = await Promise.all([
    distinctCount({ ...scoped, ts: { $gte: new Date(Date.now() - 5 * 60000) } }),
    totalsFor(scoped),
    totalsFor(previousMatch),
    events.aggregate<{ _id: Date; visitors: number; pageviews: number }>([
      { $match: views },
      { $group: { _id: { $dateTrunc: { date: "$ts", unit: hourly ? "hour" : "day", timezone: TIME_ZONE } }, visitors: { $addToSet: "$vid" }, pageviews: { $sum: 1 } } },
      { $project: { visitors: { $size: "$visitors" }, pageviews: 1 } },
      { $sort: { _id: 1 } },
    ]).toArray(),
    events.aggregate<{ _id: string; views: number; visitors: number }>([
      { $match: { ...base, type: "pageview" } },
      { $group: { _id: "$path", views: { $sum: 1 }, visitors: { $addToSet: "$vid" } } },
      { $project: { views: 1, visitors: { $size: "$visitors" } } },
      { $sort: { views: -1 } },
      { $limit: 30 },
    ]).toArray(),
    events.aggregate<{ _id: string; avgSeconds: number; avgScroll: number }>([
      { $match: { ...base, type: "engage" } },
      { $group: { _id: { pv: "$pv", path: "$path" }, seconds: { $sum: "$seconds" }, scroll: { $max: "$scroll" } } },
      { $group: { _id: "$_id.path", avgSeconds: { $avg: "$seconds" }, avgScroll: { $avg: "$scroll" } } },
    ]).toArray(),
    byVisitors("source", { ...views, entry: true }),
    events.aggregate<{ _id: { country: string; city: string }; visitors: string[] }>([
      { $match: views },
      { $group: { _id: { country: "$country", city: "$city" }, visitors: { $addToSet: "$vid" } } },
    ]).toArray(),
    byVisitors("device", views, 3),
    byVisitors("browser", views, 6),
    byVisitors("os", views, 6),
    events.aggregate<{ _id: { kind: string; label: string; href: string; path: string }; count: number; visitors: string[] }>([
      { $match: { ...scoped, type: "click" } },
      { $group: { _id: { kind: "$kind", label: { $ifNull: ["$label", ""] }, href: { $ifNull: ["$href", ""] }, path: "$path" }, count: { $sum: 1 }, visitors: { $addToSet: "$vid" } } },
      { $sort: { count: -1 } },
      { $limit: 25 },
    ]).toArray(),
    Promise.all([
      distinctCount({ ...people, type: "pageview" }),
      distinctCount({ ...people, type: "pageview", path: { $regex: "^/work(/|$)" } }),
      distinctCount({ ...people, type: "pageview", path: { $regex: "^/work/." } }),
      distinctCount({ ...people, type: "click", kind: "outbound" }),
      distinctCount({ ...people, type: "click", $or: [{ kind: "contact" }, { label: { $regex: CONTACT_LABEL.source, $options: "i" } }] }),
    ]).then(([all, work, project, outbound, contact]) => [
      { label: "Visited the site", visitors: all },
      { label: "Opened the Work page", visitors: work },
      { label: "Read a case study", visitors: project },
      { label: "Clicked a live site or code link", visitors: outbound },
      { label: "Reached out (email, phone or contact)", visitors: contact },
    ]),
    events.find({ ...scoped, type: { $in: ["pageview", "click"] } }, { projection: { ts: 1, type: 1, path: 1, label: 1, kind: 1, vid: 1, country: 1, city: 1, device: 1 } }).sort({ ts: -1 }).limit(7).toArray(),
    events.aggregate<Parameters<typeof summarize>[0]>([
      { $match: { ...people, type: { $in: ["pageview", "click", "engage"] } } },
      { $sort: { ts: 1 } },
      visitorGroup,
      { $addFields: { last: { $max: "$events.ts" } } },
      { $sort: { last: -1 } },
      { $limit: 40 },
    ]).toArray(),
    crawls.aggregate<{ _id: string; kind: string; visits: number; last: Date; lastPath: string }>([
      { $match: { ts: { $gte: since }, ...(filter.page ? { path: filter.page } : {}) } },
      { $sort: { ts: 1 } },
      { $group: { _id: "$bot", kind: { $last: "$kind" }, visits: { $sum: 1 }, last: { $max: "$ts" }, lastPath: { $last: "$path" } } },
      { $sort: { visits: -1 } },
      { $limit: 30 },
    ]).toArray(),
    crawls.countDocuments({ ts: { $gte: since }, ...(filter.page ? { path: filter.page } : {}) }),
    crawls.aggregate<{ _id: string; visits: number }>([
      { $match: { ts: { $gte: since } } },
      { $group: { _id: "$kind", visits: { $sum: 1 } } },
      { $sort: { visits: -1 } },
    ]).toArray(),
  ]);

  const engagementByPath = new Map(pageEngagement.map((row) => [row._id, row]));
  const countries = new Map<string, { visitors: Set<string>; cities: Map<string, number> }>();
  for (const row of locations) {
    const entry = countries.get(row._id.country) || { visitors: new Set<string>(), cities: new Map<string, number>() };
    row.visitors.forEach((vid) => entry.visitors.add(vid));
    if (row._id.city) entry.cities.set(row._id.city, row.visitors.length);
    countries.set(row._id.country, entry);
  }

  return {
    range, live, totals, previous,
    series: fillSeries(series.map((row) => ({ bucket: iso(row._id), visitors: row.visitors, pageviews: row.pageviews })), since, hourly),
    pages: pages.map((row) => ({ path: row._id, views: row.views, visitors: row.visitors, avgSeconds: Math.round(engagementByPath.get(row._id)?.avgSeconds || 0), avgScroll: Math.round(engagementByPath.get(row._id)?.avgScroll || 0) })),
    sources,
    locations: [...countries.entries()].map(([country, entry]) => ({ country, visitors: entry.visitors.size, cities: [...entry.cities.entries()].map(([city, count]) => ({ city, visitors: count })).sort((a, b) => b.visitors - a.visitors).slice(0, 4) })).sort((a, b) => b.visitors - a.visitors).slice(0, 12),
    devices, browsers, systems,
    clicks: clicks.map((row) => ({ ...row._id, count: row.count, visitors: row.visitors.length })),
    funnel,
    feed: feed.map((event) => ({ ts: iso(event.ts), type: event.type, path: event.path, label: event.label, kind: event.kind, vid: event.vid, country: event.country, city: event.city, device: event.device })),
    visitors: visitors.map((row) => { const { events: _events, ...summary } = summarize(row); void _events; return summary; }).filter((visitor) => visitor.pages > 0),
    crawlers: crawlers.map((row) => ({ bot: row._id, kind: row.kind, visits: row.visits, last: iso(row.last), lastPath: row.lastPath })),
    crawlTotal,
    crawlKinds: crawlKinds.map((row) => ({ kind: row._id, visits: row.visits })),
  };
}

/** Everything one anonymous visitor did inside the range, in order. */
export async function getVisitorDetail(range: RangeKey, vid: string): Promise<VisitorDetail | null> {
  if (!/^[a-f0-9]{16}$/.test(vid)) return null;
  const events = await eventsCollection();
  const [row] = await events.aggregate<Parameters<typeof summarize>[0]>([
    { $match: { vid, ts: { $gte: new Date(Date.now() - ranges[range].days * 86400000) }, type: { $in: ["pageview", "click", "engage"] } } },
    { $sort: { ts: 1 } },
    visitorGroup,
  ]).toArray();
  return row ? summarize(row) : null;
}

/** Adds empty buckets so quiet days show as zero instead of disappearing from the chart. */
export function fillSeries(rows: { bucket: string; visitors: number; pageviews: number }[], since: Date, hourly: boolean) {
  const step = hourly ? 3600000 : 86400000;
  const key = (date: Date) => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const get = (type: string) => parts.find((part) => part.type === type)?.value;
    return hourly ? `${get("year")}-${get("month")}-${get("day")} ${get("hour")}` : `${get("year")}-${get("month")}-${get("day")}`;
  };
  const known = new Map(rows.map((row) => [key(new Date(row.bucket)), row]));
  const result: { bucket: string; visitors: number; pageviews: number }[] = [];
  for (let time = since.getTime(); time <= Date.now() + 1000; time += step) {
    const label = key(new Date(time));
    if (result.at(-1)?.bucket === label) continue;
    const row = known.get(label);
    result.push({ bucket: label, visitors: row?.visitors || 0, pageviews: row?.pageviews || 0 });
  }
  return result;
}

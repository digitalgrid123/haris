import "server-only";
import type { Filter } from "mongodb";
import { blogPath } from "@/config/blog";
import { getDatabase } from "@/server/db/mongodb";
import type { CrawlEntry } from "./crawls";
import { eventsCollection, type AnalyticsEvent } from "./events";
import { fillSeries, ranges, TIME_ZONE, type RangeKey } from "./report";

export type PostNumbers = {
  impressions: number; // times a card for the post was on screen
  opens: number; // clicks on the post from another page of the site
  views: number;
  visitors: number;
  avgSeconds: number;
  totalSeconds: number;
  avgScroll: number;
  clicks: number; // clicks made inside the post
  toPortfolio: number; // visitors who went from the post to a portfolio page
};
const none: PostNumbers = { impressions: 0, opens: 0, views: 0, visitors: 0, avgSeconds: 0, totalSeconds: 0, avgScroll: 0, clicks: 0, toPortfolio: 0 };
const postPattern = /^\/blog\/[a-z0-9-]+$/;
const portfolioLink = { kind: "internal" as const, href: { $not: /^\/blog(\/|$)/ } };

/** Numbers for each post path between two moments. */
async function numbersFor(from: Date, to: Date, path?: string): Promise<Map<string, PostNumbers>> {
  const events = await eventsCollection();
  const ts = { $gte: from, $lt: to };
  const here: Filter<AnalyticsEvent> = { ts, path: path || { $regex: postPattern } };
  const target: Filter<AnalyticsEvent> = { ts, href: path || { $regex: postPattern } };
  const count = (match: Filter<AnalyticsEvent>, by: "$path" | "$href") => events.aggregate<{ _id: string; count: number; visitors: number }>([
    { $match: match },
    { $group: { _id: by, count: { $sum: 1 }, visitors: { $addToSet: "$vid" } } },
    { $project: { count: 1, visitors: { $size: "$visitors" } } },
  ]).toArray();
  const [impressions, opens, views, reading, clicks, portfolio] = await Promise.all([
    count({ ...target, type: "impression" }, "$href"),
    count({ ...target, type: "click", kind: "internal", $expr: { $ne: ["$path", "$href"] } }, "$href"),
    count({ ...here, type: "pageview" }, "$path"),
    events.aggregate<{ _id: string; avgSeconds: number; totalSeconds: number; avgScroll: number }>([
      { $match: { ...here, type: "engage" } },
      { $group: { _id: { pv: "$pv", path: "$path" }, seconds: { $sum: "$seconds" }, scroll: { $max: "$scroll" } } },
      { $group: { _id: "$_id.path", avgSeconds: { $avg: "$seconds" }, totalSeconds: { $sum: "$seconds" }, avgScroll: { $avg: "$scroll" } } },
    ]).toArray(),
    count({ ...here, type: "click" }, "$path"),
    count({ ...here, type: "click", ...portfolioLink }, "$path"),
  ]);
  const result = new Map<string, PostNumbers>();
  const row = (key: string) => { const found = result.get(key) || { ...none }; result.set(key, found); return found; };
  for (const item of impressions) row(item._id).impressions = item.count;
  for (const item of opens) row(item._id).opens = item.count;
  for (const item of views) Object.assign(row(item._id), { views: item.count, visitors: item.visitors });
  for (const item of reading) Object.assign(row(item._id), { avgSeconds: Math.round(item.avgSeconds || 0), totalSeconds: Math.round(item.totalSeconds || 0), avgScroll: Math.round(item.avgScroll || 0) });
  for (const item of clicks) row(item._id).clicks = item.count;
  for (const item of portfolio) row(item._id).toPortfolio = item.visitors;
  return result;
}

const spanOf = (range: RangeKey) => ranges[range].days * 86400000;

export async function getBlogNumbers(range: RangeKey) {
  const now = Date.now();
  const numbers = await numbersFor(new Date(now - spanOf(range)), new Date(now + 1000));
  return (slug: string) => numbers.get(blogPath(slug)) || none;
}

export type PostReport = {
  now: PostNumbers;
  before: PostNumbers;
  series: { bucket: string; visitors: number; pageviews: number }[];
  time: { label: string; views: number }[];
  depth: { label: string; views: number }[];
  measured: number;
  sources: { key: string; value: number }[];
  countries: { key: string; value: number }[];
  devices: { key: string; value: number }[];
  shownOn: { path: string; impressions: number; opens: number }[];
  clicks: { label: string; href: string; count: number }[];
  bots: { bot: string; visits: number; last: string }[];
};

const timeBands = [[0, "Under 10 seconds"], [10, "10–30 seconds"], [30, "30–60 seconds"], [60, "1–3 minutes"], [180, "Over 3 minutes"]] as const;

export async function getPostReport(range: RangeKey, slug: string): Promise<PostReport> {
  const path = blogPath(slug);
  const span = spanOf(range);
  const until = new Date(Date.now() + 1000);
  const since = new Date(until.getTime() - span);
  const hourly = range === "24h";
  const events = await eventsCollection();
  const here: Filter<AnalyticsEvent> = { path, ts: { $gte: since } };
  const views: Filter<AnalyticsEvent> = { ...here, type: "pageview" };
  const top = (field: string, match: Filter<AnalyticsEvent>) => events.aggregate<{ key: string; value: number }>([
    { $match: match },
    { $group: { _id: field, visitors: { $addToSet: "$vid" } } },
    { $project: { _id: 0, key: { $ifNull: ["$_id", ""] }, value: { $size: "$visitors" } } },
    { $sort: { value: -1 } },
    { $limit: 8 },
  ]).toArray();
  const crawls = (await getDatabase()).collection<CrawlEntry>("analytics_crawls");
  const [current, previous, series, reading, sources, countries, devices, shown, clicks, bots] = await Promise.all([
    numbersFor(since, until, path),
    numbersFor(new Date(since.getTime() - span), since, path),
    events.aggregate<{ _id: Date; visitors: number; pageviews: number }>([
      { $match: views },
      { $group: { _id: { $dateTrunc: { date: "$ts", unit: hourly ? "hour" : "day", timezone: TIME_ZONE } }, visitors: { $addToSet: "$vid" }, pageviews: { $sum: 1 } } },
      { $project: { visitors: { $size: "$visitors" }, pageviews: 1 } },
    ]).toArray(),
    events.aggregate<{ seconds: number; scroll: number }>([
      { $match: { ...here, type: "engage" } },
      { $group: { _id: "$pv", seconds: { $sum: "$seconds" }, scroll: { $max: "$scroll" } } },
      { $limit: 50000 },
    ]).toArray(),
    // Visits that started on this post carry a source; opening it from another page of the site does not.
    top("$source", { ...views, entry: true }),
    top("$country", views),
    top("$device", views),
    events.aggregate<{ _id: string; impressions: number; opens: number }>([
      { $match: { href: path, ts: { $gte: since }, path: { $ne: path }, $or: [{ type: "impression" }, { type: "click", kind: "internal" }] } },
      { $group: { _id: "$path", impressions: { $sum: { $cond: [{ $eq: ["$type", "impression"] }, 1, 0] } }, opens: { $sum: { $cond: [{ $eq: ["$type", "click"] }, 1, 0] } } } },
      { $sort: { impressions: -1, opens: -1 } },
      { $limit: 10 },
    ]).toArray(),
    events.aggregate<{ _id: { label: string; href: string }; count: number }>([
      { $match: { ...here, type: "click" } },
      { $group: { _id: { label: { $ifNull: ["$label", ""] }, href: { $ifNull: ["$href", ""] } }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]).toArray(),
    crawls.aggregate<{ _id: string; visits: number; last: Date }>([
      { $match: { path, ts: { $gte: since } } },
      { $group: { _id: "$bot", visits: { $sum: 1 }, last: { $max: "$ts" } } },
      { $sort: { visits: -1 } },
      { $limit: 12 },
    ]).toArray(),
  ]);
  return {
    now: current.get(path) || none,
    before: previous.get(path) || none,
    series: fillSeries(series.map((row) => ({ bucket: row._id.toISOString(), visitors: row.visitors, pageviews: row.pageviews })), since, hourly),
    time: timeBands.map(([from, label], index) => ({ label, views: reading.filter((row) => row.seconds >= from && row.seconds < (timeBands[index + 1]?.[0] ?? Infinity)).length })),
    depth: [25, 50, 75, 100].map((mark) => ({ label: mark === 100 ? "The very end" : `${mark}% of the page`, views: reading.filter((row) => row.scroll >= (mark === 100 ? 98 : mark)).length })),
    measured: reading.length,
    sources, countries, devices,
    shownOn: shown.map((row) => ({ path: row._id, impressions: row.impressions, opens: row.opens })),
    clicks: clicks.map((row) => ({ ...row._id, count: row.count })),
    bots: bots.map((row) => ({ bot: row._id, visits: row.visits, last: row.last.toISOString() })),
  };
}

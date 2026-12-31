import "server-only";
import type { Filter } from "mongodb";
import { eventsCollection, type AnalyticsEvent } from "./events";
import { ranges, scopeFor, type RangeKey, type ReportFilter } from "./report";

type Item = { key: string; value: number };
export type CountryRow = {
  country: string; // ISO code, or "" when the location is unknown
  visitors: number;
  before: number; // visitors in the previous period of the same length
  views: number;
  avgSeconds: number;
  contacts: number; // visitors who used a contact link
  last: string;
  isNew: boolean; // never seen before this period
  cities: Item[];
  sources: Item[];
  pages: Item[];
  devices: Item[];
};
export type CountryReport = { rows: CountryRow[]; visitors: number };

export async function getCountryReport(range: RangeKey, filter: ReportFilter = {}): Promise<CountryReport> {
  const span = ranges[range].days * 86400000;
  const since = new Date(Date.now() - span);
  const earlier = new Date(since.getTime() - span);
  const events = await eventsCollection();
  // The map always shows every country, so a chosen country is not part of the filter here.
  const others: ReportFilter = { ...filter, country: undefined };
  const page = filter.page ? { path: filter.page } : {};
  const during = { ts: { $gte: since } };
  const previous = { ts: { $gte: earlier, $lt: since } };
  const [scope, previousScope] = await Promise.all([scopeFor(others, during), scopeFor(others, previous)]);
  const match: Filter<AnalyticsEvent> = { ...during, ...scope, ...page };
  const views: Filter<AnalyticsEvent> = { ...match, type: "pageview" };
  const top = (field: string, where: Filter<AnalyticsEvent>) => events.aggregate<{ _id: string; items: Item[] }>([
    { $match: where },
    { $group: { _id: { country: "$country", key: { $ifNull: [field, ""] } }, visitors: { $addToSet: "$vid" } } },
    { $project: { value: { $size: "$visitors" } } },
    { $sort: { value: -1, "_id.key": 1 } },
    { $group: { _id: "$_id.country", items: { $push: { key: "$_id.key", value: "$value" } } } },
    { $project: { items: { $slice: ["$items", 8] } } },
  ]).toArray().then((rows) => new Map(rows.map((row) => [row._id || "", row.items])));
  const visitors = (where: Filter<AnalyticsEvent>) => events.aggregate<{ _id: string; visitors: string[] }>([
    { $match: where },
    { $group: { _id: "$country", visitors: { $addToSet: "$vid" } } },
  ]).toArray().then((rows) => new Map(rows.map((row) => [row._id || "", row.visitors.length])));

  const [main, reading, before, seenBefore, contacts, cities, sources, pages, devices, total] = await Promise.all([
    events.aggregate<{ _id: string; views: number; visitors: string[]; last: Date }>([
      { $match: views },
      { $group: { _id: "$country", views: { $sum: 1 }, visitors: { $addToSet: "$vid" }, last: { $max: "$ts" } } },
    ]).toArray(),
    events.aggregate<{ _id: string; avgSeconds: number }>([
      { $match: { ...match, type: "engage" } },
      { $group: { _id: { country: "$country", pv: "$pv" }, seconds: { $sum: "$seconds" } } },
      { $group: { _id: "$_id.country", avgSeconds: { $avg: "$seconds" } } },
    ]).toArray(),
    visitors({ ...previous, ...previousScope, ...page, type: "pageview" }),
    events.distinct("country", { type: "pageview", ts: { $lt: since } }),
    visitors({ ...match, type: "click", kind: "contact" }),
    top("$city", views),
    top("$source", { ...views, entry: true }),
    top("$path", views),
    top("$device", views),
    events.distinct("vid", views),
  ]);
  const seconds = new Map(reading.map((row) => [row._id || "", row.avgSeconds]));
  const known = new Set(seenBefore);
  const rows = main.map((row): CountryRow => {
    const country = row._id || "";
    return {
      country,
      visitors: row.visitors.length,
      before: before.get(country) || 0,
      views: row.views,
      avgSeconds: Math.round(seconds.get(country) || 0),
      contacts: contacts.get(country) || 0,
      last: row.last.toISOString(),
      isNew: Boolean(country) && !known.has(country),
      cities: cities.get(country) || [],
      sources: sources.get(country) || [],
      pages: pages.get(country) || [],
      devices: devices.get(country) || [],
    };
  }).sort((a, b) => Number(!a.country) - Number(!b.country) || b.visitors - a.visitors || b.views - a.views);
  return { rows, visitors: total.length };
}

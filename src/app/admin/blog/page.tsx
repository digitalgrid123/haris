import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { getBlogNumbers } from "@/server/analytics/blog-report";
import { ranges, type RangeKey } from "@/server/analytics/report";
import { getAdminSession } from "@/server/auth/admin";
import { blogCollection } from "@/server/services/blog";
import { duration } from "../analytics/blocks";
import view from "../analytics/analytics.module.css";
import styles from "../admin.module.css";
import blog from "./blog-admin.module.css";

export default async function BlogAdminPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const query = (await searchParams).range;
  const range: RangeKey = query && Object.hasOwn(ranges, query) ? (query as RangeKey) : "30d";
  const [posts, numbersFor] = await Promise.all([
    (await blogCollection()).find({}, { projection: { "content.title": 1, "draft.title": 1, published: 1, publishedAt: 1, updatedAt: 1 } }).sort({ publishedAt: -1, updatedAt: -1 }).toArray(),
    getBlogNumbers(range).catch(() => null),
  ]);
  const rows = posts.map((post) => ({ post, numbers: numbersFor?.(post._id) }));
  const sum = (key: "impressions" | "opens" | "views" | "totalSeconds") => rows.reduce((total, row) => total + (row.numbers?.[key] || 0), 0);
  return <>
    <div className={styles.titleRow}><div><p className={styles.eyebrow}>Articles</p><h1>Blog<span>.</span></h1><p className={styles.muted}>Posts appear at /blog and in search. The portfolio does not link to them.</p></div><div className={styles.toolbarActions}><a className={styles.secondaryButton} href="/blog" target="_blank" rel="noopener noreferrer">View blog</a><Link className={styles.primaryButton} href="/admin/blog/new">New post</Link></div></div>
    {posts.length ? <div className={view.root}>
      <div className={blog.bar}><p>Live visitor data, last {ranges[range].label}</p><nav className={view.ranges} aria-label="Date range">{(Object.keys(ranges) as RangeKey[]).map((key) => <Link key={key} href={`/admin/blog?range=${key}`} aria-current={key === range ? "page" : undefined}>{ranges[key].label}</Link>)}</nav></div>
      {numbersFor ? <div className={view.kpis}>{[["Impressions", sum("impressions").toLocaleString()], ["Clicks to a post", sum("opens").toLocaleString()], ["Views", sum("views").toLocaleString()], ["Total reading time", duration(sum("totalSeconds"))]].map(([label, value]) => <div key={label} className={view.kpi}><span>{label}</span><strong>{value}</strong></div>)}</div> : <p className={view.empty} role="alert">The numbers could not be loaded. Refresh in a minute.</p>}
      <section className={view.card}><div className={view.tableScroll}><table className={`${view.table} ${blog.table}`}>
        <thead><tr><th>Post</th><th>Status</th><th>Impressions</th><th>Clicks</th><th>Views</th><th>Visitors</th><th>Time per view</th><th>Scrolled</th><th><span className={styles.visuallyHidden}>Actions</span></th></tr></thead>
        <tbody>{rows.map(({ post, numbers }) => <tr key={post._id}>
          <td><Link className={view.rowLink} href={`/admin/blog/${post._id}`}>{post.draft?.title || post.content?.title || post._id}</Link></td>
          <td><span className={styles.contentStatus} data-draft={!post.published || Boolean(post.draft)}>{!post.published ? "Draft" : post.draft ? "Live, edited" : "Live"}</span></td>
          <td>{numbers?.impressions.toLocaleString() ?? "–"}</td>
          <td>{numbers?.opens.toLocaleString() ?? "–"}{numbers && numbers.impressions > 0 && <small> {Math.round((numbers.opens / numbers.impressions) * 100)}%</small>}</td>
          <td>{numbers?.views.toLocaleString() ?? "–"}</td>
          <td>{numbers?.visitors.toLocaleString() ?? "–"}</td>
          <td>{numbers?.views ? duration(numbers.avgSeconds) : "–"}</td>
          <td>{numbers?.views ? `${numbers.avgScroll}%` : "–"}</td>
          <td className={blog.actions}><Link href={`/admin/blog/${post._id}/stats?range=${range}`} aria-label={`Stats for ${post.draft?.title || post.content?.title || post._id}`}>Stats</Link><Link href={`/admin/blog/${post._id}`} aria-label={`Edit ${post.draft?.title || post.content?.title || post._id}`}>Edit</Link></td>
        </tr>)}</tbody>
      </table></div></section>
      <p className={view.footnote}>An impression is a post card on screen for at least one second, on the blog page or under another post. The percentage is clicks per impression. Views also include people who arrive straight from Google or a shared link. Visits from localhost and your own signed-in visits are never counted. Impressions in Google results are in <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Search Console</a>.</p>
    </div> : <section className={styles.empty}><span className={styles.panelIcon}><AdminIcon name="blog" size={28} /></span><h2>Your first article starts here</h2><p>Write a post, save it as a draft and publish it when you are happy with it. Visitor numbers will appear here once it is live.</p><Link className={styles.primaryButton} href="/admin/blog/new">Write a post</Link></section>}
  </>;
}

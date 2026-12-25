import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/server/auth/admin";
import { getDatabase } from "@/server/db/mongodb";
import { MessageActions } from "@/components/admin/MessageActions";

import { AdminIcon } from "@/components/admin/AdminIcon";
import styles from "./admin.module.css";

type Message = { name: string; email: string; message: string; status: string; createdAt: Date };
type Props = { searchParams: Promise<{ status?: string; page?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  const query = await searchParams;
  const status = query.status === "read" || query.status === "unread" ? query.status : "all";
  const page = Math.min(10000, Math.max(1, Number.parseInt(query.page || "1", 10) || 1));
  const filter = status === "all" ? {} : { status };
  const collection = (await getDatabase()).collection<Message>("contact_messages");
  const [messages, total, unread, matching] = await Promise.all([
    collection.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 20).limit(20).toArray(),
    collection.countDocuments(),
    collection.countDocuments({ status: "unread" }),
    collection.countDocuments(filter),
  ]);
  const pages = Math.max(1, Math.ceil(matching / 20));
  const pageLink = (value: number) => `/admin?status=${status}&page=${value}`;
  return <>
    <div className={styles.titleRow}><div><p className={styles.eyebrow}>Hello, {session.username}</p><h1>Your inbox<span>.</span></h1><p className={styles.muted}>Good conversations start here.</p></div></div>
    <div className={styles.stats}><div><span>All inquiries <AdminIcon name="inbox" size={18} /></span><strong>{total.toLocaleString("en-US")}</strong><p>Every conversation, in one place</p></div><div data-highlight="true"><span>Waiting to be read <span className={styles.liveDot} /></span><strong>{unread.toLocaleString("en-US")}</strong><p>{unread ? "A few possibilities to explore" : "You’re all caught up"}</p></div><div><span>Read <AdminIcon name="check" size={18} /></span><strong>{(total - unread).toLocaleString("en-US")}</strong><p>Conversations you’ve opened</p></div></div>
    <nav className={styles.tabs} aria-label="Filter messages">{["all", "unread", "read"].map((value) => <Link key={value} href={`/admin?status=${value}`} aria-current={status === value ? "page" : undefined}>{value === "all" ? "All messages" : value === "unread" ? "Unread" : "Read"}</Link>)}<span>{matching} {matching === 1 ? "message" : "messages"}</span></nav>
    <div className={styles.messages}>
      {messages.length === 0 ? <section className={styles.empty}><span className={styles.panelIcon}><AdminIcon name="inbox" size={28} /></span><h2>{total === 0 ? "Room for something new." : "Nothing here for now."}</h2><p>{total === 0 ? "Your next inquiry will appear here when someone gets in touch." : "No messages match this view. Try another filter."}</p>{(page > 1 || status !== "all") && <Link href="/admin">View all messages</Link>}</section> : messages.map((message) => <article className={styles.messageCard} data-unread={message.status === "unread"} key={message._id.toHexString()}>
        <div className={styles.messageHeading}><div><span className={styles.avatar}>{message.name.slice(0, 1).toUpperCase()}</span><div><h2>{message.name}</h2><a href={`mailto:${encodeURIComponent(message.email)}`}>{message.email}</a></div></div><span className={styles.badge} data-unread={message.status === "unread"}>{message.status === "unread" ? "Unread" : "Read"}</span></div>
        <p className={styles.messageText}>{message.message}</p>
        <div className={styles.messageFooter}><time dateTime={message.createdAt.toISOString()}>{new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(message.createdAt)} PKT</time><MessageActions id={message._id.toHexString()} sender={message.name} status={message.status === "unread" ? "unread" : "read"} /></div>
      </article>)}
    </div>
    {pages > 1 && <nav className={styles.pagination} aria-label="Inbox pages">{page > 1 ? <Link href={pageLink(page - 1)}>Previous</Link> : <span />}<span>Page {page} of {pages}</span>{page < pages ? <Link href={pageLink(page + 1)}>Next</Link> : <span />}</nav>}
  </>;
}

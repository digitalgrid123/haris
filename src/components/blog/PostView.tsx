import Image from "next/image";
import Link from "next/link";
import { blogPath } from "@/config/blog";
import { person, site } from "@/config/site";
import type { BlogPost, BlogSummary } from "@/server/services/blog";
import { BlogShell, PostDate } from "./BlogShell";
import { CopyLink } from "./CopyLink";
import { InlineMarkdown, Markdown, parseMarkdown } from "./Markdown";
import { Outline } from "./Outline";
import { Sketch } from "./Sketch";
import styles from "./blog.module.css";

export function PostView({ post, related = [] }: { post: BlogPost; related?: BlogSummary[] }) {
  const parsed = parseMarkdown(post.body);
  const headings = [...parsed.outline, ...(post.faqs.length ? [{ id: "questions", text: "Questions people ask", depth: 2 }] : [])];
  const url = `${site.url}${blogPath(post.slug)}`;
  const updated = post.modifiedAt.slice(0, 10) > post.publishedAt.slice(0, 10);
  const outline = headings.length > 2 && headings;
  return (
    <BlogShell progress>
      <main id="blog-main">
        <article>
          <header className={styles.postHeader}>
            {post.tags.length > 0 && <p className={styles.tags}>{post.tags.join(" · ")}</p>}
            <h1>{post.title}</h1>
            <p className={styles.lead}>{post.description}</p>
            <div className={styles.byline}>
              <Image src={person.image} alt="" width={44} height={44} />
              <p><Link href="/about" rel="author">{person.fullName}</Link><span><PostDate iso={post.publishedAt} />{updated && <> · Updated <PostDate iso={post.modifiedAt} /></>} · {post.minutes} min read</span></p>
            </div>
          </header>
          {post.cover && <div className={styles.cover}><Sketch src={post.cover} alt={post.coverAlt} sizes="(max-width: 1160px) 100vw, 1120px" eager control /></div>}
          <div className={styles.layout} data-outline={Boolean(outline)}>
            {outline && <>
              <nav className={styles.outline} aria-label="On this page"><p>On this page</p><Outline headings={outline} /></nav>
              <details className={styles.outlineMobile}><summary>On this page</summary><ol>{outline.map((heading) => <li key={heading.id} data-depth={heading.depth}><a href={`#${heading.id}`}>{heading.text}</a></li>)}</ol></details>
            </>}
            <div className={styles.column}>
              {post.answer && <section className={styles.answer} aria-label="In short"><h2>In short</h2><p><InlineMarkdown text={post.answer} /></p></section>}
              {post.takeaways.length > 0 && <section className={styles.takeaways} aria-label="Worth remembering"><h2>Worth remembering</h2><ul>{post.takeaways.map((item) => <li key={item}><InlineMarkdown text={item} /></li>)}</ul></section>}
              <div className={styles.prose}><Markdown parsed={parsed} /></div>
              {post.faqs.length > 0 && <section className={styles.faqs} aria-labelledby="questions"><h2 id="questions">Questions people ask</h2>{post.faqs.map((faq) => <div key={faq.question}><h3>{faq.question}</h3><p><InlineMarkdown text={faq.answer} /></p></div>)}</section>}
              <div className={styles.share}><span>Share</span><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a><a href={`https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noopener noreferrer">X</a><CopyLink url={url} /></div>
              <aside className={styles.author}>
                <Image src={person.image} alt={person.fullName} width={72} height={72} />
                <div><h2>Written by {person.fullName}</h2><p>{person.jobTitle} in {person.locality}, building web apps, Shopify stores and AI features with React and Next.js.</p><p><Link href="/work">See my work</Link><Link href="/#contact">Start a project</Link></p></div>
              </aside>
            </div>
          </div>
        </article>
        {related.length > 0 && <section className={styles.related} aria-labelledby="related"><h2 id="related">Keep reading</h2><div>{related.map((item) => <PostCard key={item.slug} post={item} />)}</div></section>}
      </main>
    </BlogShell>
  );
}

export function PostCard({ post, lead = false }: { post: BlogSummary; lead?: boolean }) {
  return (
    <article className={styles.card} data-lead={lead || undefined} data-post={blogPath(post.slug)}>
      {post.cover && <div className={styles.cardCover}><Sketch src={post.cover} alt="" sizes={lead ? "(max-width: 860px) 100vw, 640px" : "(max-width: 700px) 100vw, 520px"} eager={lead} control={lead} /></div>}
      <div>
        <p className={styles.meta}>{post.tags[0] && <>{post.tags[0]} · </>}<PostDate iso={post.publishedAt} /> · {post.minutes} min read</p>
        <h3><Link href={blogPath(post.slug)}>{post.title}</Link></h3>
        <p>{post.description}</p>
      </div>
    </article>
  );
}

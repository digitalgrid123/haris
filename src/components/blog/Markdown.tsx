import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Lexer, type Token, type Tokens } from "marked";
import { slugify } from "@/config/blog";
import { highlight } from "@/server/blog-highlight";
import { AudioPlayer } from "./AudioPlayer";
import { CodeWindow, type CodeFile } from "./CodeWindow";
import { Sketch } from "./Sketch";
import { YouTube } from "./YouTube";
import styles from "./blog.module.css";

// Markdown is turned into React elements, never into an HTML string, so a post cannot inject markup or scripts.
// Media uses image syntax: ![Caption](file.mp4), ![Title](file.mp3), ![Title](https://youtu.be/ID).
export type Heading = { id: string; text: string; depth: number };

const entities: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": "\u00a0" };
const decode = (text: string) => text.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => entities[entity]);
const plainText = (tokens: Token[] = []): string => tokens.map((token) => ("tokens" in token && token.tokens ? plainText(token.tokens) : "text" in token ? decode(token.text) : "")).join("");

const headingIds = (tokens: Token[]) => {
  const used = new Map<string, number>();
  const ids = new Map<Token, Heading>();
  for (const token of tokens) {
    if (token.type !== "heading") continue;
    const text = plainText(token.tokens);
    const base = slugify(text) || "section";
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    // The page title is the only h1, so "#" in a post becomes an h2.
    ids.set(token, { id: count ? `${base}-${count + 1}` : base, text, depth: Math.min(4, Math.max(2, token.depth)) });
  }
  return ids;
};

export function parseMarkdown(body: string) {
  const tokens = Lexer.lex(body, { gfm: true });
  const headings = headingIds(tokens);
  return { tokens, headings, outline: [...headings.values()].filter((heading) => heading.depth <= 3) };
}

const safeHref = (href: string) => (/^(https?:|mailto:|\/(?!\/)|#)/i.test(href) ? href : "");
const safeSource = (href: string) => (/^(https:\/\/|\/(?!\/))/i.test(href) ? href : "");
export const youtubeId = (href: string) => href.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})(?:[?&#].*)?$/)?.[1] || "";
const extension = (href: string) => href.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase() || "";

function Media({ href, alt, title }: { href: string; alt: string; title?: string | null }) {
  const src = safeSource(href);
  if (!src) return null;
  const caption = alt && <figcaption>{alt}</figcaption>;
  const video = youtubeId(src);
  if (video) return <figure className={styles.figure}><YouTube id={video} title={alt || "Video"} />{caption}</figure>;
  const type = extension(src);
  if (["mp4", "webm"].includes(type)) return <figure className={styles.figure}><video className={styles.video} src={src} poster={title ? safeSource(title) || undefined : undefined} controls playsInline preload="metadata" aria-label={alt || "Video"} />{caption}</figure>;
  if (["mp3", "m4a", "wav", "ogg"].includes(type)) return <AudioPlayer src={src} title={alt || "Audio"} />;
  // Uploads carry their size after "#", which reserves the space and lets Next.js resize them.
  const size = src.match(/#(\d{1,5})x(\d{1,5})$/);
  const image = size && src.startsWith("/")
    ? src.slice(0, size.index).endsWith(".svg") ? <Sketch src={src.slice(0, size.index)} alt={alt} width={Number(size[1])} height={Number(size[2])} sizes="(max-width: 800px) 100vw, 720px" /> : <Image src={src.slice(0, size.index)} alt={alt} width={Number(size[1])} height={Number(size[2])} sizes="(max-width: 800px) 100vw, 720px" />
    // eslint-disable-next-line @next/next/no-img-element -- the size of an external image is not known here
    : <img src={src} alt={alt} loading="lazy" decoding="async" />;
  return <figure className={styles.figure}>{image}{caption}</figure>;
}

function inline(tokens: Token[] = []): ReactNode {
  return tokens.map((token, index) => {
    switch (token.type) {
      case "strong": return <strong key={index}>{inline(token.tokens)}</strong>;
      case "em": return <em key={index}>{inline(token.tokens)}</em>;
      case "del": return <del key={index}>{inline(token.tokens)}</del>;
      case "codespan": return <code key={index}>{decode(token.text)}</code>;
      case "br": return <br key={index} />;
      case "image": return <Media key={index} href={token.href} alt={decode(token.text)} title={token.title} />;
      case "link": {
        const href = safeHref(token.href);
        if (!href) return <Fragment key={index}>{inline(token.tokens)}</Fragment>;
        return href.startsWith("/") ? <Link key={index} href={href}>{inline(token.tokens)}</Link> : <a key={index} href={href} {...(/^https?:/i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inline(token.tokens)}</a>;
      }
      default: return <Fragment key={index}>{"tokens" in token && token.tokens ? inline(token.tokens) : decode("text" in token ? token.text : token.raw)}</Fragment>;
    }
  });
}

/** ```tsx title="app/page.tsx" {2,5-7} tab — consecutive blocks marked "tab" share one window. */
export function codeInfo(info = "") {
  const lang = info.match(/^[\w+#-]+/)?.[0].toLowerCase() || "text";
  const lines = new Set<number>();
  for (const part of info.match(/\{([\d,\s-]+)\}/)?.[1].split(",") || []) {
    const [from, to = from] = part.split("-").map(Number);
    for (let line = from; line <= Math.min(to, from + 500); line += 1) lines.add(line);
  }
  return { lang, title: info.match(/title="([^"]*)"/)?.[1] || "", lines, tab: /\stab(?:\s|$)/.test(info.replace(/"[^"]*"/g, "")) };
}

const shells = new Set(["bash", "sh", "shell", "zsh", "powershell", "console"]);
async function codeFile(token: Tokens.Code): Promise<CodeFile> {
  const info = codeInfo(token.lang);
  const lines = await highlight(token.text, info.lang);
  const shell = shells.has(info.lang);
  return {
    title: info.title || (shell ? "Terminal" : ""),
    lang: info.lang,
    code: token.text,
    numbered: !shell && lines.length > 1,
    view: lines.map((line, index) => (
      <span key={index} className={styles.line} data-marked={info.lines.has(index + 1) || undefined}>
        {line.map((part, partIndex) => <span key={partIndex} style={part.color ? { color: part.color } : undefined}>{part.content}</span>)}{"\n"}
      </span>
    )),
  };
}

const callouts: Record<string, string> = { NOTE: "Note", TIP: "Tip", IMPORTANT: "Important", WARNING: "Warning", CAUTION: "Caution" };

async function blocks(tokens: Token[], headings: Map<Token, Heading>): Promise<ReactNode[]> {
  const output: ReactNode[] = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    const key = index;
    switch (token.type) {
      case "space": case "def": break;
      case "heading": {
        const heading = headings.get(token);
        const Tag = `h${heading?.depth || 4}` as "h2" | "h3" | "h4";
        output.push(<Tag key={key} id={heading?.id}>{heading ? <a className={styles.anchor} href={`#${heading.id}`}>{inline(token.tokens)}</a> : inline(token.tokens)}</Tag>);
        break;
      }
      case "paragraph": {
        // Media sits between paragraphs, not inside one: <figure> is not allowed in <p>.
        let run: Token[] = [];
        const flush = () => { if (run.some((item) => item.raw.trim())) output.push(<p key={`${key}-${output.length}`}>{inline(run)}</p>); run = []; };
        for (const item of token.tokens || []) {
          if (item.type === "image") { flush(); output.push(<Media key={`${key}-${output.length}`} href={item.href} alt={decode(item.text)} title={item.title} />); }
          else run.push(item);
        }
        flush();
        break;
      }
      case "code": {
        const files = [await codeFile(token as Tokens.Code)];
        if (codeInfo(token.lang).tab) {
          for (let next = index + 1; next < tokens.length; next += 1) {
            if (tokens[next].type === "space") continue;
            if (tokens[next].type !== "code" || !codeInfo((tokens[next] as Tokens.Code).lang).tab) break;
            files.push(await codeFile(tokens[next] as Tokens.Code));
            index = next;
          }
        }
        output.push(<CodeWindow key={key} files={files} />);
        break;
      }
      case "blockquote": {
        const kind = token.text.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
        if (!kind) { output.push(<blockquote key={key}>{await blocks(token.tokens || [], headings)}</blockquote>); break; }
        const inner = Lexer.lex(token.text.slice(kind[0].length), { gfm: true });
        const name = kind[1].toUpperCase();
        output.push(<aside key={key} className={styles.callout} data-kind={name.toLowerCase()}><strong>{callouts[name]}</strong>{await blocks(inner, headings)}</aside>);
        break;
      }
      case "list": {
        const items = await Promise.all((token as Tokens.List).items.map(async (item, itemIndex) => {
          return <li key={itemIndex} data-task={item.task || undefined}>{item.task && <input type="checkbox" checked={Boolean(item.checked)} readOnly disabled aria-label={item.checked ? "Done" : "To do"} />}{await blocks(item.tokens.filter((part) => (part.type as string) !== "checkbox"), headings)}</li>;
        }));
        output.push(token.ordered ? <ol key={key} start={Number(token.start) || 1}>{items}</ol> : <ul key={key}>{items}</ul>);
        break;
      }
      case "table": {
        const table = token as Tokens.Table;
        output.push(<div key={key} className={styles.table} tabIndex={0} role="region" aria-label="Table"><table><thead><tr>{table.header.map((cell, cellIndex) => <th key={cellIndex} scope="col" style={{ textAlign: cell.align || undefined }}>{inline(cell.tokens)}</th>)}</tr></thead><tbody>{table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex} style={{ textAlign: cell.align || undefined }}>{inline(cell.tokens)}</td>)}</tr>)}</tbody></table></div>);
        break;
      }
      case "hr": output.push(<hr key={key} />); break;
      // Raw HTML is shown as text instead of being run.
      default: output.push(<Fragment key={key}>{"tokens" in token && token.tokens ? inline(token.tokens) : decode("text" in token ? token.text : token.raw)}</Fragment>);
    }
  }
  return output;
}

export async function Markdown({ parsed }: { parsed: ReturnType<typeof parseMarkdown> }) {
  return <>{await blocks(parsed.tokens, parsed.headings)}</>;
}

/** Short answers (quick answer, FAQ) allow inline formatting only. */
export function InlineMarkdown({ text }: { text: string }) {
  return <>{inline(Lexer.lexInline(text, { gfm: true }))}</>;
}

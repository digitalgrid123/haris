import "server-only";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { Binary, ObjectId } from "mongodb";
import { site, person } from "@/config/site";
import { getDatabase } from "@/server/db/mongodb";

/** Social cards: 1200 × 630 is the size Facebook, LinkedIn, X, Slack and WhatsApp all crop well. */
export const OG_SIZE = { width: 1200, height: 630 } as const;

const colors = { background: "#f5f7ff", arch: "#e6ebfc", ink: "#10182b", muted: "#62708a", border: "#d0d9ff", accent: "#465dd4", white: "#ffffff" };

const fontDir = join(process.cwd(), "src/server/og/fonts");
let fontCache: Promise<{ name: string; data: Buffer; weight: 500 | 700; style: "normal" }[]> | undefined;
function loadFonts() {
  fontCache ||= Promise.all([
    readFile(join(fontDir, "inter-500.ttf")).then((data) => ({ name: "Inter", data, weight: 500 as const, style: "normal" as const })),
    readFile(join(fontDir, "inter-700.ttf")).then((data) => ({ name: "Inter", data, weight: 700 as const, style: "normal" as const })),
    readFile(join(fontDir, "funnel-display-700.ttf")).then((data) => ({ name: "Funnel Display", data, weight: 700 as const, style: "normal" as const })),
  ]).catch((error) => { fontCache = undefined; throw error; });
  return fontCache;
}

async function readSource(src: string): Promise<Buffer | null> {
  const media = src.match(/^\/media\/([a-f0-9]{24})$/);
  if (media) {
    const image = await (await getDatabase()).collection<{ data: Binary }>("media_assets").findOne({ _id: new ObjectId(media[1]) }, { projection: { data: 1 } });
    return image ? Buffer.from(image.data.buffer) : null;
  }
  if (src.startsWith("/")) {
    // Public files are on disk locally; on serverless hosts they live on the CDN instead.
    const local = await readFile(join(process.cwd(), "public", decodeURIComponent(src.split("?")[0]))).catch(() => null);
    if (local) return local;
    if (!site.isConfigured) return null;
    src = new URL(src, site.url).href;
  }
  if (!/^https:\/\//.test(src)) return null;
  const response = await fetch(src, { signal: AbortSignal.timeout(8000) });
  return response.ok ? Buffer.from(await response.arrayBuffer()) : null;
}

/** Loads any site image and returns it as a data URL the renderer accepts (it cannot read WebP). */
export async function loadImage(src: string | undefined, width: number, height?: number, keepAlpha = false, position = "left top") {
  if (!src) return null;
  try {
    const buffer = await readSource(src);
    if (!buffer) return null;
    const image = sharp(buffer).resize({ width, height, fit: "cover", position, withoutEnlargement: false });
    const output = keepAlpha ? await image.png().toBuffer() : await image.flatten({ background: colors.white }).jpeg({ quality: 82 }).toBuffer();
    return `data:image/${keepAlpha ? "png" : "jpeg"};base64,${output.toString("base64")}`;
  } catch {
    return null;
  }
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).replace(/[\s,.;:–-]+\S*$/, "")}…` : text);
const host = () => (site.isConfigured ? new URL(site.url).hostname.replace(/^www\./, "") : "harrisdev.site");

function Wordmark({ size = 34 }: { size?: number }) {
  return (
    <div style={{ display: "flex", fontFamily: "Funnel Display", fontWeight: 700, fontSize: size, letterSpacing: -1, color: colors.ink }}>
      <span>{site.brand.replace(/\.$/, "")}</span>
      <span style={{ color: colors.accent }}>.</span>
    </div>
  );
}

function Footer({ path }: { path: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 21 }}>
      <div style={{ display: "flex", color: colors.ink, fontWeight: 700 }}>{`${person.fullName} · ${site.role}`}</div>
      <div style={{ display: "flex", color: colors.muted }}>{`${host()}${path === "/" ? "" : path}`}</div>
    </div>
  );
}

async function toJpeg(element: React.ReactElement) {
  const png = await new ImageResponse(element, { ...OG_SIZE, fonts: await loadFonts() }).arrayBuffer();
  const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } });
}

export type ProjectCard = { path: string; name: string; category: string; title: string; screenshot?: string; logo?: string };

export async function renderProjectCard(card: ProjectCard) {
  const [screenshot, logo] = await Promise.all([loadImage(card.screenshot, 1240, 1060), loadImage(card.logo, 360, undefined, true)]);
  return toJpeg(
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: colors.background, fontFamily: "Inter", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 560, top: 40, width: 900, height: 900, borderRadius: 450, background: colors.arch, display: "flex" }} />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560, height: "100%", padding: "56px 0 52px 64px" }}>
        <Wordmark />
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 19, fontWeight: 700, letterSpacing: 2.5, textTransform: "uppercase", color: colors.accent }}>{clip(card.category, 40)}</div>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" style={{ maxWidth: 360, maxHeight: 76, objectFit: "contain", objectPosition: "left" }} />
          ) : (
            <div style={{ display: "flex", fontFamily: "Funnel Display", fontWeight: 700, fontSize: 70, lineHeight: 1, letterSpacing: -2, color: colors.ink }}>{card.name}</div>
          )}
          <div style={{ display: "flex", fontSize: 31, lineHeight: 1.3, fontWeight: 500, color: colors.ink, maxWidth: 470 }}>{clip(card.title, 92)}</div>
        </div>
        <Footer path={card.path} />
      </div>
      <div style={{ position: "absolute", left: 620, top: 64, width: 640, height: 620, display: "flex", flexDirection: "column", borderRadius: 18, overflow: "hidden", border: `1px solid ${colors.border}`, background: colors.white, boxShadow: "0 30px 60px rgba(16, 24, 43, 0.16)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, height: 38, padding: "0 16px", background: colors.white, borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ display: "flex", width: 11, height: 11, borderRadius: 6, background: "#ff6b5e" }} />
          <div style={{ display: "flex", width: 11, height: 11, borderRadius: 6, background: "#ffc23d" }} />
          <div style={{ display: "flex", width: 11, height: 11, borderRadius: 6, background: "#3fca5a" }} />
        </div>
        {screenshot ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={screenshot} alt="" width={640} height={582} style={{ width: 640, height: 582, objectFit: "cover", objectPosition: "top left" }} />
        ) : (
          <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", fontFamily: "Funnel Display", fontWeight: 700, fontSize: 96, color: colors.border }}>{card.name}</div>
        )}
      </div>
    </div>,
  );
}

export type ProfileCard = { path: string; eyebrow: string; heading: string; text: string; image?: string; imageFit?: "portrait" | "contain"; collage?: string[]; chips?: string[] };

const frame = { display: "flex", position: "absolute", borderRadius: 14, overflow: "hidden", border: `1px solid ${colors.border}`, background: colors.white, boxShadow: "0 24px 48px rgba(16, 24, 43, 0.16)" } as const;

export async function renderProfileCard(card: ProfileCard) {
  const contain = card.imageFit === "contain";
  const [portrait, ...shots] = await Promise.all([
    card.collage?.length ? Promise.resolve(null) : loadImage(card.image, contain ? 900 : 860, contain ? undefined : 960, contain, "top"),
    ...(card.collage || []).slice(0, 3).map((src) => loadImage(src, 900, 620)),
  ]);
  const collage = shots.filter((shot): shot is string => Boolean(shot));
  const chips = card.chips ?? person.knowsAbout.slice(0, 5);
  return toJpeg(
    <div style={{ display: "flex", width: "100%", height: "100%", position: "relative", background: colors.background, fontFamily: "Inter", overflow: "hidden" }}>
      {collage.length > 0 ? (
        <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: 1200, height: 630 }}>
          <div style={{ position: "absolute", left: 640, top: 30, width: 760, height: 760, borderRadius: 380, background: colors.arch, display: "flex" }} />
          {/* The first (most important) screenshot is drawn last so it sits in front. */}
          {collage.map((shot, index) => ({ shot, index })).reverse().map(({ shot, index }) => (
            <div key={index} style={{ ...frame, left: 680 + index * 110, top: 250 - index * 105, width: 440, height: 304 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shot} alt="" width={440} height={304} style={{ width: 440, height: 304, objectFit: "cover", objectPosition: "top" }} />
            </div>
          ))}
        </div>
      ) : (
        <div style={{ position: "absolute", left: 760, top: 96, width: 420, height: 560, borderRadius: "210px 210px 0 0", background: colors.arch, display: "flex" }} />
      )}
      {portrait && (contain ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={portrait} alt="" style={{ position: "absolute", left: 720, top: 160, width: 440, height: 320, objectFit: "contain" }} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={portrait} alt="" width={420} height={490} style={{ position: "absolute", left: 730, top: 140, width: 420, height: 490, objectFit: "cover", objectPosition: "top", borderRadius: "210px 210px 0 0" }} />
      ))}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700, height: "100%", padding: "56px 0 52px 64px" }}>
        <Wordmark />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 19, fontWeight: 700, letterSpacing: 2.5, textTransform: "uppercase", color: colors.accent }}>{card.eyebrow}</div>
          <div style={{ display: "flex", fontFamily: "Funnel Display", fontWeight: 700, fontSize: 76, lineHeight: 1.02, letterSpacing: -2.5, color: colors.ink }}>{clip(card.heading, 40)}</div>
          <div style={{ display: "flex", fontSize: 26, lineHeight: 1.4, fontWeight: 500, color: colors.muted, maxWidth: 610 }}>{clip(card.text, 150)}</div>
          {chips.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 6 }}>
              {chips.map((chip) => (
                <div key={chip} style={{ display: "flex", padding: "8px 16px", borderRadius: 999, border: `1px solid ${colors.border}`, background: colors.white, fontSize: 19, fontWeight: 500, color: colors.ink }}>{chip}</div>
              ))}
            </div>
          )}
        </div>
        <Footer path={card.path} />
      </div>
    </div>,
  );
}

export async function renderArticleCard({ title, eyebrow, cover }: { title: string; eyebrow: string; cover?: string }) {
  const picture = await loadImage(cover, 960, 1260, false, "center");
  const text = clip(title, 110);
  return toJpeg(
    <div style={{ display: "flex", width: "100%", height: "100%", background: colors.background, fontFamily: "Inter" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: picture ? 740 : 1200, height: "100%", padding: "56px 56px 52px 64px" }}>
        <Wordmark />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: colors.accent }}>{clip(eyebrow, 40)}</div>
          <div style={{ display: "flex", fontFamily: "Funnel Display", fontWeight: 700, fontSize: text.length > 70 ? 50 : 62, lineHeight: 1.08, letterSpacing: -2, color: colors.ink }}>{text}</div>
        </div>
        <Footer path="/blog" />
      </div>
      {picture && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" width={460} height={630} style={{ width: 460, height: 630, objectFit: "cover" }} />
      )}
    </div>,
  );
}

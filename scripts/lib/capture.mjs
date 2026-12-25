// Screenshots a page with headless Chrome over the DevTools protocol, with true device emulation
// (Chrome's --window-size cannot go below ~500px, which breaks mobile layouts).
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const chromePaths = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].filter(Boolean);

export const devices = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function capture(url, options = {}) { return (await captureMany(url, [{ scroll: options.scroll || 0 }], options))[0]; }

// One page load, several shots: each shot scrolls to { scroll: px }, { at: 0..1 of page height } or { selector: "css" } or { text: "Heading text", offset: 110 } first.
export async function captureMany(url, shots, { device = "desktop", width, height, waitMs = 8000, cookies = [] } = {}) {
  const chrome = chromePaths.find((p) => existsSync(p));
  if (!chrome) throw Error("No Chrome/Edge found for screenshots. Set CHROME_PATH.");
  const preset = { ...devices[device] || devices.desktop, ...(width ? { width } : {}), ...(height ? { height } : {}) };
  const profile = mkdtempSync(join(tmpdir(), "seed-chrome-"));
  const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  try {
    const wsUrl = await new Promise((resolve, reject) => {
      let buf = "";
      const t = setTimeout(() => reject(Error("Chrome did not start.")), 20000);
      proc.stderr.on("data", (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); resolve(m[1]); } });
      proc.on("exit", () => reject(Error("Chrome exited early.")));
    });
    const port = new URL(wsUrl).port;
    const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0; const pending = new Map();
    ws.onmessage = (e) => { const msg = JSON.parse(e.data); if (msg.id && pending.has(msg.id)) { const { resolve, reject } = pending.get(msg.id); pending.delete(msg.id); msg.error ? reject(Error(msg.error.message)) : resolve(msg.result); } };
    const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });

    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: preset.width, height: preset.height, deviceScaleFactor: preset.deviceScaleFactor, mobile: preset.mobile, screenWidth: preset.width, screenHeight: preset.height });
    if (preset.mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    if (preset.userAgent) await send("Emulation.setUserAgentOverride", { userAgent: preset.userAgent });
    if (cookies.length) { await send("Network.enable"); for (const cookie of cookies) await send("Network.setCookie", { url, ...cookie }); }
    await send("Page.navigate", { url });
    await sleep(waitMs);
    const eval_ = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true });
    // Walk the whole page once so lazy images and scroll animations fire, then return to top.
    await eval_(`(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}window.scrollTo(0,0);})()`);
    await sleep(1500);
    const out = [];
    for (const shot of shots) {
      const target = shot.text ? `(()=>{const want=${JSON.stringify(shot.text)}.toLowerCase();const el=[...document.querySelectorAll("h1,h2,h3,h4,p,span,div")].find(e=>e.children.length<3&&e.textContent.trim().toLowerCase().startsWith(want));return el?Math.max(0,el.getBoundingClientRect().top+window.scrollY-${Number(shot.offset ?? 110)}):0})()` : shot.selector ? `(document.querySelector(${JSON.stringify(shot.selector)})?.getBoundingClientRect().top||0)+window.scrollY` : shot.at != null ? `(document.documentElement.scrollHeight-window.innerHeight)*${Number(shot.at)}` : String(shot.scroll || 0);
      await eval_(`window.scrollTo({top:${target},behavior:"instant"})`);
      await sleep(shot.waitMs || 2500);
      const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
      out.push(Buffer.from(data, "base64"));
    }
    ws.close();
    return out;
  } finally {
    const exited = new Promise((resolve) => { if (proc.exitCode !== null) resolve(); else proc.once("exit", resolve); });
    proc.kill();
    await Promise.race([exited, sleep(5000)]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* Windows may still hold a cache file; the temp folder is harmless */ }
  }
}

// CLI: node scripts/lib/capture.mjs <url> <out.png> [desktop|mobile]
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  const [url, out, device] = process.argv.slice(2);
  const { writeFileSync } = await import("node:fs");
  writeFileSync(out, await capture(url, { device }));
  console.log(`Saved ${out}`);
}

import sharp from "sharp";
const W = 280, H = 72, word = "haris";
const frame = (n, dot, caret) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#f4f3ef"/>
<text x="4" y="52" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="48" letter-spacing="-1.5" fill="#16181d">${word.slice(0, n)}<tspan fill="#ff5a36">${dot ? "." : ""}</tspan>${caret ? '<tspan fill="#16181d" font-weight="300">|</tspan>' : ""}</text></svg>`);
const frames = [], delays = [];
const add = (b, d) => { frames.push(b); delays.push(d); };
for (let i = 0; i < 2; i++) { add(frame(0, 0, 1), 350); add(frame(0, 0, 0), 350); }
for (let n = 1; n <= 5; n++) add(frame(n, 0, 1), 110);
add(frame(5, 1, 1), 300);
for (let i = 0; i < 3; i++) { add(frame(5, 1, 0), 450); add(frame(5, 1, 1), 450); }
add(frame(5, 1, 0), 3200);
const raws = await Promise.all(frames.map(f => sharp(f).png().toBuffer()));
await sharp(raws, { join: { animated: true } }).gif({ delay: delays, loop: 0, colours: 16, effort: 10 }).toFile(process.argv[2]);
const m = await sharp(process.argv[2]).metadata(); console.log(m.pages, m.width, m.height, m.size);

#!/usr/bin/env node
// Zrzuty ekranu nowego widoku (1440×900 i 390×844) + strona porównania z landingiem.
// Użycie: node compare.mjs <url> <folder-wyników> [nazwa]
// Wymaga pakietu `playwright` z przeglądarką Chromium (npx playwright install chromium).
// Bez Playwrighta: zrób zrzuty ręcznie w przeglądarce w tych dwóch rozmiarach
// i otwórz je obok plików z assets/landing-ref/.
import { mkdir, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [url, outDir, name = "ekran"] = process.argv.slice(2);
if (!url || !outDir) {
  console.error("Użycie: node compare.mjs <url> <folder-wyników> [nazwa]");
  process.exit(2);
}
let chromium;
try {
  ({ chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright"));
} catch {
  console.error(
    "Brak pakietu playwright. Zainstaluj go w projekcie (npm i -D playwright && npx playwright install chromium) albo zrób zrzuty ręcznie.",
  );
  process.exit(1);
}

const out = path.resolve(outDir);
await mkdir(out, { recursive: true });
const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.resolve(here, "../assets/landing-ref");
const browser = await chromium.launch();
const shots = [];
try {
  for (const [w, h, tag] of [
    [1440, 900, "desktop"],
    [390, 844, "mobile"],
  ]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.waitForTimeout(500);
    const fonts = await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family),
    );
    const file = `${name}-${tag}.png`;
    await page.screenshot({ path: path.join(out, file), fullPage: true });
    shots.push({ tag, file, errors, fonts: [...new Set(fonts)] });
    await page.close();
  }
} finally {
  await browser.close();
}

const refs = (await readdir(refDir)).filter((f) => f.endsWith(".png"));
const rel = (f) => path.relative(out, path.join(refDir, f));
const html = `<!doctype html><meta charset="utf-8"><title>Porównanie: ${name} vs landing</title>
<style>body{background:#120A2A;color:#FFF0F7;font:14px system-ui;margin:24px}h2{font-size:16px;margin:24px 0 8px}
.row{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}figure{margin:0}img{max-width:720px;border:2px solid #2DE2FF}
.m img{max-width:390px}figcaption{font:12px monospace;color:#C9B8E8;margin-top:4px}</style>
<h1>${name}: porównanie z landingiem</h1>
${shots
  .map(
    (
      s,
    ) => `<h2>${s.tag}</h2><div class="row ${s.tag === "mobile" ? "m" : ""}"><figure><img src="${s.file}"><figcaption>nowy ekran · fonty: ${s.fonts.join(", ") || "brak danych"} · błędy konsoli: ${s.errors.length}</figcaption></figure>
${refs
  .filter((r) => r.startsWith(s.tag))
  .map((r) => `<figure><img src="${rel(r)}"><figcaption>landing · ${r}</figcaption></figure>`)
  .join("")}</div>`,
  )
  .join("")}`;
await writeFile(path.join(out, `${name}-porownanie.html`), html);
for (const s of shots)
  console.log(
    `${s.tag}: ${s.file} · błędy konsoli: ${s.errors.length}${s.errors.length ? " → " + s.errors.join(" | ") : ""} · fonty: ${s.fonts.join(", ")}`,
  );
console.log(`Porównanie: ${path.join(out, `${name}-porownanie.html`)}`);

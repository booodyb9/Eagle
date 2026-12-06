// يرجّع صور الموقع من assets-b64/ إلى src/assets/ (بيشتغل تلقائياً قبل البناء)
// السبب: الرفع على GitHub بيقبل ملفات نصية بس، فالصور محفوظة base64.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
const src = new URL("../assets-b64/", import.meta.url);
const out = new URL("../src/assets/", import.meta.url);
const pub = new URL("../public/", import.meta.url);
mkdirSync(out, { recursive: true });
mkdirSync(pub, { recursive: true });
for (const f of readdirSync(src)) {
  if (!f.endsWith(".b64")) continue;
  const data = Buffer.from(readFileSync(new URL(f, src), "utf8").replace(/\s+/g, ""), "base64");
  writeFileSync(new URL(f.slice(0, -4), out), data);
}
// أيقونة الموقع + صورة المشاركة من لوجو الصقر
copyFileSync(new URL("logo-saqr-mark.png", out), new URL("favicon.png", pub));
copyFileSync(new URL("hero.jpg", out), new URL("og-image.jpg", pub));
console.log("assets restored");

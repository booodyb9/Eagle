// يرجّع صور الموقع من assets-b64/ إلى client/src/assets/
// التشغيل: node scripts/restore-assets.mjs
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
const src = new URL("../assets-b64/", import.meta.url);
const out = new URL("../client/src/assets/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(src)) {
  if (!f.endsWith(".b64")) continue;
  const data = Buffer.from(readFileSync(new URL(f, src), "utf8").replace(/\s+/g, ""), "base64");
  writeFileSync(new URL(f.slice(0, -4), out), data);
  console.log("restored", f.slice(0, -4));
}

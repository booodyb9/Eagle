// يولّد supabase/seed.sql من content/site-data.json (كل محتوى الموقع الحالي بالحرف)
import { readFileSync, writeFileSync } from "node:fs";
const data = JSON.parse(readFileSync(new URL("../content/site-data.json", import.meta.url), "utf8"));
const q = (v) => (typeof v === "number" ? String(v) : `'${String(v ?? "").replace(/'/g, "''")}'`);
const tables = [
  ["services", "services", { id: "id", slug: "slug", title: "title", shortDesc: "short_desc", longDesc: "long_desc", imageKey: "image_key", icon: "icon", features: "features", seoTitle: "seo_title", seoDesc: "seo_desc", sortOrder: "sort_order" }],
  ["articles", "articles", { id: "id", slug: "slug", title: "title", excerpt: "excerpt", body: "body", imageKey: "image_key", publishedDate: "published_date", seoTitle: "seo_title", seoDesc: "seo_desc", sortOrder: "sort_order" }],
  ["reviews", "reviews", { id: "id", name: "name", area: "area", service: "service", rating: "rating", text: "text", sortOrder: "sort_order" }],
  ["faqs", "faqs", { id: "id", scope: "scope", question: "question", answer: "answer", sortOrder: "sort_order" }],
  ["projects", "projects", { id: "id", title: "title", area: "area", service: "service", imageKey: "image_key", description: "description", sortOrder: "sort_order" }],
  ["comparison", "comparison_rows", { id: "id", criterion: "criterion", ours: "ours", others: "others", sortOrder: "sort_order" }],
];
let sql = "-- محتوى موقع صقر الجزيرة للزجاج (منسوخ من الموقع الحالي)\n-- شغّله بعد migrations/0001_init.sql\nbegin;\n\n";
sql += "insert into public.settings (key, value) values\n" +
  Object.entries(data.settings).map(([k, v]) => `  (${q(k)}, ${q(v)})`).join(",\n") +
  "\non conflict (key) do update set value = excluded.value;\n\n";
for (const [key, table, cols] of tables) {
  const rows = data[key] ?? [];
  if (!rows.length) continue;
  const fields = Object.keys(cols);
  sql += `insert into public.${table} (${fields.map((f) => cols[f]).join(", ")}) overriding system value values\n` +
    rows.map((r) => "  (" + fields.map((f) => q(r[f])).join(", ") + ")").join(",\n") +
    `\non conflict (id) do nothing;\n` +
    `select setval(pg_get_serial_sequence('public.${table}', 'id'), (select max(id) from public.${table}));\n\n`;
}
sql += "commit;\n";
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("seed.sql written:", Object.fromEntries(tables.map(([k]) => [k, (data[k] ?? []).length])), "settings:", Object.keys(data.settings).length);

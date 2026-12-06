// Prerender: after `vite build`, write a real HTML file for every page so
// Google (and WhatsApp/social previews) see the full title, description,
// canonical, JSON-LD and the page text without running JavaScript.
// The React app then replaces this HTML in the browser (same content).
//
// Content source: Supabase (if SUPABASE_URL + SUPABASE_ANON_KEY are set at
// build time, e.g. on Vercel) — otherwise content/site-data.json.
// After editing content in the CMS, redeploy on Vercel so these files refresh.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const template = readFileSync(new URL("index.html", dist), "utf8");

const SITE = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
  "http://localhost:4173"
).replace(/\/+$/, "");

/* ----------------------------- load content ----------------------------- */
async function loadFromSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const get = async (table, order = "sort_order.asc,id.asc") => {
    const r = await fetch(`${url}/rest/v1/${table}?select=*${order ? `&order=${order}` : ""}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!r.ok) throw new Error(`${table}: HTTP ${r.status}`);
    return r.json();
  };
  const camel = (row) =>
    Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()), v]));
  try {
    const [settings, services, articles, reviews, faqs, projects, comparison] = await Promise.all([
      get("settings", ""), get("services"), get("articles"), get("reviews"), get("faqs"), get("projects"), get("comparison_rows"),
    ]);
    if (!services.length) return null;
    return {
      settings: Object.fromEntries(settings.map((r) => [r.key, r.value])),
      services: services.map(camel), articles: articles.map(camel), reviews: reviews.map(camel),
      faqs: faqs.map(camel), projects: projects.map(camel), comparison: comparison.map(camel),
    };
  } catch (e) {
    console.warn("prerender: Supabase fetch failed, using content/site-data.json —", e.message);
    return null;
  }
}
const data =
  (await loadFromSupabase()) ??
  JSON.parse(readFileSync(new URL("../content/site-data.json", import.meta.url), "utf8"));
const s = (k, f = "") => data.settings[k] ?? f;
const phone = s("phone", "0556474525");
const whatsapp = s("whatsapp", "966556474525").replace(/\D/g, "");

/* -------------------------------- helpers ------------------------------- */
const esc = (t) =>
  String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pathFor = (r) =>
  ({ home: "/", articles: "/blog", projects: "/projects", reviews: "/reviews", about: "/about", contact: "/contact" })[r.name] ??
  (r.name === "service" ? `/services/${r.slug}` : `/blog/${r.slug}`);

function inline(line) {
  return esc(line)
    .replace(/\[([^\]]+)\]\((service|article):([a-z0-9-]+)\)/g, (_, label, kind, slug) =>
      `<a href="${kind === "service" ? `/services/${slug}` : `/blog/${slug}`}">${label}</a>`)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => `<a href="${url}" rel="noopener">${label}</a>`);
}
// Same conventions as RichText in src/App.tsx
function rich(text) {
  const lines = String(text ?? "").split("\n");
  const out = [];
  for (let i = 0; i < lines.length; ) {
    const line = (lines[i] ?? "").trim();
    if (!line) { i++; continue; }
    if (line.startsWith("### ")) { out.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
    if (line.startsWith("## ")) { out.push(`<h2>${inline(line.slice(3))}</h2>`); i++; continue; }
    if (line.startsWith("- ")) {
      const items = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("- ")) items.push((lines[i++] ?? "").trim().slice(2));
      out.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`); continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test((lines[i] ?? "").trim())) items.push((lines[i++] ?? "").trim().replace(/^\d+\.\s/, ""));
      out.push(`<ol>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</ol>`); continue;
    }
    if (line.startsWith("|")) {
      const rows = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        const cells = (lines[i++] ?? "").trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c.replace(/\s/g, "")) || c === "")) rows.push(cells);
      }
      if (rows.length) {
        const [head, ...body] = rows;
        out.push(`<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body
          .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      }
      continue;
    }
    out.push(`<p>${inline(line)}</p>`); i++;
  }
  return out.join("\n");
}
const faqHtml = (faqs) =>
  faqs.length
    ? `<section><h2>الأسئلة الشائعة</h2>${faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join("")}</section>`
    : "";
const faqLd = (faqs) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
});

const nav = `<nav><a href="/">الرئيسية</a> · <a href="/projects">مشاريعنا</a> · <a href="/blog">المدونة</a> · <a href="/reviews">التقييمات</a> · <a href="/about">من نحن</a> · <a href="/contact">تواصل معنا</a></nav>
<nav>${data.services.map((x) => `<a href="/services/${x.slug}">${esc(x.title)}</a>`).join(" · ")}</nav>`;
const contact = `<p>اتصل بنا: <a href="tel:${esc(phone)}">${esc(phone)}</a> · <a href="https://wa.me/${whatsapp}">واتساب</a></p>`;

const business = {
  "@type": "LocalBusiness",
  name: "صقر الجزيرة للزجاج والألومنيوم",
  alternateName: "Saqr Al Jazeera Glass",
  url: SITE,
  logo: `${SITE}/favicon.png`,
  image: `${SITE}/og-image.jpg`,
  telephone: phone,
  address: { "@type": "PostalAddress", addressLocality: "الرياض", addressCountry: "SA" },
  areaServed: s("areas").split("،").map((a) => a.trim()).filter(Boolean),
  makesOffer: data.services.map((x) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: `${x.title} ${x.shortDesc}`, description: x.seoDesc },
  })),
};
const generalFaqs = data.faqs.filter((f) => f.scope === "general");

/* --------------------------------- pages -------------------------------- */
const pages = [];
pages.push({
  route: { name: "home" },
  title: s("seo_home_title", "صقر الجزيرة للزجاج والألومنيوم | الرياض"),
  desc: s("seo_home_desc"),
  body: `<h1>${esc(s("hero_title"))}</h1><p>${esc(s("hero_subtitle"))}</p><p>${esc(s("about_text"))}</p>
<section><h2>${esc(s("services_title"))}</h2><p>${esc(s("services_subtitle"))}</p><ul>${data.services
    .map((x) => `<li><a href="/services/${x.slug}">${esc(x.title)} ${esc(x.shortDesc)}</a></li>`).join("")}</ul></section>
<section><h2>نخدم أحياء الرياض</h2><p>${esc(s("areas"))}</p></section>${faqHtml(generalFaqs)}`,
  ld: generalFaqs.length ? [faqLd(generalFaqs)] : [],
});
for (const x of data.services) {
  const faqs = data.faqs.filter((f) => f.scope === x.slug);
  pages.push({
    route: { name: "service", slug: x.slug },
    title: x.seoTitle || `${x.title} في الرياض | صقر الجزيرة للزجاج`,
    desc: x.seoDesc,
    image: x.imageKey,
    body: `<h1>${esc(x.title)} ${esc(x.shortDesc)} في الرياض</h1>${rich(x.longDesc)}<ul>${String(x.features)
      .split("\n").filter(Boolean).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>${faqHtml(faqs)}`,
    ld: [
      { "@type": "Service", name: `${x.title} في الرياض`, provider: { "@type": "LocalBusiness", name: "صقر الجزيرة للزجاج" }, areaServed: "الرياض", description: x.seoDesc },
      ...(faqs.length ? [faqLd(faqs)] : []),
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: x.title, item: `${SITE}/services/${x.slug}` },
      ] },
    ],
  });
}
pages.push({
  route: { name: "articles" },
  title: "مدونة صقر الجزيرة للزجاج | مقالات عن الزجاج السيكوريت في الرياض",
  desc: "مقالات عملية عن زجاج السيكوريت والدرابزين والشاور والقواطع الزجاجية في الرياض.",
  body: `<h1>المدونة</h1>${data.articles.map((a) => `<article><h2><a href="/blog/${a.slug}">${esc(a.title)}</a></h2><p>${esc(a.excerpt)}</p></article>`).join("")}`,
  ld: [],
});
for (const a of data.articles) {
  pages.push({
    route: { name: "article", slug: a.slug },
    title: a.seoTitle || `${a.title} | صقر الجزيرة للزجاج`,
    desc: a.seoDesc || a.excerpt,
    image: a.imageKey,
    type: "article",
    body: `<article><h1>${esc(a.title)}</h1><p><time datetime="${esc(a.publishedDate)}">${esc(a.publishedDate)}</time></p><p>${esc(a.excerpt)}</p>${rich(a.body)}</article>`,
    ld: [
      { "@type": "Article", headline: a.title, datePublished: a.publishedDate, author: { "@type": "Organization", name: "صقر الجزيرة للزجاج" }, description: a.excerpt, mainEntityOfPage: `${SITE}/blog/${a.slug}` },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "المدونة", item: `${SITE}/blog` },
        { "@type": "ListItem", position: 3, name: a.title, item: `${SITE}/blog/${a.slug}` },
      ] },
    ],
  });
}
pages.push({
  route: { name: "projects" },
  title: "مشاريعنا | معرض أعمال صقر الجزيرة للزجاج",
  desc: "مشاريع واجهات ودرابزين وشاور وقواطع زجاجية نفّذها صقر الجزيرة للزجاج في أحياء الرياض.",
  body: `<h1>مشاريعنا</h1>${data.projects.map((p) => `<h2>${esc(p.title)}</h2><p>${esc(p.service)} — ${esc(p.area)}</p><p>${esc(p.description)}</p>`).join("")}`,
  ld: [],
});
pages.push({
  route: { name: "reviews" },
  title: "تقييمات العملاء | صقر الجزيرة للزجاج",
  desc: "تقييمات عملاء صقر الجزيرة للزجاج على خدمات الواجهات والدرابزين والشاور والقواطع الزجاجية.",
  body: `<h1>تقييمات العملاء</h1>${data.reviews.map((r) => `<blockquote><p>${esc(r.text)}</p><cite>${esc(r.name)} — ${esc(r.area)} — ${esc(r.service)}</cite></blockquote>`).join("")}`,
  ld: [],
});
pages.push({
  route: { name: "about" },
  title: "من نحن | صقر الجزيرة للزجاج والألومنيوم",
  desc: s("about_text").slice(0, 160),
  body: `<h1>من نحن</h1><p>${esc(s("about_text"))}</p>`,
  ld: [],
});
pages.push({
  route: { name: "contact" },
  title: "تواصل معنا | صقر الجزيرة للزجاج — 0556474525",
  desc: "اتصل بصقر الجزيرة للزجاج على 0556474525 أو راسلنا واتساب لطلب عرض سعر أو حجز معاينة داخل الرياض.",
  body: `<h1>تواصل معنا</h1>${contact}<p>نخدم أحياء الرياض: ${esc(s("areas"))}</p>`,
  ld: [],
});

/* --------------------------------- write -------------------------------- */
const style = `<style>#root>.seo-prerender{max-width:900px;margin:0 auto;padding:24px 16px;font-family:Tajawal,Cairo,system-ui,sans-serif;line-height:1.9;color:#0a2f6b;background:#e9f4fe}#root>.seo-prerender a{color:#0f6fe0}#root>.seo-prerender table{border-collapse:collapse;width:100%}#root>.seo-prerender td,#root>.seo-prerender th{border:1px solid #c8dcf5;padding:6px}</style>`;
for (const pg of pages) {
  const path = pathFor(pg.route);
  const url = `${SITE}${path === "/" ? "/" : path}`;
  const image = `${SITE}/og-image.jpg`;
  const ld = { "@context": "https://schema.org", "@graph": [business, ...pg.ld] };
  const head = [
    `<meta name="description" content="${esc(pg.desc)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(pg.title)}" />`,
    `<meta property="og:description" content="${esc(pg.desc)}" />`,
    `<meta property="og:type" content="${pg.type ?? "website"}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:locale" content="ar_SA" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`,
    style,
  ].join("\n    ");
  const body = `<div class="seo-prerender"><header><strong>${esc(s("site_name", "صقر الجزيرة للزجاج"))}</strong>${nav}</header><main>${pg.body}</main><footer>${contact}<p>${esc(s("footer_text"))}</p></footer></div>`;
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(pg.title)}</title>`)
    .replace("<!--seo-head-->", head)
    .replace("<!--seo-body-->", body);
  const file = path === "/" ? new URL("index.html", dist) : new URL(`.${path}/index.html`, dist);
  mkdirSync(new URL(".", file), { recursive: true });
  writeFileSync(file, html);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  new URL("sitemap.xml", dist),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((pg) => `  <url><loc>${esc(SITE + pathFor(pg.route))}</loc><lastmod>${pg.route.name === "article" ? esc(data.articles.find((a) => a.slug === pg.route.slug)?.publishedDate ?? today) : today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
writeFileSync(new URL("robots.txt", dist), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`prerendered ${pages.length} pages + sitemap.xml + robots.txt for ${SITE}`);

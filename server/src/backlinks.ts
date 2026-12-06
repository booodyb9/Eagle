/* ------------------------------------------------------------------ */
/* Backlinks from this CMS site to the live site glass-alriyad.com.   */
/* URLs copied verbatim from the live sitemap                           */
/* https://www.glass-alriyad.com/sitemap.xml (fetched 2026-12-06) and  */
/* each verified HTTP 200 on 2026-12-06. The four sub-services that    */
/* initially linked to their parent's live page (shop-facades,         */
/* curtain-wall, double-glazing, frosted-film) were repointed to       */
/* their own live pages once those pages were published;               */
/* PREVIOUS_BACKLINK_URLS below lets appendBacklink rewrite the old    */
/* in-text link in existing rows instead of appending a second one.    */
/* ------------------------------------------------------------------ */

export type Backlink = { url: string; anchor: string };

export const SERVICE_BACKLINKS: Record<string, Backlink> = {
  facades: {
    url: "https://www.glass-alriyad.com/ar/واجهات-زجاج-الرياض",
    anchor: "واجهات زجاج سيكوريت بالرياض",
  },
  doors: {
    url: "https://www.glass-alriyad.com/ar/أبواب-زجاج-الرياض",
    anchor: "أبواب زجاج سيكوريت بالرياض",
  },
  showers: {
    url: "https://www.glass-alriyad.com/ar/شاور-زجاج-الرياض",
    anchor: "تفصيل شاور زجاج بالرياض",
  },
  offices: {
    url: "https://www.glass-alriyad.com/ar/قواطع-زجاج-للمكاتب",
    anchor: "قواطع زجاج مكاتب بالرياض",
  },
  railings: {
    url: "https://www.glass-alriyad.com/ar/درابزين-زجاج-الرياض",
    anchor: "درابزين زجاج سيكوريت بالرياض",
  },
  mirrors: {
    url: "https://www.glass-alriyad.com/ar/تفصيل-مرايا-الرياض",
    anchor: "تفصيل مرايا بالرياض",
  },
  "pool-railings": {
    url: "https://www.glass-alriyad.com/ar/services/darabzin-zajaj-masabih-alriyadh",
    anchor: "درابزين زجاج مسابح بالرياض",
  },
  "shower-box": {
    url: "https://www.glass-alriyad.com/ar/services/shower-box-alriyadh",
    anchor: "شاور بوكس بالرياض",
  },
  "automatic-doors": {
    url: "https://www.glass-alriyad.com/ar/services/automatic-glass-doors-shops-alriyadh",
    anchor: "أبواب زجاج أوتوماتيك للمحلات بالرياض",
  },
  "shop-facades": {
    url: "https://www.glass-alriyad.com/ar/services/shop-glass-facades-alriyadh",
    anchor: "واجهات محلات زجاج بالرياض",
  },
  "curtain-wall": {
    url: "https://www.glass-alriyad.com/ar/services/curtain-wall-alriyadh",
    anchor: "واجهات زجاج وكيرتن وول بالرياض",
  },
  "double-glazing": {
    url: "https://www.glass-alriyad.com/ar/services/double-glass-insulated-alriyadh",
    anchor: "واجهات زجاج ودبل جلاس بالرياض",
  },
  "frosted-film": {
    url: "https://www.glass-alriyad.com/ar/services/frosted-film-sticker-glass-offices-alriyadh",
    anchor: "قواطع زجاج وفيلم مصنفر للمكاتب بالرياض",
  },
  "securit-glass": {
    url: "https://www.glass-alriyad.com/ar/زجاج-سيكوريت-الرياض",
    anchor: "زجاج سيكوريت بالرياض",
  },
  "structural-glazing": {
    url: "https://www.glass-alriyad.com/ar/واجهات-استركشر-الرياض",
    anchor: "واجهات استركشر بالرياض",
  },
};

export const LIVE_SERVICES_INDEX_URL =
  "https://www.glass-alriyad.com/ar/خدمات-الزجاج";

/** Previous (parent-page) targets for the sub-services that have since
 *  gained their own live page. Used to rewrite the already-published
 *  in-text backlink in existing rows to the new exact page. */
export const PREVIOUS_BACKLINK_URLS: Record<string, string> = {
  "shop-facades": "https://www.glass-alriyad.com/ar/واجهات-زجاج-الرياض",
  "curtain-wall": "https://www.glass-alriyad.com/ar/واجهات-زجاج-الرياض",
  "double-glazing": "https://www.glass-alriyad.com/ar/واجهات-زجاج-الرياض",
  "frosted-film": "https://www.glass-alriyad.com/ar/قواطع-زجاج-للمكاتب",
};

/** Appends the backlink section to a service's long description unless
 *  the target URL is already present (idempotent). If the row still
 *  carries this service's previous parent-page backlink, that link's
 *  destination is rewritten in place to the new exact page instead of
 *  appending a second section. Uses the site's external-link syntax:
 *  [anchor](https://…) rendered by RichText. */
export function appendBacklink(slug: string, longDesc: string): string {
  const link = SERVICE_BACKLINKS[slug];
  if (!link) return longDesc;
  let desc = longDesc;
  const previousUrl = PREVIOUS_BACKLINK_URLS[slug];
  if (previousUrl && previousUrl !== link.url && !desc.includes(link.url)) {
    // Rewrite only this service's own backlink: the markdown link whose
    // anchor is this service's anchor and whose target is the old URL.
    const oldMarkdown = `[${link.anchor}](${previousUrl})`;
    if (desc.includes(oldMarkdown)) {
      desc = desc.replace(oldMarkdown, `[${link.anchor}](${link.url})`);
    }
  }
  if (desc.includes(link.url)) return desc;
  const section = `\n## هذه الخدمة على موقعنا الرئيسي\nتجد صفحة هذه الخدمة أيضًا على موقعنا الرئيسي glass-alriyad.com مع تفاصيل إضافية وأمثلة من أعمالنا: [${link.anchor}](${link.url}). نفس الفريق ونفس الجودة في الموقعين، ويسعدنا خدمتك من أي موقع تفضّله.`;
  return `${desc.trimEnd()}${section}`;
}

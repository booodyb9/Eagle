// Shared data shapes + request validation for the CMS API.
// Used by the browser (types only) and by the Vercel function in api/.
import { z } from "zod";

export type Service = {
  id: number;
  slug: string;
  title: string;
  shortDesc: string;
  longDesc: string;
  imageKey: string;
  icon: string;
  features: string;
  seoTitle: string;
  seoDesc: string;
  sortOrder: number;
};
export type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  imageKey: string;
  publishedDate: string;
  seoTitle: string;
  seoDesc: string;
  sortOrder: number;
};
export type Review = {
  id: number;
  name: string;
  area: string;
  service: string;
  rating: number;
  text: string;
  sortOrder: number;
};
export type Faq = { id: number; scope: string; question: string; answer: string; sortOrder: number };
export type Project = {
  id: number;
  title: string;
  area: string;
  service: string;
  imageKey: string;
  description: string;
  sortOrder: number;
};
export type ComparisonRow = { id: number; criterion: string; ours: string; others: string; sortOrder: number };

export type SiteData = {
  settings: Record<string, string>;
  services: Service[];
  articles: Article[];
  reviews: Review[];
  faqs: Faq[];
  projects: Project[];
  comparison: ComparisonRow[];
};

const id = z.number().int().optional();
const sortOrder = z.number().int().min(0).max(999);
const byId = z.object({ id: z.number().int() });

export const requests = {
  getSiteData: z.object({}),
  login: z.object({}),
  updateSetting: z.object({ key: z.string().min(1).max(80), value: z.string().max(4000) }),
  saveService: z.object({
    id,
    slug: z.string().min(1).max(80),
    title: z.string().min(1).max(160),
    shortDesc: z.string().max(300),
    longDesc: z.string().max(24000),
    imageKey: z.string().min(1).max(40),
    icon: z.string().min(1).max(40),
    features: z.string().max(3000),
    seoTitle: z.string().max(200),
    seoDesc: z.string().max(400),
    sortOrder,
  }),
  deleteService: byId,
  saveArticle: z.object({
    id,
    slug: z.string().min(1).max(80),
    title: z.string().min(1).max(200),
    excerpt: z.string().max(600),
    body: z.string().max(24000),
    imageKey: z.string().min(1).max(40),
    publishedDate: z.string().min(4).max(20),
    seoTitle: z.string().max(200),
    seoDesc: z.string().max(400),
    sortOrder,
  }),
  deleteArticle: byId,
  saveReview: z.object({
    id,
    name: z.string().min(1).max(120),
    area: z.string().max(120),
    service: z.string().max(120),
    rating: z.number().int().min(1).max(5),
    text: z.string().min(1).max(1500),
    sortOrder,
  }),
  deleteReview: byId,
  saveFaq: z.object({
    id,
    scope: z.string().min(1).max(80),
    question: z.string().min(1).max(300),
    answer: z.string().min(1).max(3000),
    sortOrder,
  }),
  deleteFaq: byId,
  saveProject: z.object({
    id,
    title: z.string().min(1).max(200),
    area: z.string().max(120),
    service: z.string().max(120),
    imageKey: z.string().min(1).max(40),
    description: z.string().max(1500),
    sortOrder,
  }),
  deleteProject: byId,
  saveComparisonRow: z.object({
    id,
    criterion: z.string().min(1).max(200),
    ours: z.string().max(400),
    others: z.string().max(400),
    sortOrder,
  }),
  deleteComparisonRow: byId,
} as const;

export type ActionName = keyof typeof requests;
export type ActionArgs<A extends ActionName> = z.input<(typeof requests)[A]>;

export type ActionResults = {
  getSiteData: SiteData;
  login: { ok: true };
  updateSetting: { ok: true };
  saveService: { id: number };
  deleteService: { ok: true };
  saveArticle: { id: number };
  deleteArticle: { ok: true };
  saveReview: { id: number };
  deleteReview: { ok: true };
  saveFaq: { id: number };
  deleteFaq: { ok: true };
  saveProject: { id: number };
  deleteProject: { ok: true };
  saveComparisonRow: { id: number };
  deleteComparisonRow: { ok: true };
};

/** camelCase field ↔ snake_case column, per table. */
export const COLUMNS: Record<string, Record<string, string>> = {
  services: {
    id: "id", slug: "slug", title: "title", shortDesc: "short_desc", longDesc: "long_desc",
    imageKey: "image_key", icon: "icon", features: "features", seoTitle: "seo_title",
    seoDesc: "seo_desc", sortOrder: "sort_order",
  },
  articles: {
    id: "id", slug: "slug", title: "title", excerpt: "excerpt", body: "body", imageKey: "image_key",
    publishedDate: "published_date", seoTitle: "seo_title", seoDesc: "seo_desc", sortOrder: "sort_order",
  },
  reviews: {
    id: "id", name: "name", area: "area", service: "service", rating: "rating", text: "text",
    sortOrder: "sort_order",
  },
  faqs: { id: "id", scope: "scope", question: "question", answer: "answer", sortOrder: "sort_order" },
  projects: {
    id: "id", title: "title", area: "area", service: "service", imageKey: "image_key",
    description: "description", sortOrder: "sort_order",
  },
  comparison_rows: { id: "id", criterion: "criterion", ours: "ours", others: "others", sortOrder: "sort_order" },
};

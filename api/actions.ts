// Vercel serverless function: the site's whole API in one endpoint.
// POST /api/actions  { action: string, args: object }
// - getSiteData is public (read-only).
// - Every other action is a CMS write and needs the admin password in the
//   `x-admin-password` header (set ADMIN_PASSWORD in Vercel env vars).
// Data lives in Supabase (Postgres). The service-role key never leaves the server.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { timingSafeEqual, createHash } from "node:crypto";
import { COLUMNS, requests, type ActionName, type SiteData } from "../shared/schemas.js";

let cached: { read: SupabaseClient; write: SupabaseClient } | null = null;
function clients() {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service) throw new Error("Supabase env vars are missing");
  const opts = { auth: { persistSession: false, autoRefreshToken: false } };
  cached = { read: createClient(url, anon, opts), write: createClient(url, service, opts) };
  return cached;
}

function isAdmin(req: VercelRequest): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  const given = String(req.headers["x-admin-password"] ?? "");
  if (expected.length < 8 || !given) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

const toRow = (table: string, obj: Record<string, unknown>) => {
  const map = COLUMNS[table] ?? {};
  const row: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) if (map[k] && k !== "id") row[map[k]] = v;
  return row;
};
const fromRow = <T>(table: string, row: Record<string, unknown>): T => {
  const map = COLUMNS[table] ?? {};
  const out: Record<string, unknown> = {};
  for (const [field, col] of Object.entries(map)) out[field] = row[col];
  return out as T;
};

async function getSiteData(db: SupabaseClient): Promise<SiteData> {
  const sel = (t: string) => db.from(t).select("*").order("sort_order", { ascending: true }).order("id");
  const [settings, services, articles, reviews, faqs, projects, comparison] = await Promise.all([
    db.from("settings").select("key,value"),
    sel("services"),
    sel("articles"),
    sel("reviews"),
    sel("faqs"),
    sel("projects"),
    sel("comparison_rows"),
  ]);
  for (const r of [settings, services, articles, reviews, faqs, projects, comparison]) {
    if (r.error) throw new Error(r.error.message);
  }
  const s: Record<string, string> = {};
  for (const row of settings.data ?? []) s[row.key as string] = row.value as string;
  const map = <T>(t: string, rows: Record<string, unknown>[] | null) => (rows ?? []).map((r) => fromRow<T>(t, r));
  return {
    settings: s,
    services: map("services", services.data),
    articles: map("articles", articles.data),
    reviews: map("reviews", reviews.data),
    faqs: map("faqs", faqs.data),
    projects: map("projects", projects.data),
    comparison: map("comparison_rows", comparison.data),
  };
}

const SAVE: Record<string, string> = {
  saveService: "services",
  saveArticle: "articles",
  saveReview: "reviews",
  saveFaq: "faqs",
  saveProject: "projects",
  saveComparisonRow: "comparison_rows",
};
const DELETE: Record<string, string> = {
  deleteService: "services",
  deleteArticle: "articles",
  deleteReview: "reviews",
  deleteFaq: "faqs",
  deleteProject: "projects",
  deleteComparisonRow: "comparison_rows",
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) ?? {};
    const action = String(body.action ?? "") as ActionName;
    const schema = requests[action];
    if (!schema) return res.status(400).json({ error: "Unknown action" });
    const parsed = schema.safeParse(body.args ?? {});
    if (!parsed.success) return res.status(400).json({ error: "بيانات غير صالحة" });
    const args = parsed.data as Record<string, unknown>;

    const { read, write } = clients();
    if (action === "getSiteData") return res.status(200).json(await getSiteData(read));

    if (!isAdmin(req)) return res.status(401).json({ error: "كلمة سر لوحة التحكم غير صحيحة" });
    if (action === "login") return res.status(200).json({ ok: true });

    if (action === "updateSetting") {
      const { error } = await write
        .from("settings")
        .upsert({ key: args.key, value: args.value }, { onConflict: "key" });
      if (error) throw new Error(error.message);
      return res.status(200).json({ ok: true });
    }

    const saveTable = SAVE[action];
    if (saveTable) {
      const row = toRow(saveTable, args);
      if (typeof args.id === "number") {
        const { error } = await write.from(saveTable).update(row).eq("id", args.id);
        if (error) throw new Error(error.message);
        return res.status(200).json({ id: args.id });
      }
      const { data, error } = await write.from(saveTable).insert(row).select("id").single();
      if (error) throw new Error(error.message);
      return res.status(200).json({ id: (data as { id: number }).id });
    }

    const delTable = DELETE[action];
    if (delTable) {
      const { error } = await write.from(delTable).delete().eq("id", args.id as number);
      if (error) throw new Error(error.message);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "Unknown action" });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e instanceof Error ? e.message : "Server error" });
  }
}

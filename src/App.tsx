import {
createContext,
useContext,
useEffect,
useMemo,
useRef,
useState,
type CSSProperties,
type ReactNode,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
Award,
BadgeCheck,
Briefcase,
Building2,
CalendarCheck,
Check,
ChevronDown,
ChevronLeft,
ChevronRight,
DoorOpen,
Droplets,
ExternalLink,
Fence,
Gem,
Layers,
LayoutDashboard,
MapPin,
Menu,
MessageCircle,
Pencil,
Phone,
Plus,
Search,
Send,
ShieldCheck,
Sparkles,
Star,
Trash2,
Users,
X,
} from "lucide-react";
import { adminAuth, api } from "./api";
import type {
  Article,
  ComparisonRow,
  Faq,
  Project,
  Review,
  Service,
  SiteData,
} from "../shared/schemas";
import { pathToRoute, routeToPath, type Route } from "./routes";

import heroImg from "./assets/hero.jpg";
import facadeImg from "./assets/facade.jpg";
import doorsImg from "./assets/doors.jpg";
import showerImg from "./assets/shower.jpg";
import officeImg from "./assets/office.jpg";
import railingImg from "./assets/railing.jpg";
import mirrorImg from "./assets/mirror.jpg";
import riyadhImg from "./assets/riyadh.jpg";
import { falconOnly, logoFull, logoMark } from "./logo";


export const IMAGES: Record<string, string> = {
  hero: heroImg,
  facade: facadeImg,
  doors: doorsImg,
  shower: showerImg,
  office: officeImg,
  railing: railingImg,
  mirror: mirrorImg,
  riyadh: riyadhImg,
};
const IMAGE_OPTIONS = [
  { value: "facade", label: "واجهة مبنى زجاجي" },
  { value: "doors", label: "أبواب زجاج" },
  { value: "shower", label: "شاور زجاج" },
  { value: "office", label: "مكاتب زجاجية" },
  { value: "railing", label: "درابزين زجاج" },
  { value: "mirror", label: "مرايا" },
  { value: "hero", label: "صورة البطل (فيلا زجاجية)" },
  { value: "riyadh", label: "أفق الرياض" },
];
/** Parent service for each sub-service landing page (added 2026-12-06).
 *  Used to surface an explicit link back to the parent service page. */
const SUBSERVICE_PARENT: Record<string, string> = {
  "pool-railings": "railings",
  "shower-box": "showers",
  "automatic-doors": "doors",
  "shop-facades": "facades",
  "curtain-wall": "facades",
  "double-glazing": "facades",
  "frosted-film": "offices",
  "securit-glass": "facades",
  "structural-glazing": "facades",
};

/** Backlinks to the matching service page on the live site
 *  glass-alriyad.com — URLs copied verbatim from the live sitemap and
 *  verified live (HTTP 200) on 2026-12-06. Every service, including
 *  the sub-services, links to its own exact live page. Mirrors
 *  SERVICE_BACKLINKS in server/src/backlinks.ts. */
const EXTERNAL_SERVICE_LINKS: Record<string, { url: string; anchor: string }> = {
  facades: { url: "https://www.glass-alriyad.com/ar/واجهات-زجاج-الرياض", anchor: "واجهات زجاج سيكوريت بالرياض" },
  doors: { url: "https://www.glass-alriyad.com/ar/أبواب-زجاج-الرياض", anchor: "أبواب زجاج سيكوريت بالرياض" },
  showers: { url: "https://www.glass-alriyad.com/ar/شاور-زجاج-الرياض", anchor: "تفصيل شاور زجاج بالرياض" },
  offices: { url: "https://www.glass-alriyad.com/ar/قواطع-زجاج-للمكاتب", anchor: "قواطع زجاج مكاتب بالرياض" },
  railings: { url: "https://www.glass-alriyad.com/ar/درابزين-زجاج-الرياض", anchor: "درابزين زجاج سيكوريت بالرياض" },
  mirrors: { url: "https://www.glass-alriyad.com/ar/تفصيل-مرايا-الرياض", anchor: "تفصيل مرايا بالرياض" },
  "pool-railings": { url: "https://www.glass-alriyad.com/ar/services/darabzin-zajaj-masabih-alriyadh", anchor: "درابزين زجاج مسابح بالرياض" },
  "shower-box": { url: "https://www.glass-alriyad.com/ar/services/shower-box-alriyadh", anchor: "شاور بوكس بالرياض" },
  "automatic-doors": { url: "https://www.glass-alriyad.com/ar/services/automatic-glass-doors-shops-alriyadh", anchor: "أبواب زجاج أوتوماتيك للمحلات بالرياض" },
  "shop-facades": { url: "https://www.glass-alriyad.com/ar/services/shop-glass-facades-alriyadh", anchor: "واجهات محلات زجاج بالرياض" },
  "curtain-wall": { url: "https://www.glass-alriyad.com/ar/services/curtain-wall-alriyadh", anchor: "واجهات زجاج وكيرتن وول بالرياض" },
  "double-glazing": { url: "https://www.glass-alriyad.com/ar/services/double-glass-insulated-alriyadh", anchor: "واجهات زجاج ودبل جلاس بالرياض" },
  "frosted-film": { url: "https://www.glass-alriyad.com/ar/services/frosted-film-sticker-glass-offices-alriyadh", anchor: "قواطع زجاج وفيلم مصنفر للمكاتب بالرياض" },
  "securit-glass": { url: "https://www.glass-alriyad.com/ar/زجاج-سيكوريت-الرياض", anchor: "زجاج سيكوريت بالرياض" },
  "structural-glazing": { url: "https://www.glass-alriyad.com/ar/واجهات-استركشر-الرياض", anchor: "واجهات استركشر بالرياض" },
};
const LIVE_SERVICES_INDEX_URL = "https://www.glass-alriyad.com/ar/خدمات-الزجاج";

const ICON_OPTIONS = [
  { value: "building", label: "مبنى" },
  { value: "door", label: "باب" },
  { value: "droplets", label: "قطرات (شاور)" },
  { value: "briefcase", label: "حقيبة (مكاتب)" },
  { value: "railing", label: "درابزين" },
  { value: "mirror", label: "مرايا" },
];

function ServiceIcon({ icon, className }: { icon: string; className?: string }) {
  const cls = className ?? "h-6 w-6";
  switch (icon) {
    case "building":
      return <Building2 className={cls} />;
    case "door":
      return <DoorOpen className={cls} />;
    case "droplets":
      return <Droplets className={cls} />;
    case "briefcase":
      return <Briefcase className={cls} />;
    case "railing":
      return <Fence className={cls} />;
    case "mirror":
      return <Sparkles className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

/* ------------------------------- types ------------------------------ */

type EditorTarget =
  | { kind: "setting"; key: string; label: string; multiline?: boolean }
  | { kind: "service"; entity: Service | null }
  | { kind: "article"; entity: Article | null }
  | { kind: "review"; entity: Review | null }
  | { kind: "faq"; entity: Faq | null }
  | { kind: "project"; entity: Project | null }
  | { kind: "comparison"; entity: ComparisonRow | null };

type Ctx = {
  data: SiteData;
  s: (key: string, fallback?: string) => string;
  navigate: (route: Route) => void;
  editMode: boolean;
  isAdmin: boolean;
  openEditor: (target: EditorTarget) => void;
  phone: string;
  whatsapp: string;
};

const SiteCtx = createContext<Ctx | null>(null);
function useSite(): Ctx {
  const ctx = useContext(SiteCtx);
  if (!ctx) throw new Error("SiteCtx missing");
  return ctx;
}

const waLink = (whatsapp: string) => `https://wa.me/${whatsapp.replace(/\D/g, "")}`;

/** Renders CMS long-form text with a light structure convention so service
 *  pages and articles get real H2/H3 headings, lists, tables and internal
 *  links while staying plain editable text in the CMS:
 *  - "## " line → H2, "### " line → H3
 *  - consecutive "- " lines → bullet list, "1. " lines → numbered list
 *  - consecutive "| a | b |" lines → table (a "| --- |" row is skipped)
 *  - [نص](service:slug) / [نص](article:slug) inside a line → internal link
 *  - [نص](https://…) inside a line → external link (new tab, dofollow)
 *  - anything else → paragraph */
function RichText({ text, tone = "body" }: { text: string; tone?: "body" | "dim" }) {
  const { navigate } = useSite();
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  const inline = (line: string): ReactNode => {
    const parts = line.split(
      /(\[[^\]]+\]\((?:(?:service|article):[a-z0-9-]+|https?:\/\/[^\s)]+)\))/g,
    );
    if (parts.length === 1) return line;
    return parts.map((part, idx) => {
      const ext = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (ext) {
        const [, label, url] = ext;
        return (
          <a
            key={idx}
            href={url}
            target="_blank"
            rel="noopener"
            className="font-bold text-[var(--blue)] underline decoration-2 underline-offset-4"
          >
            {label}
          </a>
        );
      }
      const m = part.match(/^\[([^\]]+)\]\((service|article):([a-z0-9-]+)\)$/);
      if (!m) return <span key={idx}>{part}</span>;
      const [, label, kind, slug] = m;
      return (
        <a
          key={idx}
          href={routeToPath(
            kind === "service" ? { name: "service", slug: slug ?? "" } : { name: "article", slug: slug ?? "" },
          )}
          className="font-bold text-[var(--blue)] underline decoration-2 underline-offset-4"
          onClick={(e) => {
            e.preventDefault();
            navigate(
              kind === "service"
                ? { name: "service", slug: slug ?? "" }
                : { name: "article", slug: slug ?? "" },
            );
          }}
        >
          {label}
        </a>
      );
    });
  };

  while (i < lines.length) {
    const raw = lines[i] ?? "";
    const line = raw.trim();
    if (!line) {
      i += 1;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push(
        <h3 key={key++} className="pt-3 text-lg font-extrabold text-[var(--navy)]">
          {line.slice(4)}
        </h3>,
      );
      i += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(
        <h2 key={key++} className="pt-4 text-xl font-black text-[var(--navy)]">
          {line.slice(3)}
        </h2>,
      );
      i += 1;
      continue;
    }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("- ")) {
        items.push((lines[i] ?? "").trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={key++} className="list-disc space-y-1.5 ps-6 marker:text-[var(--blue)]">
          {items.map((item, idx) => (
            <li key={idx}>{inline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+\.\s/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={key++} className="list-decimal space-y-1.5 ps-6 marker:font-bold marker:text-[var(--blue)]">
          {items.map((item, idx) => (
            <li key={idx}>{inline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        const cells = (lines[i] ?? "")
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c.replace(/\s/g, "")) || c === "")) rows.push(cells);
        i += 1;
      }
      if (rows.length > 0) {
        const [head, ...body] = rows;
        blocks.push(
          <div key={key++} className="w-full max-w-full overflow-x-auto rounded-2xl border border-[var(--border)]">
            <table className="w-full min-w-[300px] text-start text-sm">
              <thead>
                <tr className="bg-[rgba(15,111,224,0.08)]">
                  {(head ?? []).map((c, idx) => (
                    <th key={idx} className="px-4 py-2.5 text-start font-extrabold text-[var(--navy)]">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, rIdx) => (
                  <tr key={rIdx} className="border-t border-[var(--border)]">
                    {row.map((c, cIdx) => (
                      <td key={cIdx} className="px-4 py-2.5">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
      }
      continue;
    }
    blocks.push(
      <p key={key++} className={tone === "dim" ? "text-[var(--dim)]" : undefined}>
        {inline(line)}
      </p>,
    );
    i += 1;
  }
  return <div className="space-y-4 leading-9">{blocks}</div>;
}

/** Fixed liquid-glass backdrop copied from the design: blue blobs, flowing
 *  glass ribbons, shine streaks and glass bubbles behind every page. */
function LiquidBackground() {
  return (
    <div className="liquid" aria-hidden>
      <span className="blob b1" />
      <span className="blob b2" />
      <span className="blob b3" />
      <span className="blob b4" />
      <span className="ribbon r1" />
      <span className="ribbon r2" />
      <span className="ribbon r3" />
      <span className="ribbon r4" />
      <span className="streak s1" />
      <span className="streak s2" />
      <span className="streak s3" />
      <span className="streak s4" />
      <span className="bubble bu1" />
      <span className="bubble bu2" />
      <span className="bubble bu3" />
      <span className="bubble bu4" />
      <span className="bubble bu5" />
      <svg
        className="absolute bottom-0 left-0 w-full opacity-60"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          d="M0,80 C240,130 480,20 720,60 C960,100 1200,140 1440,70 L1440,140 L0,140 Z"
          fill="rgba(255,255,255,0.55)"
        />
      </svg>
    </div>
  );
}

/** First-load intro: the crystal falcon on its own — no ring, island or
 *  wordmark — soars across the sky over a Riyadh skyline (Kingdom Centre
 *  with its arch and the Al Faisaliah pyramid), dives to the centre, and
 *  once it has landed the full logo fades in around it while the site
 *  opens underneath. Pure CSS transforms, ~1.5s total and never past 2s:
 *  a hard cap dismisses the overlay at 2s even if the site data is still
 *  loading, so the intro can never hang. Tap anywhere to skip. Dismissal
 *  timing lives in App so the flight never restarts when the loading
 *  branch swaps for the loaded site. */
function IntroSplash({
  leaving,
  settled,
  landed,
  onSkip,
}: {
  leaving: boolean;
  settled: boolean;
  landed: boolean;
  onSkip: () => void;
}) {
  const showLogo = landed || settled;
  return (
    <div
      className={`intro ${leaving ? "intro-leaving" : ""} ${settled ? "intro-settled" : ""}`}
      onClick={onSkip}
      role="button"
      aria-label="تخطي مقدمة الصقر"
    >
      <span className="intro-cloud c1" aria-hidden />
      <span className="intro-cloud c2" aria-hidden />
      <span className="intro-cloud c3" aria-hidden />
      <svg
        className="intro-skyline"
        viewBox="0 0 1440 240"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
      >
        <g fill="#0a2f6b" opacity="0.22">
          <rect x="0" y="150" width="90" height="90" />
          <rect x="112" y="108" width="56" height="132" />
          <rect x="186" y="162" width="118" height="78" />
          <rect x="330" y="132" width="66" height="108" />
          <rect x="420" y="176" width="128" height="64" />
          <path
            fillRule="evenodd"
            d="M600,240 L618,36 Q720,2 822,36 L840,240 Z M664,240 L692,98 Q720,76 748,98 L776,240 Z"
          />
          <rect x="862" y="128" width="72" height="112" />
          <path d="M972,240 L1040,58 L1108,240 Z" />
          <rect x="1150" y="118" width="62" height="122" />
          <rect x="1232" y="166" width="108" height="74" />
          <rect x="1362" y="142" width="78" height="98" />
        </g>
        <circle cx="1040" cy="152" r="15" fill="#e9f5ff" opacity="0.9" />
      </svg>
      <div className="intro-stage">
        <span className="intro-pulse" aria-hidden />
        <div className="intro-falcon">
          <img
            src={falconOnly}
            alt=""
            aria-hidden
            className={`intro-bird ${showLogo ? "intro-bird-landed" : ""}`}
          />
          <img
            src={logoFull}
            alt="صقر الجزيرة للزجاج"
            className={`intro-logo-full ${showLogo ? "intro-logo-shown" : ""}`}
          />
        </div>
        <p className="intro-loading">جارٍ تجهيز موقع صقر الجزيرة للزجاج…</p>
      </div>
      <span className="intro-hint" aria-hidden>
        اضغط للتخطي
      </span>
    </div>
  );
}

/** Scroll-reveal wrapper: soft fade + slide/scale when the block scrolls
 *  into view. Honours prefers-reduced-motion via the .reveal CSS. */
function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      setShown(true);
    };
    // Direct position check (also run on scroll/resize): reveals anything
    // within the preload band below the viewport, independent of IO.
    const check = () => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight + 3000 && r.bottom > -200) show();
    };
    check();
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) show();
        },
        { threshold: 0.05, rootMargin: "0px 0px 3000px 0px" },
      );
      io.observe(el);
      window.addEventListener("scroll", check, { passive: true });
      window.addEventListener("resize", check);
      // Safety net: when the page is not being painted (hidden tab or
      // embedded preview), IO may never fire — never trap content invisible.
      const timer =
        document.visibilityState !== "visible"
          ? window.setTimeout(show, 800)
          : undefined;
      return () => {
        io.disconnect();
        window.removeEventListener("scroll", check);
        window.removeEventListener("resize", check);
        if (timer !== undefined) window.clearTimeout(timer);
      };
    }
    const t = window.setTimeout(show, 800);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "revealed" : ""} ${className ?? ""}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/* --------------------------- small pieces --------------------------- */

/** Text that becomes click-to-edit in visual-edit mode. */
function ET({
  k,
  label,
  multiline,
  className,
  children,
}: {
  k: string;
  label: string;
  multiline?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { editMode, openEditor } = useSite();
  if (!editMode) return <span className={className}>{children}</span>;
  return (
    <span
      data-editable
      role="button"
      aria-label={`تعديل: ${label}`}
      className={className}
      onClick={(e) => {
        e.stopPropagation();
        openEditor({ kind: "setting", key: k, label, multiline });
      }}
    >
      {children}
    </span>
  );
}

/** Image that becomes click-to-edit (opens its owner entity) in edit mode. */
function EImg({
  src,
  alt,
  className,
  onEdit,
  editLabel,
}: {
  src: string;
  alt: string;
  className?: string;
  onEdit?: () => void;
  editLabel?: string;
}) {
  const { editMode } = useSite();
  if (!editMode || !onEdit) return <img src={src} alt={alt} className={className} />;
  return (
    <button
      type="button"
      data-editable
      aria-label={editLabel ?? `تعديل الصورة: ${alt}`}
      className="block w-full cursor-pointer p-0"
      onClick={(e) => {
        e.stopPropagation();
        onEdit();
      }}
    >
      <img src={src} alt={alt} className={className} />
    </button>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`التقييم ${rating} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
        />
      ))}
    </span>
  );
}

function SectionHead({
  kicker,
  kickerKey,
  title,
  titleKey,
  sub,
  subKey,
}: {
  kicker: string;
  kickerKey?: string;
  title: string;
  titleKey?: string;
  sub?: string;
  subKey?: string;
}) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <span className="glass inline-block rounded-full px-4 py-1 text-sm font-bold text-[var(--blue)]">
        {kickerKey ? (
          <ET k={kickerKey} label="عنوان القسم الصغير">
            {kicker}
          </ET>
        ) : (
          kicker
        )}
      </span>
      <h2 className="mt-3 text-2xl font-black leading-snug sm:text-3xl">
        {titleKey ? (
          <ET k={titleKey} label="عنوان القسم">
            {title}
          </ET>
        ) : (
          title
        )}
      </h2>
      {sub ? (
        <p className="mt-2 text-[var(--dim)]">
          {subKey ? (
            <ET k={subKey} label="وصف القسم" multiline>
              {sub}
            </ET>
          ) : (
            sub
          )}
        </p>
      ) : null}
    </Reveal>
  );
}

function FaqList({ faqs, scopeLabel }: { faqs: Faq[]; scopeLabel: string }) {
  const { editMode, openEditor } = useSite();
  const [open, setOpen] = useState<number | null>(0);
  if (faqs.length === 0 && !editMode) return null;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <div key={f.id} className="glass overflow-hidden rounded-3xl">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-start"
              aria-expanded={open === i}
              onClick={() => {
                if (editMode) {
                  openEditor({ kind: "faq", entity: f });
                } else {
                  setOpen(open === i ? null : i);
                }
              }}
            >
              <span className="font-bold text-[var(--navy)]" {...(editMode ? { "data-editable": true } : {})}>
                {f.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[var(--blue)] transition-transform ${open === i ? "rotate-180" : ""}`}
              />
            </button>
            {open === i && !editMode ? (
              <p className="px-5 pb-4 text-[var(--dim)]">{f.answer}</p>
            ) : null}
          </div>
        ))}
      </div>
      {editMode ? (
        <button
          type="button"
          className="mt-4 flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
          onClick={() => openEditor({ kind: "faq", entity: null })}
        >
          <Plus className="h-5 w-5" /> إضافة سؤال ({scopeLabel})
        </button>
      ) : null}
    </div>
  );
}

function CtaButtons({ big }: { big?: boolean }) {
  const { s, phone, whatsapp, editMode, openEditor } = useSite();
  const pad = big ? "px-7 py-3.5 text-lg" : "px-6 py-3";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={`tel:${phone}`}
        className={`flex items-center gap-2 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] font-bold text-white shadow-lg shadow-blue-600/25 ${pad}`}
        onClick={editMode ? (e) => e.preventDefault() : undefined}
      >
        <ET k="hero_cta" label="نص زر اطلب عرض سعر">
          {s("hero_cta")}
        </ET>
        <span aria-hidden>←</span>
      </a>
      <a
        href={waLink(whatsapp)}
        target="_blank"
        rel="noreferrer"
        className={`glass-strong flex items-center gap-2 rounded-full font-bold text-[var(--navy)] ${pad}`}
        onClick={
          editMode
            ? (e) => {
                e.preventDefault();
                openEditor({ kind: "setting", key: "hero_whatsapp_cta", label: "نص زر واتساب" });
              }
            : undefined
        }
      >
        <MessageCircle className="h-5 w-5 text-[#1faa55]" />
        <ET k="hero_whatsapp_cta" label="نص زر واتساب">
          {s("hero_whatsapp_cta")}
        </ET>
      </a>
    </div>
  );
}

/* ------------------------------- pages ------------------------------ */

function ServiceCard({ service, index }: { service: Service; index: number }) {
  const { navigate, editMode, openEditor } = useSite();
  return (
    <Reveal className="tilt-wrap" delay={(index % 6) * 70}>
      <article
        className="tilt glass shine group relative cursor-pointer overflow-hidden rounded-[24px]"
        role="button"
        tabIndex={0}
        aria-label={`خدمة ${service.title}`}
        onClick={() => {
          if (editMode) openEditor({ kind: "service", entity: service });
          else navigate({ name: "service", slug: service.slug });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") navigate({ name: "service", slug: service.slug });
        }}
        style={{ transitionDelay: `${index * 20}ms` }}
      >
        <div className="relative overflow-hidden">
          <img
            src={IMAGES[service.imageKey] ?? facadeImg}
            alt={service.title}
            className="h-40 w-full object-cover sm:h-44"
            loading="lazy"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/35" />
          <span className="pointer-events-none absolute start-[10%] top-[14%] h-0.5 w-[46%] rotate-[-5deg] rounded-full bg-white/90 blur-[0.5px]" />
        </div>
        <div className="flex items-start justify-between gap-2 px-3 pb-3 pt-3">
          <div>
            <h3 className="text-base font-extrabold leading-tight sm:text-lg">{service.title}</h3>
            <p className="mt-0.5 text-sm text-[var(--dim)]">{service.shortDesc}</p>
          </div>
          <span className="mt-0.5 shrink-0 rounded-full bg-blue-50 p-2 text-[#1a5fd0]">
            <ServiceIcon icon={service.icon} className="h-5 w-5" />
          </span>
        </div>
        {editMode ? (
          <span className="absolute end-3 top-3 rounded-full bg-[var(--blue)] px-2.5 py-1 text-xs font-bold text-white">
            اضغط للتعديل
          </span>
        ) : null}
      </article>
    </Reveal>
  );
}

function StatsBar() {
  const { s } = useSite();
  const stats = [
    { icon: Award, v: "stat_1_value", l: "stat_1_label" },
    { icon: Users, v: "stat_2_value", l: "stat_2_label" },
    { icon: Layers, v: "stat_3_value", l: "stat_3_label" },
    { icon: CalendarCheck, v: "stat_4_value", l: "stat_4_label" },
  ];
  return (
    <Reveal className="relative z-20 mx-auto -mt-10 max-w-4xl px-3 sm:-mt-12">
      <div className="glass-strong shine grid grid-cols-2 gap-y-4 overflow-hidden rounded-[26px] px-4 py-5 sm:grid-cols-4 sm:divide-x sm:divide-x-reverse sm:divide-blue-100">
        {stats.map(({ icon: Icon, v, l }) => (
          <div key={v} className="flex items-center justify-center gap-3 px-2">
            <Icon className="h-8 w-8 shrink-0 text-[#1a5fd0]" strokeWidth={1.6} />
            <div>
              <div className="font-display text-xl font-black leading-none text-[var(--navy)] sm:text-2xl">
                <ET k={v} label="رقم الإحصائية">
                  {s(v)}
                </ET>
              </div>
              <div className="mt-1 text-xs text-[var(--dim)] sm:text-sm">
                <ET k={l} label="وصف الإحصائية">
                  {s(l)}
                </ET>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

function ComparisonTable({ compact }: { compact?: boolean }) {
  const { data, editMode, openEditor } = useSite();
  const rows = compact ? data.comparison.slice(0, 3) : data.comparison;
  if (rows.length === 0) return null;
  return (
    <div className="glass overflow-hidden rounded-[26px]">
      {/* stacked cards on phones */}
      <div className="divide-y divide-blue-50 sm:hidden">
        {rows.map((r) => (
          <div
            key={r.id}
            className="p-4"
            {...(editMode ? { "data-editable": true, role: "button", "aria-label": `تعديل صف المقارنة: ${r.criterion}` } : {})}
            onClick={editMode ? () => openEditor({ kind: "comparison", entity: r }) : undefined}
          >
            <p className="font-black text-[var(--navy)]">{r.criterion}</p>
            <p className="mt-2 flex items-start gap-1.5">
              <Check className="mt-1 h-4 w-4 shrink-0 text-[#1faa55]" />
              <span>
                <span className="font-bold text-[var(--blue)]">صقر الجزيرة للزجاج: </span>
                {r.ours}
              </span>
            </p>
            <p className="mt-1 ps-5 text-[var(--dim)]">
              <span className="font-bold">شركات أخرى: </span>
              {r.others}
            </p>
          </div>
        ))}
      </div>
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[520px] text-start">
          <thead>
            <tr className="bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] text-white">
              <th className="px-4 py-3 text-start font-bold">وجه المقارنة</th>
              <th className="px-4 py-3 text-start font-bold">صقر الجزيرة للزجاج</th>
              <th className="px-4 py-3 text-start font-bold">شركات أخرى</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className="border-t border-blue-50"
                {...(editMode ? { "data-editable": true, role: "button", "aria-label": `تعديل صف المقارنة: ${r.criterion}` } : {})}
                onClick={
                  editMode ? () => openEditor({ kind: "comparison", entity: r }) : undefined
                }
              >
                <td className="px-4 py-3 font-bold text-[var(--navy)]">{r.criterion}</td>
                <td className="px-4 py-3">
                  <span className="flex items-start gap-1.5">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#1faa55]" />
                    {r.ours}
                  </span>
                </td>
                <td className="px-4 py-3 text-[var(--dim)]">{r.others}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const { editMode, openEditor } = useSite();
  return (
    <Reveal className="h-full">
    <figure
      className="glass h-full rounded-[24px] p-5"
      {...(editMode
        ? {
            "data-editable": true,
            role: "button",
            "aria-label": `تعديل تقييم ${review.name}`,
            onClick: () => openEditor({ kind: "review", entity: review }),
          }
        : {})}
    >
      <Stars rating={review.rating} />
      <blockquote className="mt-3 leading-8 text-[var(--text)]">{review.text}</blockquote>
      <figcaption className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-bold text-[var(--navy)]">{review.name}</span>
        <span className="flex items-center gap-1 text-[var(--dim)]">
          <MapPin className="h-3.5 w-3.5" /> {review.area}
        </span>
        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-bold text-[var(--blue)]">
          {review.service}
        </span>
      </figcaption>
    </figure>
    </Reveal>
  );
}

/* ------------------------- works gallery ------------------------- */

type GalleryItem = {
  key: string;
  imageKey: string;
  title: string;
  category: string;
  project?: Project;
  service?: Service;
};

/** Big works gallery on the home page: every project and service photo in
 *  the site, tight grid, filter by service, tap to enlarge. Items come from
 *  the CMS projects/services, so adding a project adds its photo here. */
function GallerySection() {
  const { data, navigate, editMode, openEditor } = useSite();
  const items = useMemo<GalleryItem[]>(() => {
    const list: GalleryItem[] = [];
    const seen = new Set<string>();
    list.push({
      key: "hero",
      imageKey: "hero",
      title: "واجهة فيلا زجاجية مع مسبح",
      category: data.services[0]?.title ?? "واجهات زجاج",
    });
    seen.add("hero");
    for (const p of data.projects) {
      list.push({
        key: `p-${p.id}`,
        imageKey: p.imageKey,
        title: p.title,
        category: p.service,
        project: p,
      });
      seen.add(p.imageKey);
    }
    for (const svc of data.services) {
      // Every service appears in the gallery under its own title, even when
      // a sub-service reuses its parent service's photo.
      list.push({
        key: `s-${svc.id}`,
        imageKey: svc.imageKey,
        title: svc.title,
        category: svc.title,
        service: svc,
      });
      seen.add(svc.imageKey);
    }
    return list;
  }, [data.projects, data.services]);
  const categories = useMemo(
    () => ["الكل", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))],
    [items],
  );
  const [cat, setCat] = useState("الكل");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const shown = cat === "الكل" ? items : items.filter((i) => i.category === cat);
  const current = lightbox !== null ? shown[lightbox] : undefined;

  const openItem = (item: GalleryItem, idx: number) => {
    if (editMode) {
      if (item.project) openEditor({ kind: "project", entity: item.project });
      else if (item.service) openEditor({ kind: "service", entity: item.service });
      return;
    }
    setLightbox(idx);
  };

  return (
    <section className="mx-auto max-w-7xl px-3 py-10 sm:px-5">
      <SectionHead
        kicker="مشاريعنا"
        title="معرض أعمال صقر الجزيرة للزجاج"
        sub="صور من مشاريعنا وخدماتنا في الرياض — اضغط على أي صورة لتكبيرها"
      />
      <div
        className="mt-7 flex flex-wrap justify-center gap-2"
        role="tablist"
        aria-label="تصنيفات معرض الأعمال"
      >
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            className={`min-h-11 rounded-full px-5 font-bold ${
              cat === c
                ? "bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] text-white"
                : "glass-strong text-[var(--navy)]"
            }`}
            onClick={() => {
              setCat(c);
              setLightbox(null);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-1.5 sm:gap-2 lg:grid-cols-3">
        {shown.map((item, idx) => {
          const featured = idx === 0 && cat === "الكل";
          return (
            <Reveal key={item.key} delay={(idx % 3) * 80} className={featured ? "col-span-2" : ""}>
              <button
                type="button"
                className="group relative block h-full w-full overflow-hidden rounded-[18px]"
                aria-label={`تكبير صورة: ${item.title}`}
                onClick={() => openItem(item, idx)}
              >
                <img
                  src={IMAGES[item.imageKey] ?? facadeImg}
                  alt={item.title}
                  className={`w-full object-cover ${featured ? "h-56 sm:h-72" : "h-44 sm:h-56"}`}
                  loading="lazy"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/30" />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a2f6b]/75 via-[#0a2f6b]/25 to-transparent px-3 pb-2.5 pt-10 text-start">
                  <span className="block text-sm font-extrabold text-white sm:text-base">
                    {item.title}
                  </span>
                  <span className="mt-0.5 inline-block rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                    {item.category}
                  </span>
                </span>
                {editMode ? (
                  <span className="absolute end-3 top-3 rounded-full bg-[var(--blue)] px-2.5 py-1 text-xs font-bold text-white">
                    اضغط للتعديل
                  </span>
                ) : null}
              </button>
            </Reveal>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <p className="py-10 text-center text-[var(--dim)]">لا توجد صور في هذا التصنيف بعد.</p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          className="glass-strong min-h-11 rounded-full px-6 font-bold text-[var(--navy)]"
          onClick={() => navigate({ name: "projects" })}
        >
          صفحة المشاريع ←
        </button>
        {editMode ? (
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
            onClick={() => openEditor({ kind: "project", entity: null })}
          >
            <Plus className="h-5 w-5" /> إضافة مشروع (صورة للمعرض)
          </button>
        ) : null}
      </div>

      {/* ---------- lightbox ---------- */}
      {current ? (
        <div
          className="fixed inset-0 z-[85] flex bg-[#0a2f6b]/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`صورة مكبرة: ${current.title}`}
        >
          <button
            type="button"
            aria-label="إغلاق الصورة المكبرة"
            className="absolute inset-0 cursor-default"
            onClick={() => setLightbox(null)}
          />
          <figure className="relative m-auto w-full max-w-3xl">
            <img
              src={IMAGES[current.imageKey] ?? facadeImg}
              alt={current.title}
              className="max-h-[72vh] w-full rounded-[22px] object-contain shadow-2xl"
            />
            <figcaption className="glass-strong mt-3 flex items-center justify-between gap-3 rounded-full py-2 pe-3 ps-5">
              <span className="min-w-0">
                <span className="block truncate font-extrabold text-[var(--navy)]">
                  {current.title}
                </span>
                <span className="block text-xs font-bold text-[var(--dim)]">{current.category}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="الصورة السابقة"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[var(--navy)]"
                  onClick={() =>
                    setLightbox((i) =>
                      i === null ? i : (i - 1 + shown.length) % shown.length,
                    )
                  }
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="الصورة التالية"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[var(--navy)]"
                  onClick={() =>
                    setLightbox((i) => (i === null ? i : (i + 1) % shown.length))
                  }
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="إغلاق"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--navy)] text-white"
                  onClick={() => setLightbox(null)}
                >
                  <X className="h-5 w-5" />
                </button>
              </span>
            </figcaption>
          </figure>
        </div>
      ) : null}
    </section>
  );
}

function HomePage() {
  const { data, s, navigate, editMode, openEditor } = useSite();
  const generalFaqs = data.faqs.filter((f) => f.scope === "general");
  const areas = s("areas").split("،").map((a) => a.trim()).filter(Boolean);
  return (
    <div>
      {/* ---------- Hero: full-bleed photo with the copy over it, as in the design ---------- */}
      <section className="mx-auto max-w-7xl px-3 pt-4 sm:px-5">
        <div className="glass relative overflow-hidden rounded-[30px]">
          {/* photo fills the whole hero, like the design image */}
          <div className="absolute inset-0">
            <EImg
              src={heroImg}
              alt="فيلا زجاجية فاخرة مع مسبح وإطلالة على أفق الرياض"
              className="absolute inset-0 h-full w-full object-cover object-[58%_center] lg:object-center"
              editLabel="صورة الواجهة الرئيسية"
              onEdit={() =>
                openEditor({ kind: "setting", key: "hero_title", label: "عنوان الواجهة" })
              }
            />
          </div>
          {/* icy veil so the navy copy stays readable over the photo */}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#eef6ff]/95 via-[#eef6ff]/72 to-[#eef6ff]/10 lg:bg-gradient-to-l lg:from-[#eef6ff]/94 lg:via-[#eef6ff]/52 lg:to-transparent" />
          {/* shine streaks on the glass, as in the design */}
          <span className="pointer-events-none absolute start-[8%] top-[9%] h-1 w-[52%] rotate-[-4deg] rounded-full bg-white/90 blur-[1px] lg:w-[36%]" />
          <span className="pointer-events-none absolute bottom-[16%] end-[5%] h-1 w-[38%] rotate-[3deg] rounded-full bg-white/80 blur-[1px]" />
          <span
            className="bubble pointer-events-none hidden sm:block"
            style={{ width: 74, height: 74, top: "10%", insetInlineEnd: "4%" }}
            aria-hidden
          />
          <span
            className="bubble pointer-events-none"
            style={{ width: 42, height: 42, bottom: "20%", insetInlineStart: "5%" }}
            aria-hidden
          />
          {/* liquid wave curling across the bottom of the photo */}
          <svg
            className="liquid-wave bottom-0 h-[74px] text-white/55 sm:h-[96px]"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              d="M0,64 C240,110 480,10 720,48 C960,86 1200,120 1440,56 L1440,120 L0,120 Z"
              fill="currentColor"
            />
            <path
              d="M0,84 C260,124 520,36 780,66 C1040,96 1240,116 1440,80"
              fill="none"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="3"
            />
          </svg>
          <div className="relative z-10 flex min-h-[548px] flex-col justify-center gap-4 p-6 sm:min-h-[500px] sm:p-9 lg:min-h-[520px] lg:max-w-[54%]">
            <span className="glass-strong flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-[var(--navy)]">
              <BadgeCheck className="h-5 w-5 text-[#1a5fd0]" />
              <ET k="hero_badge" label="شارة الواجهة">
                {s("hero_badge")}
              </ET>
            </span>
            <h1 className="text-3xl font-black leading-[1.35] sm:text-4xl lg:text-[44px] lg:leading-[1.3]">
              <ET k="hero_title" label="العنوان الرئيسي">
                {s("hero_title")}
              </ET>
            </h1>
            <p className="text-lg font-medium text-[var(--dim)]">
              <ET k="hero_subtitle" label="العنوان الفرعي">
                {s("hero_subtitle")}
              </ET>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {[
                { icon: Gem, k: "badge_1" },
                { icon: ShieldCheck, k: "badge_2" },
                { icon: BadgeCheck, k: "badge_3" },
              ].map(({ icon: Icon, k }) => (
                <span
                  key={k}
                  className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-[var(--navy)]"
                >
                  <Icon className="h-5 w-5 text-[#1a5fd0]" />
                  <ET k={k} label="شارة مميزة">
                    {s(k)}
                  </ET>
                </span>
              ))}
            </div>
            <CtaButtons big />
          </div>
        </div>
        <StatsBar />
      </section>

      {/* ---------- Services ---------- */}
      <section className="relative mx-auto max-w-7xl overflow-x-clip px-3 pb-4 pt-14 sm:px-5">
        {/* liquid domes and wave behind the cards, as in the design.
            The domes bleed past the section edges on purpose; the section
            clips them horizontally so they can never widen the page. */}
        <div className="pointer-events-none absolute inset-0 overflow-x-clip" aria-hidden>
          <svg
            className="liquid-wave bottom-0 h-[210px] opacity-70 sm:h-[260px]"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
          >
            <path
              d="M0,150 C180,40 420,20 720,110 C1020,200 1240,150 1440,60 L1440,260 L0,260 Z"
              fill="rgba(190,225,255,0.4)"
            />
            <path
              d="M0,170 C200,66 440,44 720,128 C1000,212 1230,168 1440,84"
              fill="none"
              stroke="rgba(255,255,255,0.95)"
              strokeWidth="3"
            />
          </svg>
          <span
            className="bubble"
            style={{ width: 150, height: 150, bottom: 6, insetInlineStart: -56 }}
          />
          <span
            className="bubble"
            style={{ width: 190, height: 190, bottom: -30, insetInlineEnd: -64 }}
          />
          <span
            className="bubble"
            style={{ width: 54, height: 54, top: 26, insetInlineEnd: "7%" }}
          />
          <span className="absolute start-[6%] top-[16%] h-1 w-[30%] rotate-[-4deg] rounded-full bg-white/90 blur-[1px]" />
        </div>
        <div className="relative">
          <SectionHead
          kicker={s("services_kicker")}
          kickerKey="services_kicker"
          title={s("services_title")}
          titleKey="services_title"
          sub={s("services_subtitle")}
          subKey="services_subtitle"
        />
        <div className="mt-8 grid grid-cols-2 gap-1.5 sm:gap-2 md:grid-cols-3 xl:grid-cols-6">
          {data.services.map((svc, i) => (
            <ServiceCard key={svc.id} service={svc} index={i} />
          ))}
        </div>
        {editMode ? (
          <button
            type="button"
            className="mt-5 flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
            onClick={() => openEditor({ kind: "service", entity: null })}
          >
            <Plus className="h-5 w-5" /> إضافة خدمة جديدة
          </button>
        ) : null}
        </div>
      </section>

      {/* ---------- Works gallery: all project & service photos ---------- */}
      <GallerySection />

      {/* ---------- Comparison ---------- */}
      <section className="mx-auto max-w-5xl px-3 py-10 sm:px-5">
        <SectionHead
          kicker="لماذا نحن؟"
          title="مقارنة سريعة: صقر الجزيرة للزجاج وشركات أخرى"
          sub="معايير واضحة تساعدك تقارن قبل ما تطلب — وكلها قابلة للتعديل من لوحة التحكم"
        />
        <div className="mt-8">
          <ComparisonTable compact />
        </div>
        {editMode ? (
          <button
            type="button"
            className="mt-4 flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
            onClick={() => openEditor({ kind: "comparison", entity: null })}
          >
            <Plus className="h-5 w-5" /> إضافة وجه مقارنة
          </button>
        ) : null}
      </section>

      {/* ---------- Reviews preview ---------- */}
      {data.reviews.length > 0 ? (
        <section className="mx-auto max-w-7xl px-3 py-10 sm:px-5">
          <SectionHead kicker="تقييمات" title="ماذا قال عملاؤنا؟" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.reviews.slice(0, 4).map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
          <div className="mt-6 text-center">
            <button
              type="button"
              className="glass-strong min-h-11 rounded-full px-6 font-bold text-[var(--navy)]"
              onClick={() => navigate({ name: "reviews" })}
            >
              كل التقييمات ←
            </button>
          </div>
        </section>
      ) : null}

      {/* ---------- Local SEO / areas ---------- */}
      <section className="mx-auto max-w-5xl px-3 py-10 sm:px-5">
        <div className="glass rounded-[26px] p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-black sm:text-2xl">
            <MapPin className="h-6 w-6 text-[#1a5fd0]" />
            شركة زجاج سيكوريت في الرياض — نخدم جميع الأحياء
          </h2>
          <p className="mt-3 text-[var(--dim)]">
            <ET k="about_text" label="نص من نحن" multiline>
              {s("about_text")}
            </ET>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {areas.map((a) => (
              <span
                key={a}
                className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-[var(--navy)]"
              >
                {a}
              </span>
            ))}
          </div>
          {editMode ? (
            <button
              type="button"
              className="mt-4 flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
              onClick={() =>
                openEditor({ kind: "setting", key: "areas", label: "الأحياء المخدومة", multiline: true })
              }
            >
              <Pencil className="h-4 w-4" /> تعديل الأحياء
            </button>
          ) : null}
        </div>
      </section>

      {/* ---------- FAQ (AEO) ---------- */}
      <section className="mx-auto max-w-5xl px-3 py-10 sm:px-5">
        <SectionHead kicker="أسئلة شائعة" title="إجابات سريعة عن خدماتنا" />
        <div className="mt-8">
          <FaqList faqs={generalFaqs} scopeLabel="عام" />
        </div>
      </section>

      {/* ---------- Articles preview ---------- */}
      {data.articles.length > 0 ? (
        <section className="mx-auto max-w-7xl px-3 py-10 sm:px-5">
          <SectionHead kicker="المدونة" title="مقالات تهمك قبل ما تركّب زجاج" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.articles.slice(0, 3).map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
          <div className="mt-6 text-center">
            <button
              type="button"
              className="glass-strong min-h-11 rounded-full px-6 font-bold text-[var(--navy)]"
              onClick={() => navigate({ name: "articles" })}
            >
              كل المقالات ←
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { editMode, openEditor } = useSite();
  return (
    <Reveal className="h-full">
    <article
      className="glass h-full overflow-hidden rounded-[24px]"
      {...(editMode
        ? {
            "data-editable": true,
            role: "button",
            "aria-label": `تعديل مشروع ${project.title}`,
            onClick: () => openEditor({ kind: "project", entity: project }),
          }
        : {})}
    >
      <img
        src={IMAGES[project.imageKey] ?? facadeImg}
        alt={project.title}
        className="h-44 w-full object-cover"
        loading="lazy"
      />
      <div className="p-4">
        <h3 className="font-extrabold">{project.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-[var(--dim)]">
          <MapPin className="h-4 w-4" /> {project.area} · {project.service}
        </p>
        <p className="mt-2 text-sm text-[var(--dim)]">{project.description}</p>
      </div>
    </article>
    </Reveal>
  );
}

function ArticleCard({ article }: { article: Article }) {
  const { navigate, editMode, openEditor } = useSite();
  return (
    <Reveal className="h-full">
    <article
      className="glass h-full cursor-pointer overflow-hidden rounded-[24px]"
      role="button"
      tabIndex={0}
      aria-label={`مقال: ${article.title}`}
      onClick={() => {
        if (editMode) openEditor({ kind: "article", entity: article });
        else navigate({ name: "article", slug: article.slug });
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") navigate({ name: "article", slug: article.slug });
      }}
    >
      <img
        src={IMAGES[article.imageKey] ?? facadeImg}
        alt={article.title}
        className="h-44 w-full object-cover"
        loading="lazy"
      />
      <div className="p-5">
        <time className="text-xs font-bold text-[var(--blue)]">{article.publishedDate}</time>
        <h3 className="mt-1.5 font-extrabold leading-relaxed">{article.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-[var(--dim)]">{article.excerpt}</p>
        <span className="mt-3 inline-block font-bold text-[var(--blue)]">اقرأ المقال ←</span>
      </div>
    </article>
    </Reveal>
  );
}

function ServicePage({ slug }: { slug: string }) {
  const { data, navigate, phone, whatsapp } = useSite();
  const service = data.services.find((x) => x.slug === slug);
  if (!service) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-black">الخدمة غير موجودة</h1>
        <button
          type="button"
          className="glass-strong mt-4 min-h-11 rounded-full px-6 font-bold text-[var(--navy)]"
          onClick={() => navigate({ name: "home" })}
        >
          العودة للرئيسية
        </button>
      </div>
    );
  }
  const features = service.features.split("\n").map((f) => f.trim()).filter(Boolean);
  const faqs = data.faqs.filter((f) => f.scope === service.slug);
  const parentSlug = SUBSERVICE_PARENT[service.slug];
  const parent = parentSlug
    ? data.services.find((x) => x.slug === parentSlug)
    : undefined;
  const related = [
    ...(parent ? [parent] : []),
    ...data.services.filter((x) => x.id !== service.id && x.id !== parent?.id),
  ].slice(0, 3);
  const projects = data.projects.filter((p) => p.service === service.title);
  const externalLink = EXTERNAL_SERVICE_LINKS[service.slug];
  return (
    <div className="mx-auto max-w-7xl px-3 pb-6 pt-4 sm:px-5">
      <div className="glass relative overflow-hidden rounded-[30px]">
        <img
          src={IMAGES[service.imageKey] ?? facadeImg}
          alt={service.title}
          className="h-56 w-full object-cover sm:h-72"
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a2f6b]/55 via-transparent to-transparent" />
        <div className="absolute bottom-0 right-0 p-6 sm:p-8">
          <span className="glass-strong flex w-fit items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold text-[var(--navy)]">
            <ServiceIcon icon={service.icon} className="h-5 w-5 text-[#1a5fd0]" />
            {service.shortDesc}
          </span>
          <h1 className="mt-3 text-3xl font-black text-white drop-shadow sm:text-4xl">
            {service.seoTitle.split("|")[0]?.trim() || `${service.title} في الرياض`}
          </h1>
        </div>
      </div>

      {parent ? (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm font-bold text-[var(--dim)]">
          <span>هذه الصفحة جزء من خدمة</span>
          <button
            type="button"
            className="glass-strong min-h-9 rounded-full px-4 font-extrabold text-[var(--navy)]"
            onClick={() => navigate({ name: "service", slug: parent.slug })}
          >
            {parent.title} {parent.shortDesc} ←
          </button>
        </div>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="glass min-w-0 rounded-[26px] p-6 sm:p-8">
          <h2 className="text-xl font-black">عن الخدمة</h2>
          <div className="mt-3">
            <RichText text={service.longDesc} tone="dim" />
          </div>
          {features.length > 0 ? (
            <>
              <h2 className="mt-6 text-xl font-black">ماذا تشمل الخدمة؟</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-1.5 h-5 w-5 shrink-0 text-[#1faa55]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <div className="mt-7">
            <CtaButtons />
          </div>
        </div>
        <aside className="glass h-fit min-w-0 rounded-[26px] p-6">
          <h2 className="text-lg font-black">اطلب الخدمة الآن</h2>
          <p className="mt-2 text-sm text-[var(--dim)]">
            معاينة وأخذ مقاسات داخل الرياض، ثم تفصيل وتركيب على أعلى معايير الجودة.
          </p>
          <a
            href={`tel:${phone}`}
            className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] font-bold text-white"
          >
            <Phone className="h-5 w-5" /> {phone}
          </a>
          <a
            href={waLink(whatsapp)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1faa55] font-bold text-white"
          >
            <MessageCircle className="h-5 w-5" /> تواصل واتساب
          </a>
        </aside>
      </div>

      {externalLink ? (
        <section className="pt-8" aria-label="هذه الخدمة على موقعنا الرئيسي">
          <div className="glass rounded-[26px] p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="flex items-center gap-2 text-lg font-black sm:text-xl">
                  <ExternalLink className="h-5 w-5 shrink-0 text-[#1a5fd0]" />
                  هذه الخدمة على موقعنا الرئيسي
                </h2>
                <p className="mt-2 text-[var(--dim)]">
                  صفحة {service.title} {service.shortDesc} موجودة أيضًا على موقعنا الرئيسي
                  glass-alriyad.com مع تفاصيل إضافية وأمثلة من أعمالنا — نفس الفريق ونفس الجودة.
                </p>
              </div>
              <a
                href={externalLink.url}
                target="_blank"
                rel="noopener"
                className="flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] px-6 font-bold text-white shadow-lg shadow-blue-600/25"
              >
                {externalLink.anchor}
                <ExternalLink className="h-4.5 w-4.5" />
              </a>
            </div>
            <p className="mt-4 border-t border-blue-100 pt-3 text-sm text-[var(--dim)]">
              تصفّح كل خدماتنا على الموقع الرئيسي:{" "}
              <a
                href={LIVE_SERVICES_INDEX_URL}
                target="_blank"
                rel="noopener"
                className="font-bold text-[var(--blue)] underline decoration-2 underline-offset-4"
              >
                خدمات الزجاج على glass-alriyad.com
              </a>
            </p>
          </div>
        </section>
      ) : null}

      {projects.length > 0 ? (
        <section className="py-10">
          <SectionHead kicker="مشاريعنا" title={`مشاريع ${service.title}`} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      ) : null}

      {faqs.length > 0 ? (
        <section className="py-6">
          <SectionHead kicker="أسئلة شائعة" title={`أسئلة عن ${service.title}`} />
          <div className="mt-8">
            <FaqList faqs={faqs} scopeLabel={service.title} />
          </div>
        </section>
      ) : null}

      <section className="py-8">
        <SectionHead kicker="خدماتنا" title="خدمات أخرى قد تهمك" />
        <div className="mt-8 grid grid-cols-2 gap-1.5 sm:gap-2 md:grid-cols-3">
          {related.map((svc, i) => (
            <ServiceCard key={svc.id} service={svc} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

function ArticlesPage() {
  const { data, editMode, openEditor } = useSite();
  const sorted = useMemo(
    () => [...data.articles].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)),
    [data.articles],
  );
  return (
    <div className="mx-auto max-w-7xl px-3 pb-6 pt-10 sm:px-5">
      <SectionHead
        kicker="المدونة"
        title="مقالات صقر الجزيرة للزجاج"
        sub="معلومات عملية عن الزجاج السيكوريت والدرابزين والشاور والقواطع — قبل ما تطلب التنفيذ"
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </div>
      {editMode ? (
        <button
          type="button"
          className="mt-6 flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
          onClick={() => openEditor({ kind: "article", entity: null })}
        >
          <Plus className="h-5 w-5" /> إضافة مقال
        </button>
      ) : null}
    </div>
  );
}

function ArticlePage({ slug }: { slug: string }) {
  const { data, navigate } = useSite();
  const article = data.articles.find((a) => a.slug === slug);
  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-black">المقال غير موجود</h1>
        <button
          type="button"
          className="glass-strong mt-4 min-h-11 rounded-full px-6 font-bold text-[var(--navy)]"
          onClick={() => navigate({ name: "articles" })}
        >
          العودة للمدونة
        </button>
      </div>
    );
  }
  const others = data.articles.filter((a) => a.id !== article.id).slice(0, 3);
  return (
    <div className="mx-auto max-w-4xl px-3 pb-6 pt-4 sm:px-5">
      <div className="glass overflow-hidden rounded-[30px]">
        <img
          src={IMAGES[article.imageKey] ?? facadeImg}
          alt={article.title}
          className="h-56 w-full object-cover sm:h-80"
        />
        <div className="p-6 sm:p-9">
          <time className="text-sm font-bold text-[var(--blue)]">{article.publishedDate}</time>
          <h1 className="mt-2 text-2xl font-black leading-relaxed sm:text-3xl">{article.title}</h1>
          <div className="mt-4 text-[var(--text)]">
            <RichText text={article.body} />
          </div>
          <div className="mt-8 border-t border-blue-50 pt-6">
            <CtaButtons />
          </div>
        </div>
      </div>
      {others.length > 0 ? (
        <section className="py-10">
          <SectionHead kicker="المدونة" title="مقالات أخرى" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ProjectsPage() {
  const { data, editMode, openEditor } = useSite();
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of data.projects) if (p.service) set.add(p.service);
    return ["الكل", ...set];
  }, [data.projects]);
  const [cat, setCat] = useState("الكل");
  const shown = cat === "الكل" ? data.projects : data.projects.filter((p) => p.service === cat);
  return (
    <div className="mx-auto max-w-7xl px-3 pb-6 pt-10 sm:px-5">
      <SectionHead
        kicker="مشاريعنا"
        title="معرض أعمال صقر الجزيرة للزجاج"
        sub="مشاريع نفّذناها في أحياء الرياض — صفِّ حسب نوع الخدمة"
      />
      <div className="mt-7 flex flex-wrap justify-center gap-2" role="tablist" aria-label="تصنيفات المشاريع">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            className={`min-h-11 rounded-full px-5 font-bold ${
              cat === c
                ? "bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] text-white"
                : "glass-strong text-[var(--navy)]"
            }`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="py-10 text-center text-[var(--dim)]">لا توجد مشاريع في هذا التصنيف بعد.</p>
      ) : null}
      {editMode ? (
        <button
          type="button"
          className="mt-6 flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
          onClick={() => openEditor({ kind: "project", entity: null })}
        >
          <Plus className="h-5 w-5" /> إضافة مشروع
        </button>
      ) : null}
    </div>
  );
}

function ReviewsPage() {
  const { data, editMode, openEditor } = useSite();
  const avg =
    data.reviews.length > 0
      ? (data.reviews.reduce((sum, r) => sum + r.rating, 0) / data.reviews.length).toFixed(1)
      : "0";
  return (
    <div className="mx-auto max-w-7xl px-3 pb-6 pt-10 sm:px-5">
      <SectionHead
        kicker="تقييمات"
        title="تقييمات عملاء صقر الجزيرة للزجاج"
        sub={data.reviews.length > 0 ? `متوسط التقييم ${avg} من 5 بناءً على ${data.reviews.length} تقييمًا منشورًا هنا` : undefined}
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.reviews.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </div>
      {editMode ? (
        <button
          type="button"
          className="mt-6 flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
          onClick={() => openEditor({ kind: "review", entity: null })}
        >
          <Plus className="h-5 w-5" /> إضافة تقييم
        </button>
      ) : null}
      <div className="mx-auto mt-12 max-w-3xl">
        <SectionHead kicker="أسئلة شائعة" title="قبل ما تطلب، اسألنا" />
        <div className="mt-8">
          <FaqList faqs={data.faqs.filter((f) => f.scope === "general")} scopeLabel="عام" />
        </div>
      </div>
    </div>
  );
}

function AboutPage() {
  const { s } = useSite();
  return (
    <div className="mx-auto max-w-5xl px-3 pb-6 pt-4 sm:px-5">
      <div className="glass overflow-hidden rounded-[30px]">
        <img src={riyadhImg} alt="أفق مدينة الرياض" className="h-52 w-full object-cover sm:h-72" />
        <div className="p-6 sm:p-9">
          <h1 className="text-2xl font-black sm:text-3xl">من نحن — صقر الجزيرة للزجاج</h1>
          <p className="mt-3 whitespace-pre-line text-[var(--dim)]">
            <ET k="about_text" label="نص من نحن" multiline>
              {s("about_text")}
            </ET>
          </p>
        </div>
      </div>
      <div className="pt-12">
        <StatsBar />
      </div>
      <section className="py-12">
        <SectionHead kicker="لماذا نحن؟" title="صقر الجزيرة للزجاج مقارنة بشركات أخرى" />
        <div className="mt-8">
          <ComparisonTable />
        </div>
      </section>
    </div>
  );
}

function ContactPage() {
  const { s, phone, whatsapp } = useSite();
  const areas = s("areas").split("،").map((a) => a.trim()).filter(Boolean);
  return (
    <div className="mx-auto max-w-4xl px-3 pb-6 pt-10 sm:px-5">
      <SectionHead
        kicker="تواصل معنا"
        title="اطلب عرض سعر أو احجز معاينة"
        sub="اتصل بنا أو راسلنا واتساب، وسنرد عليك في أسرع وقت"
      />
      <div className="glass mt-8 rounded-[26px] p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <a
            href={`tel:${phone}`}
            className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] text-lg font-bold text-white"
          >
            <Phone className="h-6 w-6" />
            <ET k="phone" label="رقم الهاتف">
              {phone}
            </ET>
          </a>
          <a
            href={waLink(whatsapp)}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#1faa55] text-lg font-bold text-white"
          >
            <MessageCircle className="h-6 w-6" /> واتساب مباشر
          </a>
        </div>
        <h2 className="mt-7 flex items-center gap-2 text-lg font-black">
          <MapPin className="h-5 w-5 text-[#1a5fd0]" /> مناطق الخدمة في الرياض
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {areas.map((a) => (
            <span key={a} className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-[var(--navy)]">
              {a}
            </span>
          ))}
        </div>
        <p className="mt-5 text-[var(--dim)]">
          الموقع الإلكتروني: www.glass-alriyad.com — صقر الجزيرة للزجاج والألومنيوم، الرياض، المملكة
          العربية السعودية.
        </p>
      </div>
      <div className="mt-10">
        <SectionHead kicker="أسئلة شائعة" title="إجابات سريعة" />
        <div className="mt-8">
          <ContactFaqs />
        </div>
      </div>
    </div>
  );
}

function ContactFaqs() {
  const { data } = useSite();
  return <FaqList faqs={data.faqs.filter((f) => f.scope === "general")} scopeLabel="عام" />;
}

/* ------------------------- header / footer -------------------------- */

const NAV: { label: string; route: Route }[] = [
  { label: "الرئيسية", route: { name: "home" } },
  { label: "مشاريعنا", route: { name: "projects" } },
  { label: "المدونة", route: { name: "articles" } },
  { label: "من نحن", route: { name: "about" } },
  { label: "تواصل معنا", route: { name: "contact" } },
];

function Header({ route, onAdmin }: { route: Route; onAdmin: () => void }) {
  const { data, s, navigate, phone, whatsapp, editMode, isAdmin } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [svcOpen, setSvcOpen] = useState(false);
  const isActive = (r: Route) =>
    r.name === route.name ||
    (r.name === "articles" && route.name === "article") ||
    (r.name === "home" && route.name === "service");
  const go = (r: Route) => {
    navigate(r);
    setMenuOpen(false);
    setSvcOpen(false);
  };
  // While the mobile menu is open, lock the page scroll behind it so the
  // gesture goes to the menu panel (which scrolls on its own).
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);
  return (
    <header className="sticky top-3 z-50 mx-auto max-w-7xl px-3 sm:px-5">
      <div className="glass-strong relative flex items-center justify-between gap-2 rounded-full py-2 pe-3 ps-2">
        {/* logo block */}
        <button
          type="button"
          aria-label="صقر الجزيرة للزجاج — الرئيسية"
          className="glass flex items-center gap-2.5 rounded-full py-1.5 pe-4 ps-2"
          onClick={() => go({ name: "home" })}
        >
          <img src={logoMark} alt="شعار صقر الجزيرة للزجاج" className="h-11 w-auto" />
          <span className="text-start leading-tight">
            <span className="font-display block text-lg font-black text-[var(--navy)]">
              {s("site_name")}
            </span>
            <span className="block text-[11px] font-medium text-[var(--dim)]">
              — {s("tagline")} —
            </span>
          </span>
        </button>

        {/* desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
          <button
            type="button"
            className={`relative min-h-10 rounded-full px-4 font-bold text-[var(--navy)] ${route.name === "home" ? "bg-blue-100/80" : ""}`}
            onClick={() => go({ name: "home" })}
          >
            الرئيسية
            {route.name === "home" ? (
              <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded bg-[var(--blue)]" />
            ) : null}
          </button>
          <div className="relative">
            <button
              type="button"
              className={`flex min-h-10 items-center gap-1 rounded-full px-4 font-bold text-[var(--navy)] ${route.name === "service" ? "bg-blue-100/80" : ""}`}
              aria-expanded={svcOpen}
              onClick={() => setSvcOpen(!svcOpen)}
            >
              خدماتنا
              <ChevronDown className={`h-4 w-4 transition-transform ${svcOpen ? "rotate-180" : ""}`} />
            </button>
            {svcOpen ? (
              <div className="glass-strong absolute end-0 top-full z-50 mt-2 max-h-[70vh] w-64 overflow-y-auto rounded-3xl p-2">
                {data.services.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-start font-bold text-[var(--navy)] hover:bg-blue-50"
                    onClick={() => go({ name: "service", slug: svc.slug })}
                  >
                    <ServiceIcon icon={svc.icon} className="h-5 w-5 text-[#1a5fd0]" />
                    {svc.title}
                    <span className="text-xs font-medium text-[var(--dim)]">{svc.shortDesc}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {NAV.slice(1).map((item) => (
            <button
              key={item.label}
              type="button"
              className={`relative min-h-10 rounded-full px-4 font-bold text-[var(--navy)] ${isActive(item.route) ? "bg-blue-100/80" : ""}`}
              onClick={() => go(item.route)}
            >
              {item.label}
              {isActive(item.route) ? (
                <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded bg-[var(--blue)]" />
              ) : null}
            </button>
          ))}
        </nav>

        {/* actions */}
        <div className="flex items-center gap-2">
          <a
            href={`tel:${phone}`}
            className="glass hidden min-h-10 items-center gap-2 rounded-full px-4 font-bold text-[var(--navy)] md:flex"
            aria-label={`اتصال على ${phone}`}
          >
            <Phone className="h-4.5 w-4.5 text-[#1a5fd0]" />
            <span dir="ltr">{phone}</span>
          </a>
          <a
            href={waLink(whatsapp)}
            target="_blank"
            rel="noreferrer"
            aria-label="تواصل عبر واتساب"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#1a5fd0] to-[#0a3a8c] text-white sm:flex"
          >
            <MessageCircle className="h-5 w-5" />
          </a>
          <button
            type="button"
            className="hidden min-h-10 items-center gap-2 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] px-4 font-bold text-white md:flex"
            onClick={() => go({ name: "contact" })}
          >
            <Send className="h-4 w-4 -scale-x-100" />
            اطلب عرض سعر
          </button>
          {isAdmin ? (
          <button
            type="button"
            aria-label="فتح لوحة التحكم"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[var(--navy)]"
            onClick={onAdmin}
          >
            <LayoutDashboard className="h-5 w-5" />
          </button>
          ) : null}
          <button
            type="button"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[var(--navy)] lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* mobile menu */}
      {menuOpen ? (
        <div className="glass-strong mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-[26px] p-3 [-webkit-overflow-scrolling:touch] lg:hidden">
          <nav className="grid gap-1" aria-label="قائمة الموبايل">
            {[{ label: "الرئيسية", route: { name: "home" } as Route }, ...NAV.slice(1)].map((item) => (
              <button
                key={item.label}
                type="button"
                className={`min-h-11 rounded-2xl px-4 text-start font-bold text-[var(--navy)] ${isActive(item.route) ? "bg-blue-100/80" : ""}`}
                onClick={() => go(item.route)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className={`min-h-11 rounded-2xl px-4 text-start font-bold text-[var(--navy)] ${route.name === "reviews" ? "bg-blue-100/80" : ""}`}
              onClick={() => go({ name: "reviews" })}
            >
              التقييمات
            </button>
            <p className="px-4 pb-1 pt-3 text-xs font-bold text-[var(--dim)]">خدماتنا</p>
            <div className="grid grid-cols-2 gap-1">
              {data.services.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  className="flex min-h-11 items-center gap-2 rounded-2xl bg-blue-50/70 px-3 text-start text-sm font-bold text-[var(--navy)]"
                  onClick={() => go({ name: "service", slug: svc.slug })}
                >
                  <ServiceIcon icon={svc.icon} className="h-4.5 w-4.5 text-[#1a5fd0]" />
                  {svc.title}
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <a
                href={`tel:${phone}`}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] font-bold text-white"
              >
                <Phone className="h-5 w-5" /> اتصال
              </a>
              <a
                href={waLink(whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#1faa55] font-bold text-white"
              >
                <MessageCircle className="h-5 w-5" /> واتساب
              </a>
            </div>
            {editMode ? (
              <p className="px-2 pt-2 text-center text-xs font-bold text-[var(--blue)]">
                وضع التحرير المرئي مفعّل
              </p>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function Footer() {
  const { data, s, navigate, phone, whatsapp } = useSite();
  return (
    <footer className="mx-auto max-w-7xl px-3 pb-28 pt-6 sm:px-5 sm:pb-10">
      <div className="glass rounded-[26px] p-6 sm:p-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <img src={logoMark} alt="شعار صقر الجزيرة للزجاج" className="h-12 w-auto" />
              <div className="leading-tight">
                <p className="font-display text-lg font-black text-[var(--navy)]">{s("site_name")}</p>
                <p className="text-[11px] text-[var(--dim)]">— {s("tagline")} —</p>
              </div>
            </div>
            <p className="mt-3 line-clamp-4 text-sm text-[var(--dim)]">{s("about_text")}</p>
          </div>
          <nav aria-label="روابط سريعة">
            <h3 className="font-black">روابط سريعة</h3>
            <ul className="mt-3 space-y-2 text-[var(--dim)]">
              {[
                { label: "الرئيسية", route: { name: "home" } as Route },
                { label: "مشاريعنا", route: { name: "projects" } as Route },
                { label: "المدونة", route: { name: "articles" } as Route },
                { label: "التقييمات", route: { name: "reviews" } as Route },
                { label: "من نحن", route: { name: "about" } as Route },
                { label: "تواصل معنا", route: { name: "contact" } as Route },
              ].map((l) => (
                <li key={l.label}>
                  <button type="button" className="min-h-8 font-medium hover:text-[var(--blue)]" onClick={() => navigate(l.route)}>
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="خدماتنا">
            <h3 className="font-black">خدماتنا</h3>
            <ul className="mt-3 space-y-2 text-[var(--dim)]">
              {data.services.map((svc) => (
                <li key={svc.id}>
                  <button
                    type="button"
                    className="min-h-8 font-medium hover:text-[var(--blue)]"
                    onClick={() => navigate({ name: "service", slug: svc.slug })}
                  >
                    {svc.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h3 className="font-black">تواصل معنا</h3>
            <a href={`tel:${phone}`} className="mt-3 flex min-h-8 items-center gap-2 font-bold text-[var(--navy)]">
              <Phone className="h-4.5 w-4.5 text-[#1a5fd0]" /> <span dir="ltr">{phone}</span>
            </a>
            <a
              href={waLink(whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="mt-1 flex min-h-8 items-center gap-2 font-bold text-[var(--navy)]"
            >
              <MessageCircle className="h-4.5 w-4.5 text-[#1faa55]" /> واتساب مباشر
            </a>
            <p className="mt-2 flex items-center gap-2 text-[var(--dim)]">
              <MapPin className="h-4.5 w-4.5 text-[#1a5fd0]" /> الرياض، المملكة العربية السعودية
            </p>
            <p className="mt-1 text-[var(--dim)]">www.glass-alriyad.com</p>
          </div>
        </div>
        <p className="mt-7 border-t border-blue-100 pt-4 text-center text-sm text-[var(--dim)]">
          <ET k="footer_text" label="نص حقوق النشر">
            {s("footer_text")}
          </ET>{" "}
          © {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}

function FloatingButtons({
  onToggleEdit,
  onAdmin,
}: {
  onToggleEdit: () => void;
  onAdmin: () => void;
}) {
  const { phone, whatsapp, editMode, isAdmin } = useSite();
  return (
    <>
      {/* contact actions — bottom end */}
      <div className="fixed bottom-4 end-4 z-40 flex flex-col gap-3 sm:bottom-6 sm:end-6">
        <a
          href={waLink(whatsapp)}
          target="_blank"
          rel="noreferrer"
          aria-label="تواصل عبر واتساب"
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#22c064] text-white shadow-xl shadow-green-600/30 transition-transform hover:scale-105"
        >
          <MessageCircle className="h-7 w-7" />
        </a>
        <a
          href={`tel:${phone}`}
          aria-label={`اتصال على ${phone}`}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#1a5fd0] to-[#0a3a8c] text-white shadow-xl shadow-blue-700/30 transition-transform hover:scale-105"
        >
          <Phone className="h-7 w-7" />
        </a>
      </div>
      {/* CMS controls — bottom start (signed-in admin only) */}
      {isAdmin ? (
      <div className="fixed bottom-4 start-4 z-40 flex flex-col gap-3 sm:bottom-6 sm:start-6">
        <button
          type="button"
          aria-label={editMode ? "إيقاف التحرير المرئي" : "تفعيل التحرير المرئي"}
          aria-pressed={editMode}
          className={`flex h-12 items-center gap-2 rounded-full px-4 font-bold text-white shadow-xl transition-transform hover:scale-105 ${
            editMode ? "bg-rose-500 shadow-rose-500/30" : "bg-[var(--navy)] shadow-blue-900/30"
          }`}
          onClick={onToggleEdit}
        >
          <Pencil className="h-5 w-5" />
          <span className="hidden sm:inline">{editMode ? "إنهاء التحرير" : "تحرير مرئي"}</span>
        </button>
        <button
          type="button"
          aria-label="فتح لوحة التحكم"
          className="flex h-12 items-center gap-2 rounded-full bg-white/90 px-4 font-bold text-[var(--navy)] shadow-xl backdrop-blur transition-transform hover:scale-105"
          onClick={onAdmin}
        >
          <LayoutDashboard className="h-5 w-5" />
          <span className="hidden sm:inline">لوحة التحكم</span>
        </button>
      </div>
      ) : null}
      {editMode ? (
        <div className="fixed inset-x-0 top-24 z-40 flex justify-center px-4">
          <p className="glass-strong rounded-full px-5 py-2.5 text-center text-sm font-bold text-[var(--navy)]">
            وضع التحرير المرئي: اضغط على أي نص أو صورة أو بطاقة لتعديلها وحفظها فورًا
          </p>
        </div>
      ) : null}
    </>
  );
}

/* --------------------------- editor sheet --------------------------- */

type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "number" | "date";
  options?: { value: string; label: string }[];
  rows?: number;
  props?: Record<string, unknown>;
};

function editorConfig(
  target: EditorTarget,
  data: SiteData,
): { title: string; fields: FieldDef[]; initial: Record<string, string> } {
  switch (target.kind) {
    case "setting":
      return {
        title: target.label,
        fields: [
          {
            name: "value",
            label: target.label,
            type: target.multiline ? "textarea" : "text",
            rows: 4,
            props: {},
          },
        ],
        initial: { value: data.settings[target.key] ?? "" },
      };
    case "service": {
      const e = target.entity;
      return {
        title: e ? `تعديل خدمة: ${e.title}` : "خدمة جديدة",
        fields: [
          { name: "title", label: "اسم الخدمة", type: "text", props: {} },
          { name: "slug", label: "الرابط (slug) — إنجليزي بدون مسافات", type: "text", props: {} },
          { name: "shortDesc", label: "وصف قصير (يظهر بجانب الاسم)", type: "text", props: {} },
          { name: "longDesc", label: "الوصف الكامل لصفحة الخدمة — ## عنوان رئيسي، ### عنوان فرعي، - نقطة، | جدول |، ورابط خارجي: [نص](https://…)", type: "textarea", rows: 14, props: {} },
          { name: "imageKey", label: "الصورة", type: "select", options: IMAGE_OPTIONS },
          { name: "icon", label: "الأيقونة", type: "select", options: ICON_OPTIONS },
          { name: "features", label: "مميزات الخدمة — كل ميزة في سطر", type: "textarea", rows: 4, props: {} },
          { name: "seoTitle", label: "عنوان SEO لصفحة الخدمة", type: "text", props: {} },
          { name: "seoDesc", label: "وصف SEO لصفحة الخدمة", type: "textarea", rows: 2, props: {} },
          { name: "sortOrder", label: "الترتيب", type: "number", props: {} },
        ],
        initial: e
          ? {
              title: e.title, slug: e.slug, shortDesc: e.shortDesc, longDesc: e.longDesc,
              imageKey: e.imageKey, icon: e.icon, features: e.features,
              seoTitle: e.seoTitle, seoDesc: e.seoDesc, sortOrder: String(e.sortOrder),
            }
          : {
              title: "", slug: "", shortDesc: "", longDesc: "", imageKey: "facade",
              icon: "building", features: "", seoTitle: "", seoDesc: "",
              sortOrder: String(data.services.length),
            },
      };
    }
    case "article": {
      const e = target.entity;
      return {
        title: e ? `تعديل مقال: ${e.title}` : "مقال جديد",
        fields: [
          { name: "title", label: "عنوان المقال", type: "text", props: {} },
          { name: "slug", label: "الرابط (slug)", type: "text", props: {} },
          { name: "excerpt", label: "ملخص المقال", type: "textarea", rows: 2, props: {} },
          { name: "body", label: "نص المقال — ## عنوان، ### سؤال فرعي، - نقطة، ورابط داخلي: [نص](service:offices)", type: "textarea", rows: 16, props: {} },
          { name: "imageKey", label: "الصورة", type: "select", options: IMAGE_OPTIONS },
          { name: "publishedDate", label: "تاريخ النشر", type: "date", props: {} },
          { name: "seoTitle", label: "عنوان SEO", type: "text", props: {} },
          { name: "seoDesc", label: "وصف SEO", type: "textarea", rows: 2, props: {} },
          { name: "sortOrder", label: "الترتيب", type: "number", props: {} },
        ],
        initial: e
          ? {
              title: e.title, slug: e.slug, excerpt: e.excerpt, body: e.body,
              imageKey: e.imageKey, publishedDate: e.publishedDate,
              seoTitle: e.seoTitle, seoDesc: e.seoDesc, sortOrder: String(e.sortOrder),
            }
          : {
              title: "", slug: "", excerpt: "", body: "", imageKey: "facade",
              publishedDate: new Date().toISOString().slice(0, 10),
              seoTitle: "", seoDesc: "", sortOrder: String(data.articles.length),
            },
      };
    }
    case "review": {
      const e = target.entity;
      return {
        title: e ? `تعديل تقييم: ${e.name}` : "تقييم جديد",
        fields: [
          { name: "name", label: "اسم العميل", type: "text", props: {} },
          { name: "area", label: "الحي", type: "text", props: {} },
          { name: "service", label: "الخدمة", type: "text", props: {} },
          { name: "rating", label: "النجوم (1–5)", type: "number", props: {} },
          { name: "text", label: "نص التقييم", type: "textarea", rows: 3, props: {} },
          { name: "sortOrder", label: "الترتيب", type: "number", props: {} },
        ],
        initial: e
          ? {
              name: e.name, area: e.area, service: e.service, rating: String(e.rating),
              text: e.text, sortOrder: String(e.sortOrder),
            }
          : { name: "", area: "", service: "", rating: "5", text: "", sortOrder: String(data.reviews.length) },
      };
    }
    case "faq": {
      const e = target.entity;
      const scopeOptions = [
        { value: "general", label: "عام (الرئيسية والتواصل)" },
        ...data.services.map((svc) => ({ value: svc.slug, label: `صفحة خدمة: ${svc.title}` })),
      ];
      return {
        title: e ? "تعديل سؤال شائع" : "سؤال شائع جديد",
        fields: [
          { name: "scope", label: "يظهر في", type: "select", options: scopeOptions },
          { name: "question", label: "السؤال", type: "text", props: {} },
          { name: "answer", label: "الإجابة", type: "textarea", rows: 4, props: {} },
          { name: "sortOrder", label: "الترتيب", type: "number", props: {} },
        ],
        initial: e
          ? { scope: e.scope, question: e.question, answer: e.answer, sortOrder: String(e.sortOrder) }
          : { scope: "general", question: "", answer: "", sortOrder: String(data.faqs.length) },
      };
    }
    case "project": {
      const e = target.entity;
      return {
        title: e ? `تعديل مشروع: ${e.title}` : "مشروع جديد",
        fields: [
          { name: "title", label: "اسم المشروع", type: "text", props: {} },
          { name: "area", label: "الحي / المنطقة", type: "text", props: {} },
          {
            name: "service", label: "تصنيف الخدمة", type: "select",
            options: data.services.map((svc) => ({ value: svc.title, label: svc.title })),
          },
          { name: "imageKey", label: "الصورة", type: "select", options: IMAGE_OPTIONS },
          { name: "description", label: "وصف المشروع", type: "textarea", rows: 3, props: {} },
          { name: "sortOrder", label: "الترتيب", type: "number", props: {} },
        ],
        initial: e
          ? {
              title: e.title, area: e.area, service: e.service, imageKey: e.imageKey,
              description: e.description, sortOrder: String(e.sortOrder),
            }
          : {
              title: "", area: "", service: data.services[0]?.title ?? "", imageKey: "facade",
              description: "", sortOrder: String(data.projects.length),
            },
      };
    }
    case "comparison": {
      const e = target.entity;
      return {
        title: e ? `تعديل مقارنة: ${e.criterion}` : "وجه مقارنة جديد",
        fields: [
          { name: "criterion", label: "وجه المقارنة", type: "text", props: {} },
          { name: "ours", label: "صقر الجزيرة للزجاج", type: "text", props: {} },
          { name: "others", label: "شركات أخرى", type: "text", props: {} },
          { name: "sortOrder", label: "الترتيب", type: "number", props: {} },
        ],
        initial: e
          ? { criterion: e.criterion, ours: e.ours, others: e.others, sortOrder: String(e.sortOrder) }
          : { criterion: "", ours: "", others: "تختلف من شركة لأخرى", sortOrder: String(data.comparison.length) },
      };
    }
  }
}

function EditorSheet({
  target,
  onClose,
  onSaved,
}: {
  target: EditorTarget;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const { data } = useSite();
  const queryClient = useQueryClient();
  const config = useMemo(() => editorConfig(target, data), [target, data]);
  const [values, setValues] = useState<Record<string, string>>(config.initial);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const num = (name: string) => {
    const n = parseInt(values[name] ?? "0", 10);
    return Number.isFinite(n) ? n : 0;
  };

  const saveMut = useMutation({
    mutationFn: async (): Promise<void> => {
      switch (target.kind) {
        case "setting":
          await api.updateSetting({ key: target.key, value: values.value ?? "" });
          return;
        case "service":
          await api.saveService({
            id: target.entity?.id,
            slug: (values.slug ?? "").trim(),
            title: (values.title ?? "").trim(),
            shortDesc: values.shortDesc ?? "",
            longDesc: values.longDesc ?? "",
            imageKey: values.imageKey ?? "facade",
            icon: values.icon ?? "building",
            features: values.features ?? "",
            seoTitle: values.seoTitle ?? "",
            seoDesc: values.seoDesc ?? "",
            sortOrder: num("sortOrder"),
          });
          return;
        case "article":
          await api.saveArticle({
            id: target.entity?.id,
            slug: (values.slug ?? "").trim(),
            title: (values.title ?? "").trim(),
            excerpt: values.excerpt ?? "",
            body: values.body ?? "",
            imageKey: values.imageKey ?? "facade",
            publishedDate: values.publishedDate ?? "",
            seoTitle: values.seoTitle ?? "",
            seoDesc: values.seoDesc ?? "",
            sortOrder: num("sortOrder"),
          });
          return;
        case "review":
          await api.saveReview({
            id: target.entity?.id,
            name: (values.name ?? "").trim(),
            area: values.area ?? "",
            service: values.service ?? "",
            rating: Math.min(5, Math.max(1, num("rating") || 5)),
            text: (values.text ?? "").trim(),
            sortOrder: num("sortOrder"),
          });
          return;
        case "faq":
          await api.saveFaq({
            id: target.entity?.id,
            scope: values.scope ?? "general",
            question: (values.question ?? "").trim(),
            answer: (values.answer ?? "").trim(),
            sortOrder: num("sortOrder"),
          });
          return;
        case "project":
          await api.saveProject({
            id: target.entity?.id,
            title: (values.title ?? "").trim(),
            area: values.area ?? "",
            service: values.service ?? "",
            imageKey: values.imageKey ?? "facade",
            description: values.description ?? "",
            sortOrder: num("sortOrder"),
          });
          return;
        case "comparison":
          await api.saveComparisonRow({
            id: target.entity?.id,
            criterion: (values.criterion ?? "").trim(),
            ours: values.ours ?? "",
            others: values.others ?? "",
            sortOrder: num("sortOrder"),
          });
          return;
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["site"] });
      onSaved("تم الحفظ بنجاح — الموقع محدّث الآن");
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "تعذّر الحفظ، حاول مرة أخرى"),
  });

  const deleteMut = useMutation({
    mutationFn: async (): Promise<void> => {
      switch (target.kind) {
        case "service":
          if (target.entity) await api.deleteService({ id: target.entity.id });
          return;
        case "article":
          if (target.entity) await api.deleteArticle({ id: target.entity.id });
          return;
        case "review":
          if (target.entity) await api.deleteReview({ id: target.entity.id });
          return;
        case "faq":
          if (target.entity) await api.deleteFaq({ id: target.entity.id });
          return;
        case "project":
          if (target.entity) await api.deleteProject({ id: target.entity.id });
          return;
        case "comparison":
          if (target.entity) await api.deleteComparisonRow({ id: target.entity.id });
          return;
        default:
          return;
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["site"] });
      onSaved("تم الحذف");
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "تعذّر الحذف"),
  });

  const canDelete = target.kind !== "setting" && target.entity != null;
  const imagePreview =
    values.imageKey && IMAGES[values.imageKey] ? IMAGES[values.imageKey] : null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={config.title}>
      <button type="button" aria-label="إغلاق المحرر" className="absolute inset-0 bg-[#0a2f6b]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="glass-strong relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[26px] p-5 sm:rounded-[26px] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-black">{config.title}</h2>
          <button
            type="button"
            aria-label="إغلاق"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[var(--navy)]"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            saveMut.mutate();
          }}
        >
          {config.fields.map((f) => {
            const id = `fld-${f.name}`;
            const common = {
              id,
              value: values[f.name] ?? "",
              onChange: (e: { target: { value: string } }) =>
                setValues((v) => ({ ...v, [f.name]: e.target.value })),
              className:
                "w-full rounded-2xl border border-blue-100 bg-white/85 px-4 py-2.5 text-[var(--text)] outline-none focus:border-[var(--blue)]",
              ...(f.props ?? {}),
            };
            return (
              <div key={f.name}>
                <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-[var(--navy)]">
                  {f.label}
                </label>
                {f.type === "textarea" ? (
                  <textarea {...common} rows={f.rows ?? 3} />
                ) : f.type === "select" ? (
                  <select {...common}>
                    {(f.options ?? []).map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input {...common} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} dir={f.name === "slug" || f.type === "date" ? "ltr" : undefined} className={`${common.className} ${f.name === "slug" || f.type === "date" ? "text-left" : ""}`} />
                )}
                {f.name === "imageKey" && imagePreview ? (
                  <img src={imagePreview} alt="معاينة الصورة المختارة" className="mt-2 h-32 w-full rounded-2xl object-cover" />
                ) : null}
              </div>
            );
          })}

          {error ? (
            <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-600">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={saveMut.isPending}
              className="min-h-12 flex-1 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] px-6 font-bold text-white disabled:opacity-60"
            >
              {saveMut.isPending ? "جارٍ الحفظ…" : "حفظ التعديل"}
            </button>
            {canDelete ? (
              confirmDelete ? (
                <button
                  type="button"
                  disabled={deleteMut.isPending}
                  className="flex min-h-12 items-center gap-2 rounded-full bg-rose-600 px-5 font-bold text-white disabled:opacity-60"
                  onClick={() => deleteMut.mutate()}
                >
                  <Trash2 className="h-5 w-5" /> تأكيد الحذف نهائيًا
                </button>
              ) : (
                <button
                  type="button"
                  className="flex min-h-12 items-center gap-2 rounded-full bg-rose-50 px-5 font-bold text-rose-600"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-5 w-5" /> حذف
                </button>
              )
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}

/* ---------------------------- admin panel --------------------------- */

type AdminSection = "settings" | "services" | "articles" | "reviews" | "faqs" | "projects" | "comparison" | "seo";

const SETTING_GROUPS: { title: string; items: { key: string; label: string; multiline?: boolean }[] }[] = [
  {
    title: "بيانات التواصل والهوية",
    items: [
      { key: "site_name", label: "اسم الموقع" },
      { key: "tagline", label: "الشعار النصي تحت الاسم" },
      { key: "phone", label: "رقم الهاتف (للموقع فقط)" },
      { key: "whatsapp", label: "رقم واتساب (بصيغة دولية بدون +)" },
      { key: "footer_text", label: "نص حقوق النشر" },
    ],
  },
  {
    title: "واجهة الصفحة الرئيسية",
    items: [
      { key: "hero_badge", label: "شارة الواجهة" },
      { key: "hero_title", label: "العنوان الرئيسي", multiline: true },
      { key: "hero_subtitle", label: "العنوان الفرعي" },
      { key: "hero_cta", label: "نص زر عرض السعر" },
      { key: "hero_whatsapp_cta", label: "نص زر واتساب" },
      { key: "badge_1", label: "شارة ١" },
      { key: "badge_2", label: "شارة ٢" },
      { key: "badge_3", label: "شارة ٣" },
    ],
  },
  {
    title: "شريط الأرقام (زينة كما في التصميم)",
    items: [
      { key: "stat_1_value", label: "رقم ١ — سنوات الخبرة" },
      { key: "stat_1_label", label: "وصف ١" },
      { key: "stat_2_value", label: "رقم ٢ — العملاء" },
      { key: "stat_2_label", label: "وصف ٢" },
      { key: "stat_3_value", label: "رقم ٣ — المشاريع" },
      { key: "stat_3_label", label: "وصف ٣" },
      { key: "stat_4_value", label: "رقم ٤ — التنفيذ الأسبوعي" },
      { key: "stat_4_label", label: "وصف ٤" },
    ],
  },
  {
    title: "أقسام الصفحة الرئيسية والمحتوى",
    items: [
      { key: "services_kicker", label: "عنوان صغير — قسم الخدمات" },
      { key: "services_title", label: "عنوان قسم الخدمات" },
      { key: "services_subtitle", label: "وصف قسم الخدمات", multiline: true },
      { key: "about_text", label: "نص «من نحن»", multiline: true },
      { key: "areas", label: "الأحياء المخدومة (افصل بينها بـ «،»)", multiline: true },
    ],
  },
];

function AdminRow({
  title,
  sub,
  onEdit,
}: {
  title: string;
  sub?: string;
  onEdit: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-50 bg-white/80 px-4 py-3">
      <div className="min-w-0">
        <p className="truncate font-bold text-[var(--navy)]">{title}</p>
        {sub ? <p className="truncate text-sm text-[var(--dim)]">{sub}</p> : null}
      </div>
      <button
        type="button"
        className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-blue-50 px-4 font-bold text-[var(--blue)]"
        onClick={onEdit}
        aria-label={`تعديل ${title}`}
      >
        <Pencil className="h-4 w-4" /> تعديل
      </button>
    </div>
  );
}

/** Sign-in for the CMS. The password is checked by the server
 *  (ADMIN_PASSWORD env var) and kept only for this browser tab. */
function AdminLogin({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    setError(null);
    adminAuth.set(pw);
    try {
      await api.login({});
      onSuccess();
    } catch (e) {
      adminAuth.clear();
      setError(e instanceof Error ? e.message : "تعذّر تسجيل الدخول");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-label="دخول لوحة التحكم">
      <button type="button" aria-label="إغلاق" className="absolute inset-0 bg-[#0a2f6b]/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="glass-strong relative w-full max-w-sm rounded-[26px] p-6">
        <h2 className="text-lg font-black">دخول لوحة التحكم</h2>
        <input
          type="password"
          autoComplete="current-password"
          className="mt-4 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 text-[var(--navy)]"
          placeholder="كلمة السر"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && pw && !busy) void submit();
          }}
        />
        {error ? <p className="mt-2 text-sm font-bold text-rose-600">{error}</p> : null}
        <button
          type="button"
          disabled={!pw || busy}
          className="mt-4 min-h-12 w-full rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] font-bold text-white disabled:opacity-60"
          onClick={() => void submit()}
        >
          {busy ? "جارٍ الدخول…" : "دخول"}
        </button>
      </div>
    </div>
  );
}

function AdminPanel({ onClose, onLogout }: { onClose: () => void; onLogout: () => void }) {
  const { data, s, openEditor } = useSite();
  const [section, setSection] = useState<AdminSection>("settings");
  const sections: { id: AdminSection; label: string; count?: number }[] = [
    { id: "settings", label: "إعدادات الموقع" },
    { id: "services", label: "الخدمات", count: data.services.length },
    { id: "articles", label: "المقالات", count: data.articles.length },
    { id: "reviews", label: "التقييمات", count: data.reviews.length },
    { id: "faqs", label: "الأسئلة الشائعة", count: data.faqs.length },
    { id: "projects", label: "المشاريع", count: data.projects.length },
    { id: "comparison", label: "مقارنة المنافسين", count: data.comparison.length },
    { id: "seo", label: "SEO و GEO و AEO" },
  ];
  const addBtn = (label: string, target: EditorTarget) => (
    <button
      type="button"
      className="flex min-h-11 items-center gap-2 rounded-full bg-[var(--blue)] px-5 font-bold text-white"
      onClick={() => openEditor(target)}
    >
      <Plus className="h-5 w-5" /> {label}
    </button>
  );
  return (
    <div className="fixed inset-0 z-[75] flex flex-col bg-[#eef6ff]" role="dialog" aria-modal="true" aria-label="لوحة تحكم الموقع">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <h2 className="flex items-center gap-2 text-lg font-black">
          <img src={logoMark} alt="شعار صقر الجزيرة للزجاج" className="h-9 w-auto" />
          <LayoutDashboard className="h-6 w-6 text-[var(--blue)]" />
          لوحة تحكم موقع {s("site_name")}
        </h2>
        <div className="flex items-center gap-2">
        <button
          type="button"
          className="min-h-10 rounded-full bg-white px-4 text-sm font-bold text-[var(--navy)] shadow"
          onClick={onLogout}
        >
          تسجيل الخروج
        </button>
        <button
          type="button"
          aria-label="إغلاق لوحة التحكم"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[var(--navy)] shadow"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-hidden px-4 pb-5 sm:px-6 md:flex-row">
        {/* sidebar */}
        <nav className="flex gap-2 overflow-x-auto pb-1 md:w-60 md:shrink-0 md:flex-col md:overflow-visible" aria-label="أقسام لوحة التحكم">
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              aria-current={section === sec.id}
              className={`flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-2xl px-4 font-bold ${
                section === sec.id
                  ? "bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] text-white"
                  : "bg-white/85 text-[var(--navy)]"
              }`}
              onClick={() => setSection(sec.id)}
            >
              {sec.label}
              {sec.count != null ? (
                <span className={`rounded-full px-2 py-0.5 text-xs ${section === sec.id ? "bg-white/25" : "bg-blue-50 text-[var(--blue)]"}`}>
                  {sec.count}
                </span>
              ) : null}
            </button>
          ))}
          <p className="hidden px-2 pt-3 text-xs leading-6 text-[var(--dim)] md:block">
            تلميح: فعّل «تحرير مرئي» من الموقع نفسه واضغط على أي نص أو صورة أو بطاقة لتعديلها في مكانها.
          </p>
        </nav>

        {/* content */}
        <div className="min-h-0 flex-1 overflow-y-auto rounded-[26px] border border-blue-50 bg-white/60 p-4 sm:p-5">
          {section === "settings" ? (
            <div className="space-y-7">
              {SETTING_GROUPS.map((g) => (
                <div key={g.title}>
                  <h3 className="mb-3 font-black text-[var(--navy)]">{g.title}</h3>
                  <div className="space-y-2">
                    {g.items.map((it) => (
                      <AdminRow
                        key={it.key}
                        title={it.label}
                        sub={s(it.key)}
                        onEdit={() => openEditor({ kind: "setting", key: it.key, label: it.label, multiline: it.multiline })}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {section === "services" ? (
            <div className="space-y-2">
              {data.services.map((svc) => (
                <AdminRow key={svc.id} title={svc.title} sub={`${svc.shortDesc} · /${svc.slug}`} onEdit={() => openEditor({ kind: "service", entity: svc })} />
              ))}
              <div className="pt-3">{addBtn("إضافة خدمة", { kind: "service", entity: null })}</div>
            </div>
          ) : null}

          {section === "articles" ? (
            <div className="space-y-2">
              {data.articles.map((a) => (
                <AdminRow key={a.id} title={a.title} sub={`${a.publishedDate} · /${a.slug}`} onEdit={() => openEditor({ kind: "article", entity: a })} />
              ))}
              <div className="pt-3">{addBtn("إضافة مقال", { kind: "article", entity: null })}</div>
            </div>
          ) : null}

          {section === "reviews" ? (
            <div className="space-y-2">
              <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold leading-7 text-amber-700">
                تنبيه: التقييمات الحالية «محتوى تجريبي» وُضعت كمثال على شكل القسم — استبدلها
                بتقييمات عملائك الحقيقيين (أسماؤهم وأحياؤهم ونصوصهم الفعلية) قبل النشر الرسمي
                للموقع.
              </p>
              {data.reviews.map((r) => (
                <AdminRow key={r.id} title={`${r.name} — ${r.service}`} sub={`${r.area} · ${r.rating} نجوم · ${r.text.slice(0, 60)}…`} onEdit={() => openEditor({ kind: "review", entity: r })} />
              ))}
              <div className="pt-3">{addBtn("إضافة تقييم", { kind: "review", entity: null })}</div>
            </div>
          ) : null}

          {section === "faqs" ? (
            <div className="space-y-2">
              {data.faqs.map((f) => (
                <AdminRow key={f.id} title={f.question} sub={f.scope === "general" ? "عام" : `خدمة: ${f.scope}`} onEdit={() => openEditor({ kind: "faq", entity: f })} />
              ))}
              <div className="pt-3">{addBtn("إضافة سؤال", { kind: "faq", entity: null })}</div>
            </div>
          ) : null}

          {section === "projects" ? (
            <div className="space-y-2">
              {data.projects.map((p) => (
                <AdminRow key={p.id} title={p.title} sub={`${p.area} · ${p.service}`} onEdit={() => openEditor({ kind: "project", entity: p })} />
              ))}
              <div className="pt-3">{addBtn("إضافة مشروع", { kind: "project", entity: null })}</div>
            </div>
          ) : null}

          {section === "comparison" ? (
            <div className="space-y-2">
              <p className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-bold leading-7 text-[var(--navy)]">
                جدول «مقارنة المنافسين» يظهر في الرئيسية وصفحة من نحن. عمود «شركات أخرى» مكتوب
                بصيغة عامة دون ادعاءات عن منافس بعينه — عدّله كما يناسبك.
              </p>
              {data.comparison.map((r) => (
                <AdminRow key={r.id} title={r.criterion} sub={`نحن: ${r.ours} · أخرى: ${r.others}`} onEdit={() => openEditor({ kind: "comparison", entity: r })} />
              ))}
              <div className="pt-3">{addBtn("إضافة وجه مقارنة", { kind: "comparison", entity: null })}</div>
            </div>
          ) : null}

          {section === "seo" ? (
            <div className="space-y-7">
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-black text-[var(--navy)]">
                  <Search className="h-5 w-5 text-[var(--blue)]" /> الصفحة الرئيسية
                </h3>
                <div className="space-y-2">
                  <AdminRow title="عنوان SEO للرئيسية" sub={s("seo_home_title")} onEdit={() => openEditor({ kind: "setting", key: "seo_home_title", label: "عنوان SEO للرئيسية" })} />
                  <AdminRow title="وصف SEO للرئيسية" sub={s("seo_home_desc")} onEdit={() => openEditor({ kind: "setting", key: "seo_home_desc", label: "وصف SEO للرئيسية", multiline: true })} />
                </div>
              </div>
              <div>
                <h3 className="mb-3 font-black text-[var(--navy)]">SEO صفحات الخدمات</h3>
                <div className="space-y-2">
                  {data.services.map((svc) => (
                    <AdminRow key={svc.id} title={svc.title} sub={svc.seoTitle} onEdit={() => openEditor({ kind: "service", entity: svc })} />
                  ))}
                </div>
              </div>
              <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm leading-7 text-[var(--navy)]">
                <p className="font-black">ما هو مُفعّل تلقائيًا من البداية:</p>
                <ul className="mt-1 list-inside list-disc space-y-1 font-medium">
                  <li>بيانات منظمة Schema.org: شركة محلية (LocalBusiness) بعنوان الرياض ورقم الهاتف، وخدمات، ومقالات، وأسئلة شائعة — تساعد Google ومحركات الذكاء الاصطناعي (GEO/AEO) على فهم الموقع واقتراحه.</li>
                  <li>عنوان ووصف خاصان بكل صفحة خدمة ومقال، قابلان للتعديل من هنا.</li>
                  <li>قسم «نخدم أحياء الرياض» والأحياء في صفحات التواصل لدعم الظهور المحلي (Local SEO).</li>
                  <li>الأسئلة الشائعة بصيغة سؤال/جواب مباشرة في كل خدمة — الصيغة التي تلتقطها إجابات الذكاء الاصطناعي.</li>
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- app ------------------------------- */

export function App() {
  const queryClient = useQueryClient();
  const [route, setRoute] = useState<Route>(() => pathToRoute(window.location.pathname));
  const [editMode, setEditMode] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  /* CMS access: only after signing in at /admin with ADMIN_PASSWORD.
     Visitors never see the edit / dashboard buttons. */
  const [isAdmin, setIsAdmin] = useState<boolean>(() => !!adminAuth.get());
  const [loginOpen, setLoginOpen] = useState<boolean>(
    () => window.location.pathname.replace(/\/+$/, "") === "/admin" && !adminAuth.get(),
  );

  useEffect(() => {
    const onPop = () => setRoute(pathToRoute(window.location.pathname));
    window.addEventListener("popstate", onPop);
    if (window.location.pathname.replace(/\/+$/, "") === "/admin") {
      window.history.replaceState(null, "", "/");
      if (adminAuth.get()) setAdminOpen(true);
    }
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const logout = () => {
    adminAuth.clear();
    setIsAdmin(false);
    setEditMode(false);
    setAdminOpen(false);
  };
  const [editor, setEditor] = useState<{ target: EditorTarget; nonce: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const site = useQuery({ queryKey: ["site"], queryFn: () => api.getSiteData({}) });

  /* Falcon intro splash: plays once on first load. The flight lasts
     ~1.15s; dismissal starts once the flight has finished AND the site
     data is ready — but never later than the hard 2s cap, ready or not,
     so the intro can never hang on a slow connection. */
  const [introStage, setIntroStage] = useState<"playing" | "leaving" | "gone">("playing");
  const [introElapsed, setIntroElapsed] = useState(false);
  const [introSettled, setIntroSettled] = useState(false);
  /* The falcon lands at ~1.05s; only then does the full logo fade in. */
  const [introLanded, setIntroLanded] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setIntroElapsed(true), reduced ? 200 : 1150);
    const land = window.setTimeout(() => setIntroLanded(true), reduced ? 0 : 1050);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(land);
    };
  }, []);

  /* Hard cap: whatever state the data is in, the intro starts leaving at
     2s at the latest and is fully gone shortly after. */
  useEffect(() => {
    if (introStage !== "playing") return;
    const t = window.setTimeout(() => setIntroStage("leaving"), 2000);
    return () => window.clearTimeout(t);
  }, [introStage]);

  const skipIntro = () => {
    setIntroSettled(true);
    setIntroLanded(true);
    setIntroElapsed(true);
  };

  const navigate = (r: Route) => {
    const path = routeToPath(r);
    if (path !== window.location.pathname) window.history.pushState(null, "", path);
    setRoute(r);
    window.scrollTo({ top: 0 });
  };

  const openEditor = (target: EditorTarget) =>
    setEditor((prev) => ({ target, nonce: (prev?.nonce ?? 0) + 1 }));

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const data = site.data;
  const s = (key: string, fallback = "") => data?.settings[key] ?? fallback;
  const ready = !!data && data.services.length > 0;

  useEffect(() => {
    if (introStage !== "playing" || !introElapsed || !ready) return;
    setIntroStage("leaving");
    const t = window.setTimeout(() => setIntroStage("gone"), 520);
    return () => window.clearTimeout(t);
  }, [introStage, introElapsed, ready]);

  const intro =
    introStage !== "gone" ? (
      <IntroSplash
        leaving={introStage === "leaving"}
        settled={introSettled}
        landed={introLanded}
        onSkip={skipIntro}
      />
    ) : null;

  /* SEO: per-page title + meta description + JSON-LD (Schema.org) */
  useEffect(() => {
    if (!data) return;
    let title = s("seo_home_title", "صقر الجزيرة للزجاج والألومنيوم | الرياض");
    let desc = s("seo_home_desc");
    if (route.name === "service") {
      const svc = data.services.find((x) => x.slug === route.slug);
      if (svc) {
        title = svc.seoTitle || `${svc.title} في الرياض | صقر الجزيرة للزجاج`;
        desc = svc.seoDesc;
      }
    } else if (route.name === "article") {
      const art = data.articles.find((x) => x.slug === route.slug);
      if (art) {
        title = art.seoTitle || `${art.title} | صقر الجزيرة للزجاج`;
        desc = art.seoDesc || art.excerpt;
      }
    } else if (route.name === "articles") {
      title = "مدونة صقر الجزيرة للزجاج | مقالات عن الزجاج السيكوريت في الرياض";
      desc = "مقالات عملية عن زجاج السيكوريت والدرابزين والشاور والقواطع الزجاجية في الرياض.";
    } else if (route.name === "projects") {
      title = "مشاريعنا | معرض أعمال صقر الجزيرة للزجاج";
      desc = "مشاريع واجهات ودرابزين وشاور وقواطع زجاجية نفّذها صقر الجزيرة للزجاج في أحياء الرياض.";
    } else if (route.name === "reviews") {
      title = "تقييمات العملاء | صقر الجزيرة للزجاج";
      desc = "تقييمات عملاء صقر الجزيرة للزجاج على خدمات الواجهات والدرابزين والشاور والقواطع الزجاجية.";
    } else if (route.name === "about") {
      title = "من نحن | صقر الجزيرة للزجاج والألومنيوم";
      desc = s("about_text").slice(0, 160);
    } else if (route.name === "contact") {
      title = "تواصل معنا | صقر الجزيرة للزجاج — 0556474525";
      desc = "اتصل بصقر الجزيرة للزجاج على 0556474525 أو راسلنا واتساب لطلب عرض سعر أو حجز معاينة داخل الرياض.";
    }
    document.title = title;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = desc;

    // Favicon + social-share image: the site logo (single source: ./logo).
    let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.type = "image/png";
    icon.href = logoMark;
    const pageUrl = window.location.origin + routeToPath(route);
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = pageUrl;
    const setOg = (property: string, content: string) => {
      let m = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
      if (!m) {
        m = document.createElement("meta");
        m.setAttribute("property", property);
        document.head.appendChild(m);
      }
      m.content = content;
    };
    setOg("og:title", title);
    setOg("og:description", desc);
    setOg("og:image", logoFull);
    setOg("og:type", "website");
    setOg("og:url", pageUrl);
    setOg("og:locale", "ar_SA");

    const generalFaqs = data.faqs.filter((f) => f.scope === "general");
    const graph: Record<string, unknown>[] = [
      {
        "@type": "LocalBusiness",
        name: "صقر الجزيرة للزجاج والألومنيوم",
        alternateName: "Saqr Al Jazeera Glass",
        logo: logoFull,
        image: logoFull,
        telephone: s("phone"),
        url: window.location.origin,
        address: {
          "@type": "PostalAddress",
          addressLocality: "الرياض",
          addressCountry: "SA",
        },
        areaServed: s("areas").split("،").map((a) => a.trim()).filter(Boolean),
        makesOffer: data.services.map((svc) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: `${svc.title} ${svc.shortDesc}`, description: svc.seoDesc },
        })),
      },
    ];
    if (generalFaqs.length > 0) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: generalFaqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      });
    }
    if (route.name === "service") {
      const svc = data.services.find((x) => x.slug === route.slug);
      if (svc) {
        graph.push({
          "@type": "Service",
          name: `${svc.title} في الرياض`,
          provider: { "@type": "LocalBusiness", name: "صقر الجزيرة للزجاج" },
          areaServed: "الرياض",
          description: svc.longDesc,
        });
        const svcFaqs = data.faqs.filter((f) => f.scope === svc.slug);
        if (svcFaqs.length > 0) {
          graph.push({
            "@type": "FAQPage",
            mainEntity: svcFaqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          });
        }
        graph.push({
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "الرئيسية" },
            { "@type": "ListItem", position: 2, name: "خدماتنا" },
            { "@type": "ListItem", position: 3, name: svc.title },
          ],
        });
      }
    }
    if (route.name === "article") {
      const art = data.articles.find((x) => x.slug === route.slug);
      if (art) {
        graph.push({
          "@type": "Article",
          headline: art.title,
          datePublished: art.publishedDate,
          author: { "@type": "Organization", name: "صقر الجزيرة للزجاج" },
          description: art.excerpt,
        });
      }
    }
    let script = document.getElementById("jsonld") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = "jsonld";
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  }, [data, route]);

  if (site.error || (!site.isPending && !data)) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="glass-strong max-w-sm rounded-[26px] px-8 py-10 text-center">
          <h1 className="text-xl font-black">تعذّر تحميل الموقع</h1>
          <p className="mt-2 text-[var(--dim)]">حدثت مشكلة أثناء جلب المحتوى. حاول مرة أخرى.</p>
          <button
            type="button"
            className="mt-5 min-h-12 rounded-full bg-gradient-to-l from-[#0a3a8c] to-[#1a5fd0] px-6 font-bold text-white"
            onClick={() => void site.refetch()}
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <>
        <div className="min-h-screen">
          <LiquidBackground />
        </div>
        {intro}
      </>
    );
  }

  const ctx: Ctx = {
    data,
    s,
    navigate,
    editMode,
    isAdmin,
    openEditor,
    phone: s("phone", "0556474525"),
    whatsapp: s("whatsapp", "966556474525"),
  };

  return (
    <>
      <SiteCtx.Provider value={ctx}>
        <div className={`w-full overflow-x-clip ${editMode ? "edit-mode" : ""}`}>
        <LiquidBackground />
        <Header route={route} onAdmin={() => setAdminOpen(true)} />
        <main>
          {route.name === "home" ? <HomePage /> : null}
          {route.name === "service" ? <ServicePage slug={route.slug} /> : null}
          {route.name === "articles" ? <ArticlesPage /> : null}
          {route.name === "article" ? <ArticlePage slug={route.slug} /> : null}
          {route.name === "projects" ? <ProjectsPage /> : null}
          {route.name === "reviews" ? <ReviewsPage /> : null}
          {route.name === "about" ? <AboutPage /> : null}
          {route.name === "contact" ? <ContactPage /> : null}
        </main>
        <Footer />
        <FloatingButtons
          onToggleEdit={() => setEditMode(!editMode)}
          onAdmin={() => setAdminOpen(true)}
        />
        {isAdmin && adminOpen ? <AdminPanel onClose={() => setAdminOpen(false)} onLogout={logout} /> : null}
        {loginOpen ? (
          <AdminLogin
            onClose={() => setLoginOpen(false)}
            onSuccess={() => {
              setIsAdmin(true);
              setLoginOpen(false);
              setAdminOpen(true);
            }}
          />
        ) : null}
        {editor ? (
          <EditorSheet
            key={`${editor.nonce}`}
            target={editor.target}
            onClose={() => setEditor(null)}
            onSaved={showToast}
          />
        ) : null}
        {toast ? (
          <div className="fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4 sm:bottom-8" role="status">
            <p className="flex items-center gap-2 rounded-full bg-[var(--navy)] px-5 py-3 font-bold text-white shadow-2xl">
              <Check className="h-5 w-5 text-emerald-300" /> {toast}
            </p>
          </div>
        ) : null}
        </div>
      </SiteCtx.Provider>
      {intro}
    </>
  );
}

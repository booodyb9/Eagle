// Real URLs for every page (needed so Google can index each page separately).
export type Route =
  | { name: "home" }
  | { name: "service"; slug: string }
  | { name: "articles" }
  | { name: "article"; slug: string }
  | { name: "projects" }
  | { name: "reviews" }
  | { name: "about" }
  | { name: "contact" };

export function routeToPath(r: Route): string {
  switch (r.name) {
    case "home": return "/";
    case "service": return `/services/${r.slug}`;
    case "articles": return "/blog";
    case "article": return `/blog/${r.slug}`;
    case "projects": return "/projects";
    case "reviews": return "/reviews";
    case "about": return "/about";
    case "contact": return "/contact";
  }
}

export function pathToRoute(pathname: string): Route {
  const p = decodeURI(pathname).replace(/\/+$/, "") || "/";
  let m = p.match(/^\/services\/([a-z0-9-]+)$/);
  if (m?.[1]) return { name: "service", slug: m[1] };
  m = p.match(/^\/blog\/([a-z0-9-]+)$/);
  if (m?.[1]) return { name: "article", slug: m[1] };
  switch (p) {
    case "/blog": return { name: "articles" };
    case "/projects": return { name: "projects" };
    case "/reviews": return { name: "reviews" };
    case "/about": return { name: "about" };
    case "/contact": return { name: "contact" };
    default: return { name: "home" };
  }
}

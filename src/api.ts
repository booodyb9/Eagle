// Typed client for the single API endpoint (/api/actions).
import type { ActionArgs, ActionName, ActionResults } from "../shared/schemas";

const ADMIN_KEY = "saqr-admin-password";
export const adminAuth = {
  get: () => (typeof sessionStorage === "undefined" ? "" : sessionStorage.getItem(ADMIN_KEY) ?? ""),
  set: (pw: string) => sessionStorage.setItem(ADMIN_KEY, pw),
  clear: () => sessionStorage.removeItem(ADMIN_KEY),
};

export async function call<A extends ActionName>(action: A, args: ActionArgs<A>): Promise<ActionResults[A]> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const pw = adminAuth.get();
  if (pw && action !== "getSiteData") headers["x-admin-password"] = pw;
  const res = await fetch("/api/actions", { method: "POST", headers, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error ?? `HTTP ${res.status}`);
  return json as ActionResults[A];
}

type Api = { [A in ActionName]: (args: ActionArgs<A>) => Promise<ActionResults[A]> };
export const api = new Proxy({} as Api, {
  get: (_t, name: string) => (args: unknown) => call(name as ActionName, args as never),
});

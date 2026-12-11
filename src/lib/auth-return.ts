import { normalizeMembershipPlanId } from "./membership";

/** Only explicit first-party purchase/account destinations survive authentication. */
export function safeAuthReturn(value: string | null): string {
  if (value === "membership") return "/membership";
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  try {
    const url = new URL(value, "https://mryoda.invalid");
    const path = url.pathname.replace(/\/$/, "");
    if (url.origin !== "https://mryoda.invalid" || url.hash) return "/";
    if (path === "/membership/checkout") {
      const plan = normalizeMembershipPlanId(url.searchParams.get("plan"));
      return `${path}${plan ? `?plan=${plan}` : ""}`;
    }
    if (["/checkout", "/cart", "/membership", "/account", "/account/myhealth"].includes(path)) return path;
  } catch { /* Invalid destinations return home. */ }
  return "/";
}

export const authReturnFromLocation = () => typeof window === "undefined" ? "/" : safeAuthReturn(new URLSearchParams(window.location.search).get("next"));
export const authPageHref = (path: "/login" | "/signup") => `${path}?next=${encodeURIComponent(authReturnFromLocation())}`;

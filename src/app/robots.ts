import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/site";

/* Emitted as /robots.txt by the static export. */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/account/", "/cart/", "/checkout/", "/membership/checkout/", "/login/", "/signup/", "/yodaara/checkout/", "/yodaara/tracking/"] }],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}

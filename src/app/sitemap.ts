import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/site";
import { ARTICLES } from "@/lib/blog-data";
import { TESTS } from "@/lib/shop-data";
import { SEO_TESTS } from "@/lib/seo-tests";
import { DNA_CATALOG_PRODUCTS } from "@/lib/dna-data";
import { PGX_CATALOG_TESTS } from "@/lib/medmatch-data";
import { LEGAL_DOCS } from "@/lib/legal-data";
import { LOCATIONS } from "@/lib/locations-data";

/* Emitted as /sitemap.xml by the static export. Every public route is listed; account, cart,
   checkout and sign-in flows are left out (robots.ts disallows them too). Region-gated pages
   are still listed because the prerendered HTML is the India variant. */
export const dynamic = "force-static";

const STATIC: readonly string[] = [
  "/", "/shop-tests/", "/pricing/", "/how-it-works/", "/about/", "/contact/", "/faqs/", "/blog/",
  "/centres/", "/membership/", "/myhealth/", "/dna-decoder/", "/dna-tests/", "/medmatch/", "/medmatch-tests/",
  "/longevity/", "/longevity/horizon-men/", "/longevity/horizon-women/", "/longevity/horizon-children/", "/longevity/care/", "/longevity/programmes/", "/yodaara/", "/yodaara/frat/", "/yodaara/get-started/", "/yodaara/panel/", "/yodaara/signs/", "/yodaara/team/",
  "/complete-blood-count/", "/compare/at-home-blood-test-options/", "/compare/mr-yoda-vs-quest/",
  "/locations/hyderabad/", "/upload-prescription/", "/track-order/", "/customer-queries/",
];

const trail = (p: string) => (p.endsWith("/") ? p : `${p}/`);

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = new Set<string>(STATIC);
  for (const l of LOCATIONS) paths.add(`/locations/${l.slug}/`);
  for (const t of SEO_TESTS) paths.add(`/tests/${t.slug}/`);
  for (const t of TESTS) if (t.slug !== "complete-blood-count") paths.add(trail(t.href));
  for (const p of DNA_CATALOG_PRODUCTS) paths.add(trail(p.href));
  for (const t of PGX_CATALOG_TESTS) paths.add(`/medmatch-tests/${t.slug}/`);
  for (const d of LEGAL_DOCS) paths.add(`/legal/${d.slug}/`);
  const modified = new Map<string, string>();
  for (const a of ARTICLES) {
    if (a.draft) continue; // drafts are noindex until the client approves them
    paths.add(`/blog/${a.slug}/`);
    modified.set(`/blog/${a.slug}/`, a.updatedAt ?? a.publishedAt);
  }
  return [...paths].map((p) => ({
    url: `${SITE_ORIGIN}${p}`,
    ...(modified.has(p) ? { lastModified: modified.get(p) } : {}),
    changeFrequency: p === "/" || p.startsWith("/blog") ? "weekly" : "monthly",
    priority: p === "/" ? 1 : p.startsWith("/blog/") || p.startsWith("/legal/") ? 0.5 : 0.7,
  }));
}

/* JSON-LD builders for SEO landing pages. Server-safe (no React, no browser APIs):
   the route renders the result into a <script type="application/ld+json"> so the
   structured data lands in the exported HTML. Origin comes from SITE_ORIGIN because
   the static export cannot read the request host. */

import { SITE_ORIGIN } from "@/lib/site";
import { TESTS, testsFor, type ShopTest } from "@/lib/shop-data";
import { mapsPinUrl } from "@/lib/centres-data";
import type { IndiaCityLocation , MetroLocation } from "@/lib/locations-data";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/* "₹1,499" → 1499 */
const inr = (s: string) => Number(s.replace(/[^0-9.]/g, ""));
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/* absolute, trailing-slash URL for a site path (trailingSlash: true in next.config) */
export const absUrl = (path: string) => `${SITE_ORIGIN}${path.endsWith("/") ? path : `${path}/`}`;

/* serialize for dangerouslySetInnerHTML: "<" is escaped so the payload can never
   close the script tag early */
export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/* One @graph with the local business, the page's FAQs and the breadcrumb trail. */
export function cityJsonLd(loc: IndiaCityLocation) {
  const pageUrl = absUrl(`/locations/${loc.slug}`);
  const b = loc.business;
  const centre = loc.centre;

  const featured = loc.featuredSlugs
    .map((slug) => TESTS.find((t) => t.slug === slug))
    .filter((t): t is ShopTest => Boolean(t));

  /* price range across everything an India visitor can book, read from the catalog */
  const prices = testsFor("India").map((t) => inr(t.priceIN)).filter((n) => n > 0);
  const priceRange = prices.length ? `${rupees(Math.min(...prices))} – ${rupees(Math.max(...prices))}` : undefined;

  const business = {
    "@type": ["MedicalBusiness", "DiagnosticLab"],
    "@id": `${pageUrl}#business`,
    name: b.name,
    url: pageUrl,
    image: `${SITE_ORIGIN}/Logo.png`,
    telephone: b.telephone,
    email: b.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.streetAddress,
      addressLocality: b.locality,
      addressRegion: b.region,
      postalCode: b.postalCode,
      addressCountry: "IN",
    },
    /* exact pin from centres-data and the centre's Google Maps place link, so the
       local-business node carries the same coordinates the map and Directions use */
    ...(centre
      ? {
          geo: { "@type": "GeoCoordinates", latitude: centre.lat, longitude: centre.lng },
          hasMap: mapsPinUrl(centre),
        }
      : {}),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [...DAYS],
        opens: b.opens,
        closes: b.closes,
      },
    ],
    areaServed: { "@type": "City", name: loc.city },
    ...(priceRange ? { priceRange } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Popular tests in ${loc.city}`,
      itemListElement: featured.map((t) => ({
        "@type": "Offer",
        name: t.name,
        url: absUrl(t.href),
        price: inr(t.priceIN),
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        itemOffered: { "@type": "MedicalTest", name: t.name },
      })),
    },
  };

  const faq = {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: loc.faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  const breadcrumbs = {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumbs`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: `Blood tests in ${loc.city}`, item: pageUrl },
    ],
  };

  return { "@context": "https://schema.org", "@graph": [business, faq, breadcrumbs] };
}

/* FAQPage schema for a US metro page, from the state's questions on the record. */
export function metroFaqJsonLd(loc: MetroLocation) {
  const pageUrl = absUrl(`/locations/${loc.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: (loc.faqs ?? []).map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

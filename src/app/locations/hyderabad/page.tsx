import type { Metadata } from "next";
import { CityPageIndia } from "@/components/marketing/CityPageIndia";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";
import { HYDERABAD } from "@/lib/locations-data";
import { cityJsonLd, jsonLdScript } from "@/lib/seo-jsonld";

/* India city landing page. The JSON-LD sits outside the region gate so the exported
   (India-default) HTML always carries it; USA visitors are sent home after hydration
   like the other India-only routes. Canonical and OG URLs resolve against the layout's
   metadataBase (SITE_ORIGIN); trailingSlash is on, so the path keeps its slash. */
const PATH = `/locations/${HYDERABAD.slug}/`;

export const metadata: Metadata = {
  title: HYDERABAD.metaTitle,
  description: HYDERABAD.metaDescription,
  keywords: [...HYDERABAD.keywords],
  alternates: { canonical: PATH },
  openGraph: {
    title: HYDERABAD.metaTitle,
    description: HYDERABAD.metaDescription,
    url: PATH,
    type: "website",
  },
};

export default function HyderabadPage() {
  return (
    <main data-canvas="white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(cityJsonLd(HYDERABAD)) }} />
      <UsaHiddenGate>
        <CityPageIndia location={HYDERABAD} />
      </UsaHiddenGate>
    </main>
  );
}

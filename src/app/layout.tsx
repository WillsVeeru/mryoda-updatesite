import type { Metadata } from "next";
import { Manrope, Poppins } from "next/font/google";
import { UsaRouteGuard } from "@/components/marketing/UsaRouteGuard";
import { Providers } from "@/providers";
import { CartProvider } from "@/components/marketing/CartProvider";
import { CartDrawer } from "@/components/marketing/CartDrawer";
import { VisitHost } from "@/components/longevity/VisitHost";
import { TestDrawer } from "@/components/marketing/TestDrawer";
import { RouteLoader } from "@/components/marketing/RouteLoader";
import { ROUTE_LOADER_BOOT } from "@/lib/route-loader-boot";
import { RegionProvider } from "@/context/region.context";
import { RegionTitle } from "@/components/marketing/RegionTitle";
import { RegionImages } from "@/components/marketing/RegionImages";
import { AccountProvider } from "@/context/account.context";
import { Header, Fabs } from "@/components/marketing/Chrome";
import { Footer } from "@/components/marketing/Sections";
import "./globals.css";
import { SITE_ORIGIN } from "@/lib/site";

/* Poppins is the site font (2026-09-11, on request: the client liked the membership page's look,
   which reproduces the Aura Urban Retreat hero in Poppins 200 / 300, and asked for the whole site
   in it). 200 / 300 carry the membership displays, 400 the body, 500-700 the headings and buttons. */
const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
  weight: ["200", "300", "400", "500", "600", "700"],
});

/* Manrope stays on for the home hero alone: the client asked to keep that hero as it looked before the
   Poppins switch (2026-09-15). Variable font, so no weight list; exposed to Tailwind as `font-hero`. */
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mr Yoda India · When your body speaks, we listen",
    template: "%s · Mr Yoda India",
  },
  description:
    "Physician-backed lab testing you can actually understand. 3,600+ tests, transparent pricing, free home sample collection, reports in about 6 hours.",
  keywords: ["lab testing", "blood test", "full body checkup", "CBC", "physician reviewed", "home collection", "India"],
  authors: [{ name: "Mr Yoda Health" }],
  metadataBase: new URL(SITE_ORIGIN),
  icons: { icon: "/Logo.png" },
  openGraph: {
    title: "Mr Yoda India · When your body speaks, we listen",
    description: "Physician-backed lab testing you can actually understand.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${poppins.variable} ${manrope.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="antialiased">
        {/* route loader: the boot script marks the page before anything paints, the overlay sits first so it is in the DOM from the start */}
        <script dangerouslySetInnerHTML={{ __html: ROUTE_LOADER_BOOT }} />
        <RouteLoader />
        <Providers>
          <RegionProvider>
            <RegionTitle />
            <RegionImages />
            <AccountProvider>
              <CartProvider>
                <Header />
                <UsaRouteGuard>{children}</UsaRouteGuard>
                <Footer />
                <Fabs />
                <CartDrawer />
                <VisitHost />
                <TestDrawer />
              </CartProvider>
            </AccountProvider>
          </RegionProvider>
        </Providers>
      </body>
    </html>
  );
}

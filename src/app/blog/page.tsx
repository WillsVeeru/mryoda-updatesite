import type { Metadata } from "next";
import { BlogIndex } from "@/components/marketing/BlogPages";
import { Capture } from "@/components/marketing/Sections";

const DESCRIPTION =
  "Plain-language, physician-reviewed stories on lab tests, DNA Decoder, MedMatch, Yodaara and everyday health: what a test measures, how to read the result, and what to do next.";

export const metadata: Metadata = {
  title: "Blog",
  description: DESCRIPTION,
  keywords: ["blood test blog", "understand lab results", "CBC", "vitamin D levels", "HbA1c", "thyroid symptoms", "DNA test", "pharmacogenomics", "child development"],
  alternates: { canonical: "/blog/" },
  openGraph: {
    type: "website",
    title: "Blog · Mr Yoda India",
    description: DESCRIPTION,
    url: "/blog/",
    images: [{ url: "/og.png", alt: "Mr Yoda Health" }],
  },
  twitter: { card: "summary_large_image", title: "Blog · Mr Yoda India", description: DESCRIPTION, images: ["/og.png"] },
};

export default function BlogPage() {
  return (
    <main data-canvas="white">
      <BlogIndex />
      <Capture />
    </main>
  );
}

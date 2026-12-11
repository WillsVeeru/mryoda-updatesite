import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DNA_CATALOG_PRODUCTS, dnaProductBySlug } from "@/lib/dna-data";
import { DnaTestPage } from "@/components/marketing/DnaTestPage";
import { Capture } from "@/components/marketing/Sections";
import { HiddenProductGate } from "@/components/marketing/usa/gates";

export function generateStaticParams() {
  return DNA_CATALOG_PRODUCTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = dnaProductBySlug(slug);
  if (!product) return {};
  return {
    title: `${product.name} · DNA Decoder`,
    description: `${product.tagline} One sample, physician-reviewed results in ${product.turnaround}.`,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = dnaProductBySlug(slug);
  if (!product) notFound();
  return (
    <main>
      <HiddenProductGate source="dna">
        <DnaTestPage product={product} />
        <Capture />
      </HiddenProductGate>
    </main>
  );
}

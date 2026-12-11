import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TESTS, INDIA_SHOP_TESTS } from "@/lib/shop-data";
import { TestPage } from "@/components/marketing/TestPage";
import { HowItWorks, Capture } from "@/components/marketing/Sections";

/* The CBC has its own bespoke page at /complete-blood-count; everything else generates here. */
const PAGES = [...TESTS, ...INDIA_SHOP_TESTS].filter((t) => t.slug !== "complete-blood-count");

export function generateStaticParams() {
  return PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const test = PAGES.find((t) => t.slug === slug);
  if (!test) return {};
  return {
    title: `${test.name} Test`,
    description: test.sourceUrl ? `${test.desc} ${test.priceIN}.${test.reportsIn ? ` Reports in ${test.reportsIn}.` : ""}` : `${test.desc} ${test.priceIN}, physician-reviewed, free home sample collection, reports in about ${test.reportsIn ?? "6 hours"}.`,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const test = PAGES.find((t) => t.slug === slug);
  if (!test) notFound();
  return (
    <main>
      <TestPage test={test} />
      <HowItWorks />
      <Capture />
    </main>
  );
}

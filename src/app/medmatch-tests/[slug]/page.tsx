import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PGX_CATALOG_TESTS, pgxBySlug } from "@/lib/medmatch-data";
import { MedTestPage } from "@/components/marketing/MedTestPage";
import { Capture } from "@/components/marketing/Sections";
import { HiddenProductGate } from "@/components/marketing/usa/gates";

export function generateStaticParams() {
  return PGX_CATALOG_TESTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const test = pgxBySlug(slug);
  if (!test) return {};
  return {
    title: `${test.name} · MedMatch`,
    description: `${test.plain}. ${test.detail.intro} One sample, physician-reviewed, results in ${test.turnaround}.`,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const test = pgxBySlug(slug);
  if (!test) notFound();
  return (
    <main>
      <HiddenProductGate source="medmatch">
        <MedTestPage test={test} />
        <Capture />
      </HiddenProductGate>
    </main>
  );
}

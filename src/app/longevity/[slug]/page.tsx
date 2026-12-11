import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoungeHorizon } from "@/components/marketing/Lounge";
import { UsaHiddenGate } from "@/components/marketing/usa/gates";
import { HORIZON_PAGES } from "@/lib/lounge-content";

export function generateStaticParams() {
  return HORIZON_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = HORIZON_PAGES.find((p) => p.slug === slug);
  if (!page) return {};
  return { title: `${page.plan.name} · Yoda Longevity`, description: `${page.plan.line} ${page.lead}` };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = HORIZON_PAGES.find((p) => p.slug === slug);
  if (!page) notFound();
  return (
    <main>
      <UsaHiddenGate>
        <LoungeHorizon page={page} />
      </UsaHiddenGate>
    </main>
  );
}

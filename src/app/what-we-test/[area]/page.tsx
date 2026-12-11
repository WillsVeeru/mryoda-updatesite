import type { Metadata } from "next";
import { WhatWeTestAreaGate } from "@/components/marketing/usa/gates";
import { USA_PANEL, panelSlug } from "@/lib/usa-membership-panel";

/* one health area of the USA membership panel per page (11 Nov 2026); India visitors are sent home */
export const dynamicParams = false;
export function generateStaticParams() {
  return USA_PANEL.categories.map((c) => ({ area: panelSlug(c.name) }));
}

export async function generateMetadata({ params }: { params: Promise<{ area: string }> }): Promise<Metadata> {
  const { area } = await params;
  const category = USA_PANEL.categories.find((c) => panelSlug(c.name) === area);
  return {
    title: category ? `${category.name} · What we test` : "What we test",
    description: category ? `The ${category.sourceCount} ${category.name.toLowerCase()} biomarkers in the Mr Yoda membership, tested at both of your yearly visits.` : undefined,
  };
}

export default async function WhatWeTestAreaRoute({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  return (
    <main data-canvas="white">
      <WhatWeTestAreaGate slug={area} />
    </main>
  );
}

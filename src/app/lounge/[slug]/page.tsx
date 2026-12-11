import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LoungeMoved from "@/components/marketing/LoungeMoved";

/* the old addresses of the Yoda Longevity pages */
const OLD = ["horizon-men", "horizon-women", "horizon-children", "care", "programmes"];

export const dynamicParams = false;
export function generateStaticParams() {
  return OLD.map((slug) => ({ slug }));
}

export const metadata: Metadata = { title: "Yoda Longevity", robots: { index: false, follow: true } };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!OLD.includes(slug)) notFound();
  return <LoungeMoved to={`/longevity/${slug}/`} />;
}

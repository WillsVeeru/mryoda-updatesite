import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGAL_DOCS, legalDoc } from "@/lib/legal-data";
import { Wrap, Section, Label } from "@/components/marketing/Shared";

export function generateStaticParams() {
  return LEGAL_DOCS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = legalDoc(slug);
  if (!doc) return {};
  return { title: doc.title, description: doc.dek };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = legalDoc(slug);
  if (!doc) notFound();
  return (
    <main data-canvas="white">
      <Section className="!pb-0">
        <Wrap>
          <div className="mx-auto max-w-[760px]">
            <Label>Legal</Label>
            <h1 className="mt-[18px] font-48 leading-[1.08] tracking-[-.03em] max-[600px]:font-36">{doc.title}</h1>
            <p className="mt-4 font-18 leading-[1.6] tracking-[-.01em] text-muted">{doc.dek}</p>
            <p className="mt-2 font-13 text-muted-2">Last updated: {doc.updated}</p>
          </div>
        </Wrap>
      </Section>
      <Section className="!pt-12">
        <Wrap>
          <div className="mx-auto max-w-[760px]">
            {doc.sections.map((s) => (
              <div key={s.h} className="border-t border-hair-strong py-8 first:border-t-0">
                <h2 className="font-24 font-semibold tracking-[-.02em]">{s.h}</h2>
                {s.body.map((p) => (
                  <p key={p.slice(0, 32)} className="mt-3.5 font-16 leading-[1.7] text-muted">
                    {p}
                  </p>
                ))}
              </div>
            ))}
            <div className="mt-4 rounded-[22px] border border-hair-strong bg-card-2/50 p-6">
              <p className="font-14 leading-[1.6] text-muted">
                Questions about this policy? Write to{" "}
                <a href="mailto:talktome@mryoda.com" className="font-semibold text-accentink">
                  talktome@mryoda.com
                </a>{" "}
                or call +91 9135 353 535, 7 AM to 9 PM, all days.
              </p>
            </div>
          </div>
        </Wrap>
      </Section>
    </main>
  );
}

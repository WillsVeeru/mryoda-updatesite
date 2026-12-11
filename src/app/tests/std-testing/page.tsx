import type { Metadata } from "next";
import SeoTestPage from "@/components/marketing/SeoTestPage";
import { seoTestBySlug } from "@/lib/seo-tests";

const data = seoTestBySlug("std-testing")!;

export const metadata: Metadata = {
  title: data.metaTitle,
  description: data.metaDescription,
  keywords: [...data.keywords],
};

export default function StdTestingPage() {
  return (
    <main>
      <SeoTestPage data={data} />
    </main>
  );
}

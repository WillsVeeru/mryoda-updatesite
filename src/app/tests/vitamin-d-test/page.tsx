import type { Metadata } from "next";
import SeoTestPage from "@/components/marketing/SeoTestPage";
import { seoTestBySlug } from "@/lib/seo-tests";

const data = seoTestBySlug("vitamin-d-test")!;

export const metadata: Metadata = {
  title: data.metaTitle,
  description: data.metaDescription,
  keywords: [...data.keywords],
};

export default function VitaminDTestPage() {
  return (
    <main>
      <SeoTestPage data={data} />
    </main>
  );
}

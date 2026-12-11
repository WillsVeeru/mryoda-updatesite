import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/site";
import { notFound } from "next/navigation";
import { AUTHOR, BLOG_ARTICLES, getArticle } from "@/lib/blog-data";
import { BlogArticle } from "@/components/marketing/BlogPages";

export function generateStaticParams() {
  return BLOG_ARTICLES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  const url = `/blog/${slug}/`;
  return {
    ...(article.draft ? { robots: { index: false, follow: true } } : {}),
    title: article.title,
    description: article.dek,
    keywords: [article.targetKeyword, ...article.tags],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.dek,
      url,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt ?? article.publishedAt,
      authors: [AUTHOR],
      section: article.category,
      tags: [...article.tags],
      images: [{ url: article.cover.src, alt: article.cover.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.dek,
      images: [article.cover.src],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.dek,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: { "@type": "Organization", name: AUTHOR },
    reviewedBy: { "@type": "Person", name: article.reviewer },
    publisher: { "@type": "Organization", name: "Mr Yoda Health" },
    image: [`${SITE_ORIGIN}${article.cover.src}`],
    articleSection: article.category,
    keywords: article.tags.join(", "),
    citation: article.references.map((r) => ({ "@type": "CreativeWork", name: r.label, url: r.href })),
  };
  return (
    <main data-canvas="white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <BlogArticle article={article} />
    </main>
  );
}

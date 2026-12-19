import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { getPublishedBlogPosts } from '@/lib/cms/queries';
import { sanitizeCmsHtml } from '@/lib/security/sanitize';
import { BRAND } from '@/config/brand';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPublishedBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getPublishedBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    publisher: { '@type': 'Organization', name: BRAND.name, url: BRAND.website },
    mainEntityOfPage: `${BRAND.website}/blog/${post.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBanner
        eyebrow={post.category}
        title={post.title}
        description={post.excerpt}
        breadcrumbs={[{ label: 'Blog', href: '/blog' }, { label: post.title }]}
      >
        <div className="flex items-center gap-5 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-cyan" /> {post.publishedAt}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-brand-cyan" /> {post.readingTime} min read
          </span>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <article
            className="prose prose-slate max-w-none prose-headings:font-heading prose-headings:text-ink-heading prose-a:text-brand-royal"
            dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(post.contentHtml) }}
          />
          <div className="mt-12 pt-8 border-t border-surface-border">
            <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-royal hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to all insights
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

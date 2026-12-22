import { SITE_URL } from '@/config/public-url';
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock, Tag, User } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HomeFaqAccordion } from '@/components/website/HomeFaqAccordion';
import { BlogShareButtons } from '@/components/website/BlogShareButtons';
import {
  getPublishedBlogPosts,
  getPublishedProducts,
  getPublishedServices,
} from '@/lib/cms/queries';
import { sanitizeCmsHtml } from '@/lib/security/sanitize';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const posts = await getPublishedBlogPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return { title: 'Article Not Found' };

  const ogImage = post.coverImageUrl || `/og/blog/${post.slug}`;

  return buildPageMetadata({
    path: `/blog/${post.slug}`,
    title: post.title,
    absoluteTitle: post.metaTitle,
    description: post.metaDescription || post.excerpt,
    ogType: 'article',
    ogImage,
    keywords: [post.category, post.title, ...(post.tags || []), 'Engineering Insights'],
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [posts, services, products] = await Promise.all([
    getPublishedBlogPosts(),
    getPublishedServices(),
    getPublishedProducts(),
  ]);
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const coverImagePath = post.coverImageUrl || `/og/blog/${post.slug}`;
  const absoluteImageUrl = coverImagePath.startsWith('http')
    ? coverImagePath
    : `${SITE_URL}${coverImagePath}`;

  const relatedPosts = posts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const relatedServices = (post.relatedServiceSlugs?.length
    ? services.filter((s) => post.relatedServiceSlugs?.includes(s.slug))
    : services
  ).slice(0, 3);
  const relatedProducts = (post.relatedProductSlugs?.length
    ? products.filter((p) => post.relatedProductSlugs?.includes(p.slug))
    : products
  ).slice(0, 2);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    image: [absoluteImageUrl],
    articleSection: post.category,
    keywords: (post.tags || [post.category]).join(', '),
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: {
      '@type': 'Organization',
      name: post.authorName || BRAND.name,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: BRAND.name,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}${BRAND.logoPng}`,
      },
    },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
  };

  const faqJsonLd = buildFaqJsonLd(post.faqs || []);

  return (
    <>
      <JsonLd
        data={[
          articleJsonLd,
          faqJsonLd,
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />

      <PageBanner
        eyebrow={post.category}
        title={post.title}
        description={post.excerpt}
        breadcrumbs={[{ label: 'Blog', href: '/blog' }, { label: post.title }]}
      >
        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-brand-cyan" /> {post.authorName || 'Unbroken Editorial Team'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-cyan" /> {post.publishedAt}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-brand-cyan" /> {post.readingTime} min read
          </span>
        </div>
      </PageBanner>

      <section className="py-12 lg:py-20 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          {/* Main Article Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Top Social Media Share Strip */}
            <div className="rounded-xl border border-surface-border bg-surface-light px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <BlogShareButtons
                title={post.title}
                excerpt={post.excerpt}
                path={`/blog/${post.slug}`}
              />
            </div>

            {/* Featured Article Cover Image (also served as og:image) */}
            <div className="overflow-hidden rounded-2xl border border-surface-border shadow-sm">
              <Image
                src={coverImagePath}
                alt={post.title}
                width={1200}
                height={630}
                sizes="(min-width: 1440px) 895px, (min-width: 1024px) 65vw, 95vw"
                unoptimized={Boolean(coverImagePath && !/^\/(images|og)\//.test(coverImagePath))}
                priority
                className="w-full h-auto object-cover"
              />
            </div>

            {/* Key Takeaways Box */}
            {post.keyTakeaways && post.keyTakeaways.length > 0 && (
              <div className="rounded-2xl border border-brand-cyan/25 bg-brand-cyan/5 p-6 space-y-3">
                <h2 className="font-heading text-lg font-bold text-ink-heading">
                  Key Takeaways
                </h2>
                <ul className="space-y-2">
                  {post.keyTakeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-ink-heading">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Structured Long-Form Content */}
            <article
              className="prose prose-slate max-w-none prose-headings:font-heading prose-headings:text-ink-heading prose-h2:text-2xl prose-h3:text-xl prose-p:leading-relaxed prose-li:leading-relaxed prose-a:text-brand-royal"
              dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(post.contentHtml) }}
            />

            {/* Topic Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-surface-border">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-body mr-1">
                  <Tag className="h-3.5 w-3.5" /> Topics:
                </span>
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="outline">{tag}</Badge>
                ))}
              </div>
            )}

            {/* Bottom Social Share Box */}
            <div className="enterprise-card p-6 bg-surface-light space-y-3">
              <h3 className="font-heading text-base font-bold text-ink-heading">
                Share This Article
              </h3>
              <p className="text-xs text-ink-body">
                Share directly to LinkedIn, WhatsApp, X, or Facebook with post title, cover card, and canonical link preview.
              </p>
              <BlogShareButtons
                title={post.title}
                excerpt={post.excerpt}
                path={`/blog/${post.slug}`}
              />
            </div>

            {/* Article FAQs */}
            {post.faqs && post.faqs.length > 0 && (
              <div className="pt-4 space-y-4">
                <h2 className="font-heading text-2xl font-bold text-ink-heading">
                  Frequently Asked Questions
                </h2>
                <HomeFaqAccordion faqs={post.faqs} />
              </div>
            )}

            <div className="pt-6 border-t border-surface-border">
              <Link prefetch={false}
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-royal hover:underline"
              >
                <ArrowLeft className="h-4 w-4" /> Back to all insights
              </Link>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="enterprise-card p-6 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#086487]">
                Written By
              </div>
              <div className="font-heading text-lg font-bold text-ink-heading">
                {post.authorName || 'Unbroken Editorial Team'}
              </div>
              <div className="text-xs font-medium text-brand-royal">
                {post.authorRole || 'Engineering & Solutions Architecture'}
              </div>
              <p className="text-xs text-ink-body leading-relaxed">
                Insights from the engineering and enterprise solutions team at {BRAND.name},
                serving organizations across Kolkata, West Bengal, India, and worldwide.
              </p>
            </div>

            {relatedServices.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Related Engineering Services
                </h3>
                {relatedServices.map((srv) => (
                  <Link prefetch={false}
                    key={srv.slug}
                    href={`/services/${srv.slug}`}
                    className="block rounded-xl border border-surface-border p-3 hover:border-brand-cyan transition-colors"
                  >
                    <div className="text-xs font-semibold text-brand-royal">{srv.category}</div>
                    <div className="mt-0.5 text-sm font-bold text-ink-heading">{srv.title}</div>
                  </Link>
                ))}
              </div>
            )}

            {relatedProducts.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Related Software Products
                </h3>
                {relatedProducts.map((prod) => (
                  <Link prefetch={false}
                    key={prod.slug}
                    href={`/products/${prod.slug}`}
                    className="block rounded-xl border border-surface-border p-3 hover:border-brand-purple transition-colors"
                  >
                    <div className="text-xs font-semibold text-brand-purple">{prod.shortName}</div>
                    <div className="mt-0.5 text-sm font-bold text-ink-heading">{prod.name}</div>
                  </Link>
                ))}
              </div>
            )}

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-4">
              <h3 className="font-heading text-xl font-bold text-white">Need Architecture Advice?</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Schedule a discovery call or request a scoped proposal tailored to your workflows.
              </p>
              <Button asChild variant="brand" className="w-full">
                <Link prefetch={false} href="/book-consultation">
                  Book Consultation <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link prefetch={false} href="/request-quote">Request Quotation</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>

      {relatedPosts.length > 0 && (
        <section className="border-t border-surface-border bg-surface-light py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold text-ink-heading mb-6">
              More Engineering &amp; Enterprise Articles
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {relatedPosts.map((rp) => (
                <Link prefetch={false}
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="enterprise-card enterprise-card-hover bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <Badge variant="brand">{rp.category}</Badge>
                    <h3 className="mt-3 font-heading text-xl font-bold text-ink-heading">
                      {rp.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink-body line-clamp-2">{rp.excerpt}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-royal">
                    Read article <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

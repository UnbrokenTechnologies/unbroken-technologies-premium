import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Calendar, ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { getPublishedBlogPosts } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/blog',
    title: 'Blog & Insights',
    description:
      'Articles on enterprise ERP, CRM, scalable Next.js engineering, cloud migration, and practical AI.',
    keywords: ['Software Engineering Blog', 'ERP vs CRM', 'Next.js Architecture', 'Cloud Migration'],
  });
}

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Software Engineering & Enterprise Insights — Blog',
            description:
              'Articles on enterprise ERP, CRM, scalable Next.js engineering, cloud migration, and practical AI.',
            path: '/blog',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Insights & Engineering Notes"
        title="Software Engineering & Enterprise Insights"
        description="Practical guides on ERP/CRM architecture, cloud migration, web performance, and business automation."
        breadcrumbs={[{ label: 'Blog' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group enterprise-card enterprise-card-hover flex flex-col justify-between p-7"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-ink-body">
                  <Badge variant="brand">{post.category}</Badge>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {post.publishedAt}
                  </span>
                </div>
                <h2 className="mt-4 font-heading text-xl font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                  {post.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-body">{post.excerpt}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between text-xs font-semibold text-brand-royal">
                <span className="inline-flex items-center gap-1">
                  Read article <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span>{post.readingTime} min read</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

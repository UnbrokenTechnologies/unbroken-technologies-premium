import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { getPublishedPortfolio } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/case-studies',
    title: 'Case Studies',
    description:
      'Architecture and business case studies across retail POS, microfinance, exports, logistics, and finance.',
    keywords: ['Software Case Studies', 'Enterprise Architecture', 'Retail POS', 'Microfinance Software'],
  });
}

export default async function CaseStudiesPage() {
  const projects = await getPublishedPortfolio();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Enterprise Case Studies — Unbroken Technologies',
            description:
              'Architecture and business case studies across retail POS, microfinance, exports, logistics, and finance.',
            path: '/case-studies',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Case Studies', path: '/case-studies' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Architecture & Outcomes"
        title="Enterprise Case Studies"
        description="Deep-dive breakdowns of operational challenges, technical architecture, and delivered systems."
        breadcrumbs={[{ label: 'Case Studies' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-6">
          {projects.slice(0, 6).map((p) => (
            <div key={p.slug} className="enterprise-card p-8 grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="brand">{p.industry}</Badge>
                  <Badge variant="outline">{p.clientName}</Badge>
                </div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading">{p.title}</h2>
                <p className="text-sm text-ink-body leading-relaxed">{p.summary}</p>
              </div>
              <div className="lg:col-span-4 flex lg:justify-end">
                <Link prefetch={false}
                  href={`/projects/${p.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-deep px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-dark"
                >
                  Read Case Study <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

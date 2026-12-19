import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { getPublishedIndustries } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/industries',
    title: 'Industries',
    description:
      'Software solutions for Healthcare, Education, Finance, Retail & E-Commerce, Manufacturing, Logistics, Travel, and Real Estate.',
    keywords: [
      'Healthcare Software',
      'Education LMS',
      'Fintech Software India',
      'Retail POS Software',
      'Manufacturing ERP',
      'Logistics Software',
    ],
  });
}

export default async function IndustriesPage() {
  const industries = await getPublishedIndustries();
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Industries Served — Unbroken Technologies',
            description:
              'Software solutions for Healthcare, Education, Finance, Retail & E-Commerce, Manufacturing, Logistics, Travel, and Real Estate.',
            path: '/industries',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Industries', path: '/industries' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Industries Served"
        title="Domain-Aligned Software Engineering"
        description="We tailor architecture, billing, compliance, and user workflows to the operational realities of your industry."
        breadcrumbs={[{ label: 'Industries' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((ind) => (
            <Link
              key={ind.slug}
              href={`/industries/${ind.slug}`}
              className="group enterprise-card enterprise-card-hover p-6 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-heading text-xl font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                  {ind.name}
                </h2>
                <p className="mt-2 text-sm text-ink-body leading-relaxed">{ind.description}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-brand-royal">
                Explore {ind.name} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

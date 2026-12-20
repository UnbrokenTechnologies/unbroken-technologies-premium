import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { IndustriesGrid } from '@/components/website/IndustriesGrid';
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
        animate
        eyebrow="Industries Served"
        title="Domain-Aligned Software Engineering"
        description="We tailor architecture, billing, compliance, and user workflows to the operational realities of your industry."
        breadcrumbs={[{ label: 'Industries' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <IndustriesGrid industries={industries} variant="light" />
        </div>
      </section>
    </>
  );
}

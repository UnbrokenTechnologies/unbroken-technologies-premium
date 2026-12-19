import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { EnquiryForm } from '@/components/website/EnquiryForm';
import { getPublishedProducts, getPublishedServices } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/request-quote',
    title: 'Request a Quote',
    description:
      'Request a detailed software development or product implementation quotation from Unbroken Technologies.',
    keywords: ['Software Quotation Request', 'ERP Software Quote India', 'Custom Website Estimate'],
  });
}

export default async function RequestQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const [services, products] = await Promise.all([getPublishedServices(), getPublishedProducts()]);
  const options = [...services.map((s) => s.title), ...products.map((p) => p.name)];

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Request a Software Quotation — Unbroken Technologies',
            description:
              'Request a detailed software development or product implementation quotation from Unbroken Technologies.',
            path: '/request-quote',
            type: 'ContactPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Request a Quote', path: '/request-quote' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Project Estimation"
        title="Request a Detailed Quotation"
        description="Share your scope, budget range, and timeline expectations. Standard quotations include clear deliverables, milestones, and validity terms."
        breadcrumbs={[{ label: 'Request a Quote' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 enterprise-card p-6 sm:p-10">
          <EnquiryForm
            mode="quote"
            options={options}
            defaultOption={service || ''}
            submitLabel="Request Quotation"
          />
        </div>
      </section>
    </>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { EnquiryForm } from '@/components/website/EnquiryForm';
import { getPublishedProducts } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/request-demo',
    title: 'Request Product Demo',
    description:
      'Request a live guided demo of Unbroken ERP, CRM, Retail POS, Inventory, HRMS, or School software.',
    keywords: ['ERP Software Demo', 'CRM Live Demo', 'POS Billing Demo India'],
  });
}

export default async function RequestDemoPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product } = await searchParams;
  const products = await getPublishedProducts();
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Request a Product Demo — Unbroken Technologies',
            description:
              'Request a live guided demo of Unbroken ERP, CRM, Retail POS, Inventory, HRMS, or School software.',
            path: '/request-demo',
            type: 'ContactPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Request Product Demo', path: '/request-demo' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Live Product Walkthrough"
        title="Request a Product Demo"
        description="Evaluate our ERP, CRM, HRMS, POS, and management suites with a walkthrough tailored to your workflows."
        breadcrumbs={[{ label: 'Request Product Demo' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 enterprise-card p-6 sm:p-10">
          <EnquiryForm
            mode="demo"
            options={products.map((p) => p.name)}
            defaultOption={product || ''}
            submitLabel="Request Live Demo"
          />
        </div>
      </section>
    </>
  );
}

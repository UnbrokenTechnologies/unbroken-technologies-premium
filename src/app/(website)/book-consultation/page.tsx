import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { EnquiryForm } from '@/components/website/EnquiryForm';
import { getPublishedServices } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/book-consultation',
    title: 'Book a Consultation',
    description: 'Schedule a discovery and architecture consultation with Unbroken Technologies.',
    keywords: ['Book Software Consultation', 'IT Architecture Call Kolkata', 'Discovery Call'],
  });
}

export default async function BookConsultationPage() {
  const services = await getPublishedServices();
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Book a Technology Consultation — Unbroken Technologies',
            description: 'Schedule a discovery and architecture consultation with Unbroken Technologies.',
            path: '/book-consultation',
            type: 'ContactPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Book a Consultation', path: '/book-consultation' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Discovery Call"
        title="Book a Technology Consultation"
        description="Pick a preferred date and IST slot to review your system architecture, migration, or digital roadmap."
        breadcrumbs={[{ label: 'Book Consultation' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 enterprise-card p-6 sm:p-10">
          <EnquiryForm
            mode="consultation"
            options={services.map((s) => s.title)}
            submitLabel="Book Consultation"
          />
        </div>
      </section>
    </>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { EnquiryForm } from '@/components/website/EnquiryForm';
import { getPublishedServices } from '@/lib/cms/queries';

export const metadata: Metadata = {
  title: 'Book a Consultation',
  description: 'Schedule a discovery and architecture consultation with Unbroken Technologies.',
  alternates: { canonical: '/book-consultation' },
};

export default async function BookConsultationPage() {
  const services = await getPublishedServices();
  return (
    <>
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

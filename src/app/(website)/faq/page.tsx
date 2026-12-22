import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { HomeFaqAccordion } from '@/components/website/HomeFaqAccordion';
import { Button } from '@/components/ui/button';
import { getPublishedFaqs } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/faq',
    title: 'Frequently Asked Questions',
    description:
      'Answers about Unbroken Technologies services, ERP/CRM products, quotations, timelines, and technical support.',
    keywords: ['Software Development FAQ', 'ERP Pricing FAQ', 'Unbroken Technologies Questions'],
  });
}

export default async function FaqPage() {
  const faqs = await getPublishedFaqs('home');
  return (
    <>
      <JsonLd
        data={[
          buildFaqJsonLd(faqs),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'FAQ', path: '/faq' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Help & Clarity"
        title="Frequently Asked Questions"
        description="Straightforward answers on how we scope, build, price, and support software engagements."
        breadcrumbs={[{ label: 'FAQ' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
          <h2 className="sr-only">Questions and answers</h2>
            <HomeFaqAccordion faqs={faqs} />
          <div className="enterprise-card p-8 bg-surface-light flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-ink-heading">Still have a question?</h2>
              <p className="text-sm text-ink-body">Speak directly with our solutions team.</p>
            </div>
            <Button asChild variant="brand">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

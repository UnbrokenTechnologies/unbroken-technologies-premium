import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/website/LegalPageTemplate';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/return-refund',
    title: 'Refund Policy',
    description: 'Return and refund policy for Unbroken Technologies software services and milestones.',
    keywords: ['Refund Policy', 'Software Milestones Policy'],
  });
}

export default function RefundPolicyPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Refund Policy — Unbroken Technologies',
            description: 'Return and refund policy for Unbroken Technologies software services and milestones.',
            path: '/return-refund',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Refund Policy', path: '/return-refund' },
          ]),
        ]}
      />
      <LegalPageTemplate
        slug="return-refund"
        fallbackTitle="Refund Policy"
        fallbackDescription="Eligibility and process for service milestones and software licensing refunds."
        fallbackHtml="<h2>1. Milestone-Based Services</h2><p>Custom software and website projects are billed against defined milestones. Completed and approved milestones are non-refundable.</p><h2>2. Cancellation Before Commencement</h2><p>If an engagement is cancelled in writing prior to work commencement, eligible unused advance balances are reviewed and settled within 10–15 business days.</p>"
      />
    </>
  );
}

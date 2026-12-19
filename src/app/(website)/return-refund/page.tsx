import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/website/LegalPageTemplate';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: 'Return and refund policy for Unbroken Technologies software services and milestones.',
  alternates: { canonical: '/return-refund' },
};

export default function RefundPolicyPage() {
  return (
    <LegalPageTemplate
      slug="return-refund"
      fallbackTitle="Refund Policy"
      fallbackDescription="Eligibility and process for service milestones and software licensing refunds."
      fallbackHtml="<h2>1. Milestone-Based Services</h2><p>Custom software and website projects are billed against defined milestones. Completed and approved milestones are non-refundable.</p><h2>2. Cancellation Before Commencement</h2><p>If an engagement is cancelled in writing prior to work commencement, eligible unused advance balances are reviewed and settled within 10–15 business days.</p>"
    />
  );
}

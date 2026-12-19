import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/website/LegalPageTemplate';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Terms and conditions governing the use of Unbroken Technologies website and software services.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <LegalPageTemplate
      slug="terms"
      fallbackTitle="Terms and Conditions"
      fallbackDescription="Conditions governing the use of our website and software services."
      fallbackHtml="<h2>1. Scope of Engagement</h2><p>All software development, consulting, and product licensing engagements are governed by accepted quotations, statements of work, and invoice terms issued by Unbroken Technologies.</p><h2>2. Intellectual Property</h2><p>Upon full settlement of agreed fees, bespoke deliverables transfer as specified in the project agreement.</p><h2>3. Governing Law</h2><p>These terms are governed by the laws of India, with jurisdiction in West Bengal.</p>"
    />
  );
}

import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/website/LegalPageTemplate';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Unbroken Technologies collects, uses, stores, and protects personal and business information.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalPageTemplate
      slug="privacy"
      fallbackTitle="Privacy Policy"
      fallbackDescription="How Unbroken Technologies collects, uses, stores, and protects information."
      fallbackHtml="<h2>1. Information We Collect</h2><p>Unbroken Technologies collects contact and business enquiry details voluntarily submitted through our contact, quotation, consultation, demo, and career forms.</p><h2>2. How We Use Information</h2><p>We use submitted details strictly to respond to enquiries, prepare scoped proposals, deliver contracted software services, and maintain statutory business records.</p><h2>3. Data Security &amp; Access Controls</h2><p>All records are stored in access-controlled PostgreSQL databases with role-based permissions and encrypted transport.</p>"
    />
  );
}

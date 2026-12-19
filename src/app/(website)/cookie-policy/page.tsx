import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/website/LegalPageTemplate';

export const metadata: Metadata = {
  title: 'Cookie Policy',
  description: 'Cookie and session storage policy for Unbroken Technologies.',
  alternates: { canonical: '/cookie-policy' },
};

export default function CookiePolicyPage() {
  return (
    <LegalPageTemplate
      slug="cookie-policy"
      fallbackTitle="Cookie Policy"
      fallbackDescription="How essential cookies and anonymized analytics tokens are used on our platform."
      fallbackHtml="<h2>1. Essential Cookies</h2><p>Essential cookies maintain secure administrative authentication sessions and protect form submissions.</p><h2>2. Analytics Cookies</h2><p>When analytics tools (such as Google Analytics 4 or Microsoft Clarity) are enabled, aggregated usage metrics are collected without transmitting personal customer or financial data.</p>"
    />
  );
}

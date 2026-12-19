import React from 'react';
import type { Metadata } from 'next';
import { LegalPageTemplate } from '@/components/website/LegalPageTemplate';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/cookie-policy',
    title: 'Cookie Policy',
    description: 'Cookie and session storage policy for Unbroken Technologies.',
    keywords: ['Cookie Policy', 'Unbroken Technologies Privacy'],
  });
}

export default function CookiePolicyPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Cookie Policy — Unbroken Technologies',
            description: 'Cookie and session storage policy for Unbroken Technologies.',
            path: '/cookie-policy',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Cookie Policy', path: '/cookie-policy' },
          ]),
        ]}
      />
      <LegalPageTemplate
        slug="cookie-policy"
        fallbackTitle="Cookie Policy"
        fallbackDescription="How essential cookies and anonymized analytics tokens are used on our platform."
        fallbackHtml="<h2>1. Essential Cookies</h2><p>Essential cookies maintain secure administrative authentication sessions and protect form submissions.</p><h2>2. Analytics Cookies</h2><p>When analytics tools (such as Google Analytics 4 or Microsoft Clarity) are enabled, aggregated usage metrics are collected without transmitting personal customer or financial data.</p>"
      />
    </>
  );
}

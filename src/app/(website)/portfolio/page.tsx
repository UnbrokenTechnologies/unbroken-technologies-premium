import React from 'react';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import { PortfolioCatalog } from '@/components/website/PortfolioCatalog';
import { getPublishedPortfolio } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/portfolio',
    title: 'Portfolio',
    description:
      'Verified software implementations, web platforms, POS systems, and enterprise portals built by Unbroken Technologies.',
    keywords: [
      'Software Portfolio',
      'Enterprise Software Implementations',
      'Retail POS Case Study',
      'Microfinance Software India',
    ],
  });
}

export default async function PortfolioPage() {
  const projects = await getPublishedPortfolio();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Portfolio & Delivered Platforms — Unbroken Technologies',
            description:
              'Verified software implementations, web platforms, POS systems, and enterprise portals built by Unbroken Technologies.',
            path: '/portfolio',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Portfolio', path: '/portfolio' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Client Implementations"
        title="Portfolio & Delivered Platforms"
        description="Explore verified software platforms, enterprise portals, and digital transformation systems delivered for our clients."
        breadcrumbs={[{ label: 'Portfolio' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <PortfolioCatalog projects={projects.map(({
            slug, title, subtitle, clientName, clientLogoUrl, coverImageUrl, industry, serviceCategory, summary, techStack,
          }) => ({
            slug, title, subtitle, clientName, clientLogoUrl, coverImageUrl, industry, serviceCategory, summary, techStack,
          }))} />
        </div>
      </section>
    </>
  );
}

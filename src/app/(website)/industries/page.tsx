import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { getPublishedIndustries } from '@/lib/cms/queries';

export const metadata: Metadata = {
  title: 'Industries',
  description: 'Software solutions for Healthcare, Education, Finance, Retail & E-Commerce, Manufacturing, Logistics, Travel, and Real Estate.',
  alternates: { canonical: '/industries' },
};

export default async function IndustriesPage() {
  const industries = await getPublishedIndustries();
  return (
    <>
      <PageBanner
        eyebrow="Industries Served"
        title="Domain-Aligned Software Engineering"
        description="We tailor architecture, billing, compliance, and user workflows to the operational realities of your industry."
        breadcrumbs={[{ label: 'Industries' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((ind) => (
            <Link
              key={ind.slug}
              href={`/industries/${ind.slug}`}
              className="group enterprise-card enterprise-card-hover p-6 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-heading text-xl font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                  {ind.name}
                </h2>
                <p className="mt-2 text-sm text-ink-body leading-relaxed">{ind.description}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-brand-royal">
                Explore {ind.name} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

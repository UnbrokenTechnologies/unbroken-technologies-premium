import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Button } from '@/components/ui/button';
import { getPublishedIndustries } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industries = await getPublishedIndustries();
  const ind = industries.find((i) => i.slug === slug);
  if (!ind) return { title: 'Industry Not Found' };
  return buildPageMetadata({
    path: `/industries/${ind.slug}`,
    title: `${ind.name} Software Solutions`,
    description: ind.description,
    keywords: [
      `${ind.name} Software`,
      `${ind.name} ERP CRM`,
      `${ind.name} Digital Transformation`,
    ],
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industries = await getPublishedIndustries();
  const ind = industries.find((i) => i.slug === slug);
  if (!ind) notFound();

  return (
    <>
      <JsonLd
        data={[
          buildServiceJsonLd({
            title: `${ind.name} Software & Digital Transformation`,
            description: ind.description,
            category: `${ind.name} Solutions`,
            slug: ind.slug,
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Industries', path: '/industries' },
            { name: ind.name, path: `/industries/${ind.slug}` },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Industry Solutions"
        title={`${ind.name} Software & Digital Transformation`}
        description={ind.description}
        breadcrumbs={[{ label: 'Industries', href: '/industries' }, { label: ind.name }]}
      >
        <Button asChild variant="brand">
          <Link href={`/request-quote?service=${encodeURIComponent(ind.name + ' Software')}`}>
            Discuss Your {ind.name} Project <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 grid gap-8 md:grid-cols-2">
          <div className="enterprise-card p-7">
            <h2 className="font-heading text-xl font-bold text-ink-heading">Common Operational Challenges</h2>
            <ul className="mt-4 space-y-3 text-sm text-ink-body">
              {(ind.challenges.length ? ind.challenges : ['Fragmented spreadsheets and manual reporting', 'Lack of role-based accountability and audit history']).map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-brand-magenta shrink-0" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="enterprise-card p-7">
            <h2 className="font-heading text-xl font-bold text-ink-heading">How Unbroken Helps</h2>
            <ul className="mt-4 space-y-3 text-sm text-ink-body">
              {(ind.solutions.length ? ind.solutions : ['Custom workflow automation & dashboards', 'Integrated billing, reporting & access controls']).map((s) => (
                <li key={s} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

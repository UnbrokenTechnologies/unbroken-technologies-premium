import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HomeFaqAccordion } from '@/components/website/HomeSections';
import { getPublishedServices } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const services = await getPublishedServices();
  const service = services.find((s) => s.slug === slug);
  if (!service) return { title: 'Service Not Found' };
  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const services = await getPublishedServices();
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const related = services.filter(
    (s) => s.slug !== service.slug && (service.relatedSlugs.includes(s.slug) || s.category === service.category)
  ).slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.description,
    provider: {
      '@type': 'Organization',
      name: BRAND.name,
      url: BRAND.website,
    },
    url: `${BRAND.website}/services/${service.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageBanner
        eyebrow={service.category}
        title={service.title}
        description={service.description}
        breadcrumbs={[{ label: 'Services', href: '/services' }, { label: service.title }]}
      >
        <Button asChild variant="brand">
          <Link href={`/request-quote?service=${encodeURIComponent(service.title)}`}>
            Request Quote for {service.shortTitle} <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
          <Link href="/book-consultation">Book Discovery Call</Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-10">
            {service.features.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  Key Deliverables &amp; Capabilities
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {service.features.map((f) => (
                    <div key={f} className="enterprise-card p-4 flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-cyan mt-0.5" />
                      <span className="text-sm font-medium text-ink-heading">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {service.benefits.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  Business Outcomes
                </h2>
                <ul className="space-y-3">
                  {service.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-base text-ink-body">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-purple mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.processSteps.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  Delivery Process
                </h2>
                <div className="space-y-3">
                  {service.processSteps.map((step, i) => (
                    <div key={i} className="enterprise-card p-4 flex items-center gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-deep text-xs font-bold text-white">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <p className="text-sm text-ink-heading">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {service.faqs.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  Frequently Asked Questions
                </h2>
                <HomeFaqAccordion faqs={service.faqs} />
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="enterprise-card p-6 bg-surface-light">
              <h3 className="font-heading text-lg font-bold text-ink-heading">
                Technologies &amp; Practices
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {service.technologies.map((tech) => (
                  <Badge key={tech} variant="outline">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-4">
              <h3 className="font-heading text-xl font-bold">Need a Scoped Proposal?</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Share your goals and current systems. We prepare a transparent scope, timeline, and
                milestone breakdown.
              </p>
              <Button asChild variant="brand" className="w-full">
                <Link href={`/request-quote?service=${encodeURIComponent(service.title)}`}>
                  Request Quotation <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-surface-border bg-surface-light py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold text-ink-heading mb-6">
              Related Services
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/services/${r.slug}`} className="enterprise-card enterprise-card-hover p-6">
                  <Badge variant="brand">{r.category}</Badge>
                  <h3 className="mt-3 font-heading text-lg font-bold text-ink-heading">{r.title}</h3>
                  <p className="mt-2 text-sm text-ink-body line-clamp-2">{r.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

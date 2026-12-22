import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPublishedServices } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/services',
    title: 'Software Development Services in India',
    description:
      'Explore custom software, websites, mobile apps, ERP, CRM and cloud services from Unbroken Technologies in Kolkata, West Bengal, serving businesses across India.',
    keywords: [
      'Website Development',
      'Custom Software Development',
      'Mobile Application Development',
      'ERP Development',
      'CRM Development',
      'Cloud Solutions',
    ],
  });
}

export default async function ServicesPage() {
  const services = await getPublishedServices();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Software & Digital Transformation Services',
            description:
              'Explore custom software, websites, mobile apps, ERP, CRM and cloud services from Unbroken Technologies in Kolkata, West Bengal, serving businesses across India.',
            path: '/services',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Engineering Capabilities"
        title="Software & Digital Transformation Services"
        description="From Kolkata, we help businesses across India plan and build websites, apps and business software. Choose a service to see what it includes."
        breadcrumbs={[{ label: 'Services' }]}
      >
        <Button asChild variant="brand">
          <Link href="/request-quote">
            Request a Proposal <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.slug}
                prefetch={false} href={`/services/${service.slug}`}
                className="group enterprise-card enterprise-card-hover flex flex-col justify-between p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="brand">{service.category}</Badge>
                    <ArrowRight className="h-4 w-4 text-ink-body/40 group-hover:translate-x-1 group-hover:text-brand-cyan transition-transform" />
                  </div>
                  <h2 className="mt-4 font-heading text-xl font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                    {service.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-body">
                    {service.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-surface-border flex flex-wrap gap-1.5">
                  {service.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-surface-light px-2.5 py-1 text-xs font-medium text-ink-body"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

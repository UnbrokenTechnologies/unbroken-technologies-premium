import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Button } from '@/components/ui/button';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/solutions',
    title: 'Enterprise Solutions',
    description:
      'End-to-end digital transformation, ERP modernization, cloud migration, and workflow automation solutions.',
    keywords: [
      'Digital Transformation Solutions',
      'ERP Modernization',
      'Workflow Automation',
      'Cloud Migration India',
    ],
  });
}

const solutionTracks = [
  {
    title: 'Operations & Billing Modernization',
    summary: 'Replace manual spreadsheets with integrated CRM, quotation, GST invoicing, payment receipts, and customer ledgers.',
    points: ['Atomic document numbering', 'Decimal-safe GST & non-GST calculation', 'Outstanding ageing & cashflow reports'],
    href: '/products/enterprise-resource-planning-software',
  },
  {
    title: 'Customer Acquisition & Conversion Platforms',
    summary: 'Connect high-speed Next.js websites directly to CRM pipelines, UTM attribution, follow-ups, and proposal delivery.',
    points: ['SEO-first server rendering', 'Automatic lead capture & assignment', 'Interactive product & quote requests'],
    href: '/products/customer-relationship-management-software',
  },
  {
    title: 'Cloud Migration & Security Hardening',
    summary: 'Modernize legacy systems into PostgreSQL + cloud-native deployments with RBAC, audit trails, and tested backups.',
    points: ['Zero-trust role permissions', 'Encrypted signed document storage', 'Automated maintenance & monitoring'],
    href: '/services/cloud-solutions',
  },
  {
    title: 'Practical AI & Workflow Automation',
    summary: 'Deploy internal document assistants, structured data extraction, and automated notifications with human review.',
    points: ['Scoped pilot evaluation', 'Permission-aware knowledge retrieval', 'Audit-logged automations'],
    href: '/services/ai-ml',
  },
];

export default function SolutionsPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Enterprise Digital Transformation Solutions',
            description:
              'End-to-end digital transformation, ERP modernization, cloud migration, and workflow automation solutions.',
            path: '/solutions',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Solutions', path: '/solutions' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Integrated Solutions"
        title="Business-First Digital Transformation Solutions"
        description="Practical technology architectures connecting your customer touchpoints, internal workflows, and financial reporting."
        breadcrumbs={[{ label: 'Solutions' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2">
          {solutionTracks.map((track) => (
            <div key={track.title} className="enterprise-card enterprise-card-hover p-8 flex flex-col justify-between">
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading">{track.title}</h2>
                <p className="mt-3 text-base text-ink-body leading-relaxed">{track.summary}</p>
                <ul className="mt-5 space-y-2.5">
                  {track.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 text-sm font-medium text-ink-heading">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan" /> {pt}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-5 border-t border-surface-border">
                <Button asChild variant="outline">
                  <Link href={track.href}>
                    Explore Solution <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

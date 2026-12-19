import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { getPublishedPortfolio } from '@/lib/cms/queries';

export const metadata: Metadata = {
  title: 'Portfolio',
  description: 'Verified software implementations, web platforms, POS systems, and enterprise portals built by Unbroken Technologies.',
  alternates: { canonical: '/portfolio' },
};

export default async function PortfolioPage() {
  const projects = await getPublishedPortfolio();

  return (
    <>
      <PageBanner
        eyebrow="Client Implementations"
        title="Portfolio & Delivered Platforms"
        description="Explore verified software platforms, enterprise portals, and digital transformation systems delivered for our clients."
        breadcrumbs={[{ label: 'Portfolio' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              className="group enterprise-card enterprise-card-hover flex flex-col justify-between p-7"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="brand">{p.industry}</Badge>
                  <ArrowRight className="h-4 w-4 text-ink-body/40 group-hover:translate-x-1 group-hover:text-brand-cyan transition-transform" />
                </div>
                <h2 className="mt-4 font-heading text-xl font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                  {p.title}
                </h2>
                <p className="mt-2 text-sm text-ink-body leading-relaxed">{p.summary}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-border flex flex-wrap gap-1.5">
                {p.techStack.map((tech) => (
                  <span key={tech} className="rounded-md bg-surface-light px-2.5 py-0.5 text-xs font-medium text-ink-body">
                    {tech}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

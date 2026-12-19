import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPublishedPortfolio } from '@/lib/cms/queries';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getPublishedPortfolio();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: 'Project Not Found' };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const projects = await getPublishedPortfolio();
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  return (
    <>
      <PageBanner
        eyebrow={`${project.industry} • ${project.serviceCategory}`}
        title={project.title}
        description={project.summary}
        breadcrumbs={[{ label: 'Portfolio', href: '/portfolio' }, { label: project.title }]}
      >
        <Button asChild variant="brand">
          <Link href="/request-quote">
            Build a Similar Solution <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="enterprise-card p-7">
              <h2 className="font-heading text-xl font-bold text-ink-heading">Business Challenge</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-body">{project.challenge}</p>
            </div>
            <div className="enterprise-card p-7">
              <h2 className="font-heading text-xl font-bold text-ink-heading">Delivered Solution</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-body">{project.solution}</p>
            </div>
          </div>

          <div className="enterprise-card p-7">
            <h2 className="font-heading text-lg font-bold text-ink-heading">Technology Stack</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <Badge key={tech} variant="brand">{tech}</Badge>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

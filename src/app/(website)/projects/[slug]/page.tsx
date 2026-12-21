import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HomeFaqAccordion } from '@/components/website/HomeSections';
import { BlogShareButtons } from '@/components/website/BlogShareButtons';
import { getPublishedPortfolio, getPublishedServices } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';
import { getTechLogoPath } from '@/data/verified-catalog';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProjectCaseStudyJsonLd,
} from '@/lib/seo/structured-data';

// Only use known public hosts, never an arbitrary Host or forwarded header.
async function projectOrigin() {
  const host = (await headers()).get('host')?.toLowerCase();
  const configured = new URL(process.env.NEXT_PUBLIC_SITE_URL || BRAND.website);
  const publicHosts = [
    'unbroken-technologies-premium.vercel.app',
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    new URL(BRAND.website).host,
    configured.host,
  ];
  return host && publicHosts.includes(host) ? `https://${host}` : configured.origin;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getPublishedPortfolio();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: 'Project Not Found' };

  return buildPageMetadata({
    path: `/projects/${project.slug}`,
    socialOrigin: await projectOrigin(),
    ogTitle: project.title,
    title: project.title,
    absoluteTitle: project.metaTitle ? `${project.metaTitle} | ${BRAND.name}` : undefined,
    description: project.metaDescription || project.summary,
    ogType: 'article',
    ogImage: project.coverImageUrl || `/og/project/${project.slug}`,
    keywords: [
      project.title,
      project.clientName,
      project.industry,
      project.serviceCategory,
      ...project.techStack,
      'Case Study',
    ],
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [projects, services] = await Promise.all([
    getPublishedPortfolio(),
    getPublishedServices(),
  ]);
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const shareUrl = new URL(`/projects/${project.slug}`, await projectOrigin()).href;
  const relatedProjects = projects
    .filter((p) => p.slug !== project.slug)
    .sort((a, b) => Number(b.industry === project.industry) - Number(a.industry === project.industry))
    .slice(0, 3);

  const relevantServices = services
    .filter(
      (s) =>
        s.title.toLowerCase().includes(project.serviceCategory.toLowerCase()) ||
        s.category.toLowerCase().includes(project.serviceCategory.toLowerCase()) ||
        s.isFeatured
    )
    .slice(0, 3);

  const deliverables =
    project.deliverables && project.deliverables.length > 0
      ? project.deliverables
      : [
          `Custom ${project.serviceCategory} architecture tailored to ${project.clientName}`,
          `Workflow automation and role-based access designed for ${project.industry}`,
          'Responsive web experience optimized for speed, clarity, and maintainability',
          'Structured documentation, deployment setup, and post-launch technical support',
        ];

  const faqs =
    project.faqs && project.faqs.length > 0
      ? project.faqs
      : [
          {
            question: `Can Unbroken Technologies customize a similar ${project.serviceCategory.toLowerCase()} solution for our organization?`,
            answer: `Yes. We scope every implementation around your exact workflows, integrations, user roles, and branding rather than forcing rigid off-the-shelf templates.`,
          },
          {
            question: 'What is the typical engagement and delivery structure?',
            answer:
              'Projects follow structured phases: Discovery & Architecture, UI/UX & Database Design, Agile Engineering & QA Testing, and Production Deployment with handover training.',
          },
        ];

  const projectJsonLd = buildProjectCaseStudyJsonLd({
    title: project.title,
    description: project.metaDescription || project.summary,
    industry: project.industry,
    serviceCategory: project.serviceCategory,
    slug: project.slug,
    keywords: [project.industry, project.serviceCategory, ...project.techStack],
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Portfolio', path: '/portfolio' },
    { name: project.title, path: `/projects/${project.slug}` },
  ]);

  const faqJsonLd = buildFaqJsonLd(faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <PageBanner
        eyebrow={`${project.industry} • ${project.serviceCategory}`}
        title={project.title}
        description={project.summary}
        breadcrumbs={[{ label: 'Portfolio', href: '/portfolio' }, { label: project.title }]}
      >
        <Button asChild variant="brand">
          <Link href={`/request-quote?service=${encodeURIComponent(project.serviceCategory)}`}>
            Build a Similar Solution <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          <Link href="/book-consultation">Book Discovery Call</Link>
        </Button>
        {project.liveUrl && (
          <Button
            asChild
            variant="outline"
            className="border-brand-cyan/40 bg-brand-cyan/10 text-white hover:bg-brand-cyan/20 hover:text-white"
          >
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              Visit Live Website <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        )}
      </PageBanner>

      {/* Project Snapshot Bar */}
      <section className="border-b border-surface-border bg-surface-light py-6">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-center">
          <div className="flex items-center gap-3">
            {project.clientLogoUrl ? (
              <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-white p-1.5">
                <Image
                  src={project.clientLogoUrl}
                  alt={project.clientName}
                  width={56}
                  height={32}
                  className="max-h-8 w-auto object-contain"
                />
              </div>
            ) : (
              <Building2 className="h-5 w-5 text-brand-cyan shrink-0" />
            )}
            <div>
              <div className="text-xs text-ink-body">Client</div>
              <div className="font-heading text-sm font-bold text-ink-heading">{project.clientName}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Layers className="h-5 w-5 text-brand-purple shrink-0" />
            <div>
              <div className="text-xs text-ink-body">Industry Sector</div>
              <div className="font-heading text-sm font-bold text-ink-heading">{project.industry}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-brand-royal shrink-0" />
            <div>
              <div className="text-xs text-ink-body">Engagement Type</div>
              <div className="font-heading text-sm font-bold text-ink-heading">
                {project.serviceCategory}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Cpu className="h-5 w-5 text-brand-cyan shrink-0" />
            <div>
              <div className="text-xs text-ink-body">Focus</div>
              <div className="font-heading text-sm font-bold text-ink-heading">
                {project.subtitle || project.serviceCategory}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-10">
            {/* Top Social Share Bar */}
            <div className="rounded-xl border border-surface-border bg-surface-light px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <BlogShareButtons
                title={project.title}
                excerpt={project.summary}
                shareUrl={shareUrl}
                path={`/projects/${project.slug}`}
              />
            </div>

            {/* Project Showcase Image */}
            <div className="overflow-hidden rounded-2xl border border-surface-border shadow-sm">
              <Image
                src={project.coverImageUrl || `/og/project/${project.slug}`}
                alt={project.title}
                width={1200}
                height={630}
                unoptimized
                priority
                className="w-full h-auto object-cover"
              />
            </div>

            {/* Executive Overview */}
            <div className="space-y-3">
              <h2 className="font-heading text-2xl font-bold text-ink-heading sm:text-3xl">
                Project Overview &amp; Operational Context
              </h2>
              <p className="text-base leading-relaxed text-ink-body">{project.summary}</p>
              {project.architectureOverview && (
                <p className="text-base leading-relaxed text-ink-body">{project.architectureOverview}</p>
              )}
            </div>

            {/* Challenge & Solution */}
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

            {/* Key Capabilities & Deliverables */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                Key Capabilities &amp; Deliverables Built
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {deliverables.map((item) => (
                  <div key={item} className="enterprise-card p-4 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-cyan mt-0.5" />
                    <span className="text-sm font-medium text-ink-heading">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Engineering Quality */}
            <div className="enterprise-card p-6 bg-surface-light flex items-start gap-4">
              <ShieldCheck className="h-6 w-6 shrink-0 text-brand-purple mt-0.5" />
              <div>
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Security, Maintainability &amp; Long-Term Ownership
                </h3>
                <p className="mt-1 text-sm text-ink-body leading-relaxed">
                  Engineered by {BRAND.name} with clear separation between UI, API validation, and
                  database access rules—ensuring clean handover, straightforward enhancements, and
                  dependable day-to-day operations.
                </p>
              </div>
            </div>

            {/* Bottom Share Case Study Card */}
            <div className="enterprise-card p-6 bg-surface-light space-y-3">
              <h3 className="font-heading text-base font-bold text-ink-heading">
                Share This Case Study
              </h3>
              <p className="text-xs text-ink-body">
                Share this client implementation with preview title, cover graphic, and canonical link.
              </p>
              <BlogShareButtons
                title={project.title}
                excerpt={project.summary}
                shareUrl={shareUrl}
                path={`/projects/${project.slug}`}
              />
            </div>

            {/* FAQs */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                Implementation Questions &amp; Answers
              </h2>
              <HomeFaqAccordion faqs={faqs} />
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="enterprise-card p-6 bg-surface-light">
              <h3 className="font-heading text-lg font-bold text-ink-heading">Technology Stack</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tech) => {
                  const logo = getTechLogoPath(tech);
                  return (
                    <Badge key={tech} variant="outline" className="gap-1.5 py-1 px-2.5 bg-white">
                      {logo && (
                        <Image
                          src={logo}
                          alt={tech}
                          width={14}
                          height={14}
                          unoptimized
                          className="h-3.5 w-3.5 object-contain"
                        />
                      )}
                      {tech}
                    </Badge>
                  );
                })}
              </div>
            </div>

            {relevantServices.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Related Engineering Services
                </h3>
                {relevantServices.map((srv) => (
                  <Link
                    key={srv.slug}
                    href={`/services/${srv.slug}`}
                    className="block rounded-xl border border-surface-border p-3 hover:border-brand-cyan transition-colors"
                  >
                    <div className="text-xs font-semibold text-brand-royal">{srv.category}</div>
                    <div className="mt-0.5 text-sm font-bold text-ink-heading">{srv.title}</div>
                  </Link>
                ))}
              </div>
            )}

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-4">
              <h3 className="font-heading text-xl font-bold">Planning a Similar Platform?</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Discuss your operational requirements with our Kolkata &amp; West Bengal engineering team
                to receive a tailored scope and timeline.
              </p>
              <Button asChild variant="brand" className="w-full">
                <Link href={`/request-quote?service=${encodeURIComponent(project.serviceCategory)}`}>
                  Request Quotation <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/case-studies">View All Case Studies</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="border-t border-surface-border bg-surface-light py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold text-ink-heading mb-6">
              More Client Implementations &amp; Case Studies
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {relatedProjects.map((r) => (
                <Link
                  key={r.slug}
                  href={`/projects/${r.slug}`}
                  className="enterprise-card enterprise-card-hover p-6"
                >
                  <Badge variant="brand">{r.industry}</Badge>
                  <h3 className="mt-3 font-heading text-lg font-bold text-ink-heading">{r.title}</h3>
                  <p className="mt-2 text-sm text-ink-body line-clamp-2">{r.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

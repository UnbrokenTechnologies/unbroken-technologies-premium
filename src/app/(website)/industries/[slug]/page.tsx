import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HomeFaqAccordion } from '@/components/website/HomeFaqAccordion';
import { BlogShareButtons } from '@/components/website/BlogShareButtons';
import {
  getPublishedIndustries,
  getPublishedPortfolio,
  getPublishedProducts,
  getPublishedServices,
} from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from '@/lib/seo/structured-data';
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
    absoluteTitle: ind.metaTitle,
    description: ind.metaDescription || ind.description,
    keywords:
      ind.seoKeywords.length > 0
        ? ind.seoKeywords
        : [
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
  const [industries, products, services, portfolio] = await Promise.all([
    getPublishedIndustries(),
    getPublishedProducts(),
    getPublishedServices(),
    getPublishedPortfolio(),
  ]);

  const ind = industries.find((i) => i.slug === slug);
  if (!ind) notFound();

  const recommendedProducts = products
    .filter((p) => ind.recommendedProductSlugs.includes(p.slug))
    .slice(0, 3);
  const fallbackProducts =
    recommendedProducts.length > 0 ? recommendedProducts : products.slice(0, 3);

  const recommendedServices = services
    .filter((s) => ind.recommendedServiceSlugs.includes(s.slug))
    .slice(0, 4);
  const fallbackServices =
    recommendedServices.length > 0 ? recommendedServices : services.slice(0, 3);

  const sectorToken = ind.name.toLowerCase().split(/[\s&/]+/)[0];
  const matchedProjects = portfolio
    .filter(
      (p) =>
        p.industry.toLowerCase().includes(sectorToken) ||
        (ind.slug === 'travel-tourism' && p.industry.toLowerCase().includes('mobility'))
    )
    .slice(0, 2);

  const otherIndustries = industries.filter((i) => i.slug !== ind.slug).slice(0, 5);

  const serviceJsonLd = buildServiceJsonLd({
    title: `${ind.name} Software & Digital Transformation`,
    description: ind.metaDescription || ind.description,
    category: `${ind.name} Enterprise Solutions`,
    slug: ind.slug,
    basePath: '/industries',
    features: ind.keyModules.map((m) => m.title),
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Industries', path: '/industries' },
    { name: ind.name, path: `/industries/${ind.slug}` },
  ]);

  const faqJsonLd = buildFaqJsonLd(ind.faqs);

  return (
    <>
      <JsonLd data={[serviceJsonLd, breadcrumbJsonLd, faqJsonLd]} />

      <PageBanner
        eyebrow="Industry Solutions"
        title={`${ind.name} Software & Digital Transformation`}
        description={ind.tagline || ind.description}
        breadcrumbs={[{ label: 'Industries', href: '/industries' }, { label: ind.name }]}
      >
        <Button asChild variant="brand">
          <Link href={`/request-quote?service=${encodeURIComponent(ind.name + ' Software')}`}>
            Discuss Your {ind.name} Project <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          <Link href="/book-consultation">Book Discovery Call</Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          {/* Main Editorial & Architecture Column */}
          <div className="lg:col-span-8 space-y-12">
            {/* Share Bar */}
            <div className="rounded-xl border border-surface-border bg-surface-light px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <BlogShareButtons
                title={`${ind.name} Software Solutions | ${BRAND.name}`}
                excerpt={ind.metaDescription || ind.description}
                path={`/industries/${ind.slug}`}
              />
            </div>

            {/* Industry Overview */}
            <div className="space-y-4">
              <Badge variant="brand">{ind.name} Sector Modernization</Badge>
              <h2 className="font-heading text-2xl font-bold text-ink-heading sm:text-3xl">
                Purpose-Built Software for {ind.name} Operations
              </h2>
              {ind.overview.map((para) => (
                <p key={para} className="text-base leading-relaxed text-ink-body">
                  {para}
                </p>
              ))}
            </div>

            {/* Operational Challenges vs Solutions */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="enterprise-card p-7">
                <h2 className="font-heading text-xl font-bold text-ink-heading">
                  Common {ind.name} Challenges
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-ink-body">
                  {(ind.challenges.length
                    ? ind.challenges
                    : [
                        'Fragmented spreadsheets and manual reporting',
                        'Lack of role-based accountability and audit history',
                      ]
                  ).map((c) => (
                    <li key={c} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-brand-magenta shrink-0" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="enterprise-card p-7">
                <h2 className="font-heading text-xl font-bold text-ink-heading">
                  How {BRAND.shortName} Solves Them
                </h2>
                <ul className="mt-4 space-y-3 text-sm text-ink-body">
                  {(ind.solutions.length
                    ? ind.solutions
                    : [
                        'Custom workflow automation & dashboards',
                        'Integrated billing, reporting & access controls',
                      ]
                  ).map((s) => (
                    <li key={s} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Sector Modules & Capabilities */}
            {ind.keyModules.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-5">
                  Key Software Modules for {ind.name}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ind.keyModules.map((mod) => (
                    <div key={mod.title} className="enterprise-card p-5 space-y-1.5">
                      <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                        <Layers className="h-4 w-4 text-brand-royal shrink-0" />
                        <span>{mod.title}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-ink-body">{mod.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Business Outcomes & Security Safeguards */}
            {(ind.benefits.length > 0 || ind.complianceNotes.length > 0) && (
              <div className="grid gap-6 md:grid-cols-2">
                {ind.benefits.length > 0 && (
                  <div className="enterprise-card p-6 bg-surface-light/70 space-y-3">
                    <div className="flex items-center gap-2 font-heading text-lg font-bold text-ink-heading">
                      <Sparkles className="h-5 w-5 text-brand-cyan shrink-0" />
                      <span>Operational Benefits</span>
                    </div>
                    <ul className="space-y-2.5 text-sm text-ink-body">
                      {ind.benefits.map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-brand-cyan shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {ind.complianceNotes.length > 0 && (
                  <div className="enterprise-card p-6 bg-surface-light/70 space-y-3">
                    <div className="flex items-center gap-2 font-heading text-lg font-bold text-ink-heading">
                      <ShieldCheck className="h-5 w-5 text-brand-purple shrink-0" />
                      <span>Security &amp; Governance</span>
                    </div>
                    <ul className="space-y-2.5 text-sm text-ink-body">
                      {ind.complianceNotes.map((note) => (
                        <li key={note} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-brand-purple shrink-0 mt-0.5" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Related Client Implementations */}
            {matchedProjects.length > 0 && (
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h2 className="font-heading text-2xl font-bold text-ink-heading">
                    Related Client Implementations
                  </h2>
                  <Link
                    href="/portfolio"
                    className="text-xs font-semibold text-brand-royal hover:underline"
                  >
                    View all projects
                  </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {matchedProjects.map((proj) => (
                    <Link
                      key={proj.slug}
                      href={`/projects/${proj.slug}`}
                      className="group enterprise-card enterprise-card-hover p-5 flex flex-col justify-between"
                    >
                      <div>
                        <Badge variant="outline">{proj.serviceCategory}</Badge>
                        <h3 className="mt-2.5 font-heading text-base font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                          {proj.title}
                        </h3>
                        <p className="mt-1.5 text-xs text-ink-body leading-relaxed line-clamp-3">
                          {proj.summary}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-royal">
                        Read case study <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Industry FAQs */}
            {ind.faqs.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  {ind.name} Software Frequently Asked Questions
                </h2>
                <HomeFaqAccordion faqs={ind.faqs} />
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {fallbackProducts.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Recommended Software Products
                </h3>
                {fallbackProducts.map((prod) => (
                  <Link
                    key={prod.slug}
                    href={`/products/${prod.slug}`}
                    className="block rounded-xl border border-surface-border p-3.5 hover:border-brand-cyan transition-colors"
                  >
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-royal">
                      {prod.shortName} • {prod.category}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-ink-heading">{prod.name}</div>
                    <p className="mt-1 text-xs text-ink-body line-clamp-2">{prod.tagline}</p>
                  </Link>
                ))}
              </div>
            )}

            {fallbackServices.length > 0 && (
              <div className="enterprise-card p-6 bg-surface-light space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Relevant Engineering Services
                </h3>
                <ul className="space-y-2.5 text-sm">
                  {fallbackServices.map((srv) => (
                    <li key={srv.slug}>
                      <Link
                        href={`/services/${srv.slug}`}
                        className="flex items-center justify-between rounded-lg bg-white border border-surface-border px-3.5 py-2.5 font-medium text-ink-heading hover:border-brand-cyan hover:text-brand-royal transition-colors"
                      >
                        <span>{srv.title}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-brand-cyan shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="enterprise-card p-6 space-y-3">
              <h3 className="font-heading text-base font-bold text-ink-heading">
                Explore Other Industries
              </h3>
              <div className="flex flex-wrap gap-2">
                {otherIndustries.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/industries/${item.slug}`}
                    className="rounded-lg border border-surface-border bg-surface-light px-3 py-1.5 text-xs font-medium text-ink-heading hover:border-brand-cyan hover:text-brand-royal transition-colors"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-4">
              <Badge variant="brand" className="text-cyan-200">Custom Estimation</Badge>
              <h3 className="font-heading text-xl font-bold text-white">
                Plan Your {ind.name} Platform
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Receive a scoped quotation with workflow milestones, deployment options, and clear
                pricing within 24 business hours.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <Button asChild variant="brand" className="w-full">
                  <Link href={`/request-quote?service=${encodeURIComponent(ind.name + ' Software')}`}>
                    Request a Quote <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/book-consultation">Book Consultation</Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

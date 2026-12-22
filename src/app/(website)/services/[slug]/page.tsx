import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2, Globe2, Layers, ShieldCheck, Zap } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HomeFaqAccordion } from '@/components/website/HomeFaqAccordion';
import {
  getPublishedIndustries,
  getPublishedPortfolio,
  getPublishedProducts,
  getPublishedServices,
} from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';
import { getTechLogoPath } from '@/data/verified-catalog';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from '@/lib/seo/structured-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const services = await getPublishedServices();
  const service = services.find((s) => s.slug === slug);
  if (!service) return { title: 'Service Not Found' };

  return buildPageMetadata({
    path: `/services/${service.slug}`,
    title: service.title,
    absoluteTitle: service.metaTitle || `${service.title} in India | ${BRAND.name}`,
    description: service.metaDescription || service.description,
    keywords: [
      service.primaryKeyword || service.title,
      service.shortTitle,
      service.category,
      ...service.technologies,
      'Kolkata',
    ],
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [services, products, portfolio, industries] = await Promise.all([
    getPublishedServices(),
    getPublishedProducts(),
    getPublishedPortfolio(),
    getPublishedIndustries(),
  ]);
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const related = services
    .filter(
      (s) => s.slug !== service.slug && (service.relatedSlugs.includes(s.slug) || s.category === service.category)
    )
    .slice(0, 3);

  const featuredCaseStudies = portfolio.slice(0, 2);
  const featuredProducts = products.slice(0, 3);

  const serviceJsonLd = buildServiceJsonLd({
    title: service.title,
    description: service.metaDescription || service.description,
    category: service.category,
    slug: service.slug,
    features: service.features,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: service.title, path: `/services/${service.slug}` },
  ]);

  const faqJsonLd = buildFaqJsonLd(service.faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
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
        eyebrow={service.category}
        title={service.title}
        description={service.tagline || service.description}
        breadcrumbs={[{ label: 'Services', href: '/services' }, { label: service.title }]}
      >
        <Button asChild variant="brand">
          <Link href={`/request-quote?service=${encodeURIComponent(service.title)}`}>
            Request Quote for {service.shortTitle} <ArrowRight className="h-4 w-4" />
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
          <div className="lg:col-span-8 space-y-12">
            {/* Editorial SEO Overview */}
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-bold text-ink-heading sm:text-3xl">
                {service.title} for businesses across India
              </h2>
              <p className="text-base leading-relaxed text-ink-body">{service.description}</p>
              <p className="text-base leading-relaxed text-ink-body">
                Our team in <Link href="/software-company-kolkata" className="text-brand-royal underline">Kolkata</Link>{' '}
                works with businesses across <Link href="/software-company-west-bengal" className="text-brand-royal underline">West Bengal</Link>{' '}
                and the rest of India. We start by reviewing your current process, then agree on
                deliverables, integrations and milestones with your team.
              </p>
            </div>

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

            {/* Engineering & Governance Standards */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                Architecture, Security &amp; Quality Standards
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="enterprise-card p-5 space-y-2">
                  <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                    <ShieldCheck className="h-5 w-5 text-brand-cyan" /> Security &amp; Access Control
                  </div>
                  <p className="text-sm text-ink-body leading-relaxed">
                    Server-side validation, role-based permissions, audit trails, and encrypted transport
                    protect sensitive customer and operational data.
                  </p>
                </div>
                <div className="enterprise-card p-5 space-y-2">
                  <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                    <Zap className="h-5 w-5 text-brand-purple" /> Performance &amp; SEO Readiness
                  </div>
                  <p className="text-sm text-ink-body leading-relaxed">
                    Clean semantic markup, responsive mobile layouts, optimized assets, and fast server
                    responses support both daily productivity and search visibility.
                  </p>
                </div>
                <div className="enterprise-card p-5 space-y-2">
                  <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                    <Layers className="h-5 w-5 text-brand-royal" /> Maintainable Codebase
                  </div>
                  <p className="text-sm text-ink-body leading-relaxed">
                    Modular TypeScript and relational database schemas keep future feature enhancements,
                    third-party API links, and team handover straightforward.
                  </p>
                </div>
                <div className="enterprise-card p-5 space-y-2">
                  <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                    <Globe2 className="h-5 w-5 text-brand-cyan" /> Kolkata, India &amp; Global Delivery
                  </div>
                  <p className="text-sm text-ink-body leading-relaxed">
                    Delivered by our engineering team in Salt Lake City, Kolkata and Medinipur(W), serving
                    growing enterprises across India and international markets.
                  </p>
                </div>
              </div>
            </div>

            {service.benefits.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  Business Outcomes &amp; Value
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
                  Transparent Delivery Process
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
                  Frequently Asked Questions About {service.shortTitle}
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
                {service.technologies.map((tech) => {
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

            {industries.length > 0 && (
              <div className="enterprise-card p-6">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Industries Supported
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {industries.slice(0, 6).map((ind) => (
                    <Link
                      key={ind.slug}
                      href={`/industries/${ind.slug}`}
                      className="rounded-lg border border-surface-border bg-surface-light px-2.5 py-1 text-xs font-medium text-ink-heading hover:border-brand-cyan hover:text-brand-royal transition-colors"
                    >
                      {ind.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {featuredCaseStudies.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Verified Client Implementations
                </h3>
                {featuredCaseStudies.map((proj) => (
                  <Link
                    key={proj.slug}
                    href={`/projects/${proj.slug}`}
                    className="block rounded-xl border border-surface-border p-3 hover:border-brand-cyan transition-colors"
                  >
                    <div className="text-xs font-semibold text-brand-royal">{proj.industry}</div>
                    <div className="mt-0.5 text-sm font-bold text-ink-heading">{proj.title}</div>
                  </Link>
                ))}
              </div>
            )}

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-4">
              <h3 className="font-heading text-xl font-bold text-white">Need a Scoped Proposal?</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Share your goals and current systems. We prepare a transparent scope, timeline, and
                milestone breakdown.
              </p>
              <Button asChild variant="brand" className="w-full">
                <Link href={`/request-quote?service=${encodeURIComponent(service.title)}`}>
                  Request Quotation <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/book-consultation">Schedule Consultation</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-surface-border bg-surface-light py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-12">
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink-heading mb-6">
                Related Services
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/services/${r.slug}`}
                    className="enterprise-card enterprise-card-hover p-6"
                  >
                    <Badge variant="brand">{r.category}</Badge>
                    <h3 className="mt-3 font-heading text-lg font-bold text-ink-heading">{r.title}</h3>
                    <p className="mt-2 text-sm text-ink-body line-clamp-2">{r.description}</p>
                  </Link>
                ))}
              </div>
            </div>

            {featuredProducts.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-6">
                  Ready-to-Customize Software Products
                </h2>
                <div className="grid gap-6 md:grid-cols-3">
                  {featuredProducts.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/products/${p.slug}`}
                      className="enterprise-card enterprise-card-hover p-6"
                    >
                      <Badge variant="purple">{p.shortName}</Badge>
                      <h3 className="mt-3 font-heading text-lg font-bold text-ink-heading">{p.name}</h3>
                      <p className="mt-2 text-sm text-ink-body line-clamp-2">{p.overview}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}

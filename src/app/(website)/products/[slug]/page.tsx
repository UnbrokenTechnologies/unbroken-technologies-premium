import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ProductIcon } from '@/components/website/ProductIcon';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Database,
  FileText,
  Layers,
  Lock,
  Monitor,
  Plug,
} from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HomeFaqAccordion } from '@/components/website/HomeFaqAccordion';
import { BlogShareButtons } from '@/components/website/BlogShareButtons';
import { getPublishedProducts, getPublishedServices } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareProductJsonLd,
} from '@/lib/seo/structured-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getPublishedProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: 'Product Not Found' };

  return buildPageMetadata({
    path: `/products/${product.slug}`,
    title: product.name,
    absoluteTitle: product.metaTitle,
    description: product.metaDescription || product.overview,
    ogImage: product.coverImageUrl || `/og/product/${product.slug}`,
    keywords: [
      product.primaryKeyword || product.name,
      product.shortName,
      product.category,
      ...product.integrations,
      'Business Software India',
    ],
  });
}

const IMPLEMENTATION_STEPS = [
  {
    phase: '01',
    title: 'Workflow & Requirement Mapping',
    detail: 'Review user roles, branches, numbering prefixes, tax rules, and approval chains.',
  },
  {
    phase: '02',
    title: 'Branding, Masters & Configuration',
    detail: 'Configure company profile, logo, PDF templates, items, and custom fields.',
  },
  {
    phase: '03',
    title: 'Data Import & UAT Validation',
    detail: 'Migrate customer/opening balances cleanly and verify workflows in staging.',
  },
  {
    phase: '04',
    title: 'Team Onboarding & Production Support',
    detail: 'Role-specific training sessions, documentation handover, and ongoing technical support.',
  },
];

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [products, services] = await Promise.all([
    getPublishedProducts(),
    getPublishedServices(),
  ]);
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const related = products
    .filter(
      (p) => p.slug !== product.slug && (product.relatedSlugs.includes(p.slug) || p.category === product.category)
    )
    .slice(0, 3);

  const complementaryServices = services.slice(0, 3);

  const productJsonLd = buildSoftwareProductJsonLd({
    name: product.name,
    description: product.metaDescription || product.overview,
    category: product.category,
    slug: product.slug,
    featureList: product.features.map((f) => f.title),
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: product.name, path: `/products/${product.slug}` },
  ]);

  const faqJsonLd = buildFaqJsonLd(product.faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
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
        eyebrow={`${product.shortName} • ${product.category}`}
        title={product.name}
        description={product.tagline || product.overview}
        breadcrumbs={[{ label: 'Products', href: '/products' }, { label: product.name }]}
      >
        <Button asChild variant="brand">
          <Link href={`/request-demo?product=${encodeURIComponent(product.name)}`}>
            Request Product Demo <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          <Link href={`/request-quote?service=${encodeURIComponent(product.name)}`}>
            Request Pricing
          </Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-12">
            {/* Overview & Interface Preview */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-cyan/10 text-brand-royal">
                  <ProductIcon iconName={product.iconName} className="h-6 w-6" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading sm:text-3xl">
                  Why Businesses Choose {product.name}
                </h2>
              </div>
              <div className="mb-5 rounded-xl border border-surface-border bg-surface-light px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <BlogShareButtons
                  title={product.name}
                  excerpt={product.tagline || product.overview}
                  path={`/products/${product.slug}`}
                />
              </div>

              <div className="mt-4 mb-6 overflow-hidden rounded-2xl border border-surface-border shadow-sm">
                <Image
                  src={product.coverImageUrl || `/og/product/${product.slug}`}
                  alt={`${product.name} Preview`}
                  width={1200}
                  height={630}
                  sizes="(min-width: 1440px) 895px, (min-width: 1024px) 65vw, 95vw"
                unoptimized={Boolean(product.coverImageUrl && !/^\/(images|og)\//.test(product.coverImageUrl))}
                  priority
                  className="w-full h-auto object-cover"
                />
              </div>
              <p className="mt-3 text-base leading-relaxed text-ink-body">{product.overview}</p>
              <p className="mt-3 text-base leading-relaxed text-ink-body">{product.description}</p>
              <p className="mt-3 text-base leading-relaxed text-ink-body">
                Built by {BRAND.name} for single-company ownership with zero per-seat SaaS lock-in,{' '}
                {product.shortName} centralizes daily transactions, approvals, PDF documents, and
                real-time operational reporting inside a secure, audit-ready workspace.
              </p>

              <div className="mt-6 rounded-2xl border border-surface-border bg-navy-deep p-6 text-white">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <Monitor className="h-4 w-4 text-brand-cyan" /> {product.shortName} Workspace Preview
                  </span>
                  <span>A4 PDF • RBAC • Audit Trail</span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {product.modules.map((m) => (
                    <div key={m.title} className="rounded-xl border border-white/10 bg-navy-dark p-4">
                      <div className="font-heading text-sm font-bold text-white">{m.title}</div>
                      <p className="mt-1 text-xs text-slate-300">{m.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modules */}
            {product.modules.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  Core Software Modules
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {product.modules.map((m) => (
                    <div key={m.title} className="enterprise-card p-5">
                      <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                        <Layers className="h-4 w-4 text-brand-cyan" /> {m.title}
                      </div>
                      <p className="mt-2 text-sm text-ink-body">{m.description}</p>
                      {m.capabilities && m.capabilities.length > 0 && (
                        <ul className="mt-3 space-y-1 text-xs text-ink-body">
                          {m.capabilities.map((cap) => (
                            <li key={cap} className="flex items-center gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5 text-brand-royal" /> {cap}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Features & Benefits */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="enterprise-card p-6">
                <h3 className="font-heading text-lg font-bold text-ink-heading">Key Features</h3>
                <ul className="mt-4 space-y-3">
                  {product.features.map((f) => (
                    <li key={f.title}>
                      <div className="text-sm font-semibold text-ink-heading">{f.title}</div>
                      <p className="text-xs text-ink-body">{f.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="enterprise-card p-6">
                <h3 className="font-heading text-lg font-bold text-ink-heading">Operational Benefits</h3>
                <ul className="mt-4 space-y-2.5">
                  {product.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-sm text-ink-body">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-purple mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Architecture & Compliance */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                Technical Architecture &amp; Security Foundations
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="enterprise-card p-5 space-y-2">
                  <Database className="h-5 w-5 text-brand-cyan" />
                  <h3 className="font-heading text-sm font-bold text-ink-heading">
                    Transactional PostgreSQL
                  </h3>
                  <p className="text-xs text-ink-body leading-relaxed">
                    Decimal-safe financial totals, atomic document numbering, and referential integrity.
                  </p>
                </div>
                <div className="enterprise-card p-5 space-y-2">
                  <Lock className="h-5 w-5 text-brand-purple" />
                  <h3 className="font-heading text-sm font-bold text-ink-heading">
                    Granular RBAC &amp; Audit
                  </h3>
                  <p className="text-xs text-ink-body leading-relaxed">
                    Role-based module permissions, row-level security, and immutable action history.
                  </p>
                </div>
                <div className="enterprise-card p-5 space-y-2">
                  <FileText className="h-5 w-5 text-brand-royal" />
                  <h3 className="font-heading text-sm font-bold text-ink-heading">
                    Print-Ready Documents
                  </h3>
                  <p className="text-xs text-ink-body leading-relaxed">
                    Branded A4 PDF exports, CSV/Excel registers, and private time-limited download URLs.
                  </p>
                </div>
              </div>
            </div>

            {/* Implementation Roadmap */}
            <div>
              <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                Implementation &amp; Rollout Roadmap
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {IMPLEMENTATION_STEPS.map((step) => (
                  <div key={step.phase} className="enterprise-card p-5 flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-deep text-xs font-bold text-white">
                      {step.phase}
                    </span>
                    <div>
                      <h3 className="font-heading text-sm font-bold text-ink-heading">{step.title}</h3>
                      <p className="mt-1 text-xs text-ink-body leading-relaxed">{step.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Share Product Card */}
            <div className="enterprise-card p-6 bg-surface-light space-y-3">
              <h3 className="font-heading text-base font-bold text-ink-heading">
                Share {product.shortName} Software
              </h3>
              <p className="text-xs text-ink-body">
                Share this product overview with your team or stakeholders on social media.
              </p>
              <BlogShareButtons
                title={product.name}
                excerpt={product.tagline || product.overview}
                path={`/products/${product.slug}`}
              />
            </div>

            {/* FAQs */}
            {product.faqs.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                  {product.shortName} Frequently Asked Questions
                </h2>
                <HomeFaqAccordion faqs={product.faqs} />
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="enterprise-card p-6">
              <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                <Cloud className="h-4 w-4 text-brand-cyan" /> Deployment Options
              </div>
              <ul className="mt-3 space-y-2 text-sm text-ink-body">
                {product.deploymentOptions.map((opt) => (
                  <li key={opt} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-brand-cyan" /> {opt}
                  </li>
                ))}
              </ul>
            </div>

            <div className="enterprise-card p-6">
              <div className="flex items-center gap-2 font-heading text-base font-bold text-ink-heading">
                <Plug className="h-4 w-4 text-brand-purple" /> Integration Capabilities
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.integrations.map((intg) => (
                  <Badge key={intg} variant="outline">{intg}</Badge>
                ))}
              </div>
            </div>

            {complementaryServices.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Customization &amp; Integration Services
                </h3>
                {complementaryServices.map((srv) => (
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

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-3">
              <h3 className="font-heading text-lg font-bold text-white">Evaluate {product.shortName}</h3>
              <p className="text-sm text-slate-300">
                Schedule a guided walkthrough tailored to your team&apos;s workflows or request pricing.
              </p>
              <Button asChild variant="brand" className="w-full">
                <Link href={`/request-demo?product=${encodeURIComponent(product.name)}`}>
                  Book Live Demo
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href={`/request-quote?service=${encodeURIComponent(product.name)}`}>
                  Request Pricing &amp; Brochure
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-surface-border bg-surface-light py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold text-ink-heading mb-6">Related Products</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/products/${r.slug}`}
                  className="enterprise-card enterprise-card-hover p-6"
                >
                  <Badge variant="purple">{r.category}</Badge>
                  <h3 className="mt-3 font-heading text-lg font-bold text-ink-heading">{r.name}</h3>
                  <p className="mt-2 text-sm text-ink-body line-clamp-2">{r.overview}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2, Cloud, Layers, Monitor, Plug } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HomeFaqAccordion } from '@/components/website/HomeSections';
import { getPublishedProducts } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getPublishedProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: product.name,
    description: product.overview,
    alternates: { canonical: `/products/${product.slug}` },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await getPublishedProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const related = products.filter(
    (p) => p.slug !== product.slug && (product.relatedSlugs.includes(p.slug) || p.category === product.category)
  ).slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web, Cloud',
    description: product.overview,
    provider: { '@type': 'Organization', name: BRAND.name, url: BRAND.website },
    url: `${BRAND.website}/products/${product.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageBanner
        eyebrow={`${product.shortName} • ${product.category}`}
        title={product.name}
        description={product.overview}
        breadcrumbs={[{ label: 'Products', href: '/products' }, { label: product.name }]}
      >
        <Button asChild variant="brand">
          <Link href={`/request-demo?product=${encodeURIComponent(product.name)}`}>
            Request Product Demo <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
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
              <h2 className="font-heading text-2xl font-bold text-ink-heading">Product Overview</h2>
              <p className="mt-3 text-base leading-relaxed text-ink-body">{product.description}</p>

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
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">Core Modules</h2>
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

            {/* FAQs */}
            {product.faqs.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">Product FAQ</h2>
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

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-3">
              <h3 className="font-heading text-lg font-bold">Evaluate {product.shortName}</h3>
              <p className="text-sm text-slate-300">
                Schedule a guided walkthrough tailored to your team&apos;s workflows or request pricing.
              </p>
              <Button asChild variant="brand" className="w-full">
                <Link href={`/request-demo?product=${encodeURIComponent(product.name)}`}>
                  Book Live Demo
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white">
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
                <Link key={r.slug} href={`/products/${r.slug}`} className="enterprise-card enterprise-card-hover p-6">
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

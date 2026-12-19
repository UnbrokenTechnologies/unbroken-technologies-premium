import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe2,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HomeFaqAccordion } from '@/components/website/HomeSections';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { sanitizeCmsHtml } from '@/lib/security/sanitize';
import { BRAND } from '@/config/brand';
import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';
import {
  getPublishedIndustries,
  getPublishedProducts,
  getPublishedServices,
} from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLocalBusinessSeoJsonLd,
  buildServiceJsonLd,
  buildWebPageJsonLd,
} from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const city = VERIFIED_CITY_SLUGS.find((c) => c.slug === slug);
  if (city) {
    return buildPageMetadata({
      path: `/${city.slug}`,
      title: city.title,
      description: city.description,
      keywords: [
        city.primaryKeyword,
        city.title,
        `Software Company in ${city.city}`,
        `ERP CRM Development ${city.city}`,
        `Website Development ${city.city}`,
        `Mobile App Development ${city.city}`,
        ...city.localAreas,
      ],
    });
  }
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from('pages')
      .select('title, hero_description')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (data) {
      return buildPageMetadata({
        path: `/${slug}`,
        title: data.title,
        description: data.hero_description || `${data.title} — Unbroken Technologies`,
      });
    }
  }
  return { title: 'Page Not Found' };
}

export default async function DynamicCmsOrCityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let title = '';
  let eyebrow = 'Unbroken Technologies';
  let description = '';
  let contentHtml = '';
  let hasCmsOverride = false;

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from('pages')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (data) {
      hasCmsOverride = true;
      title = data.hero_heading || data.title;
      eyebrow = data.hero_eyebrow || eyebrow;
      description = data.hero_description || '';
      contentHtml = data.content_html || '';
    }
  }

  const city = VERIFIED_CITY_SLUGS.find((c) => c.slug === slug);

  if (!title) {
    if (!city) notFound();
    title = city.title;
    eyebrow = `${city.city} • ${city.region} • Software Engineering`;
    description = city.description;
  }

  const [services, products, industries] = await Promise.all([
    getPublishedServices(),
    getPublishedProducts(),
    getPublishedIndustries(),
  ]);

  const otherCities = VERIFIED_CITY_SLUGS.filter((c) => c.slug !== slug);
  const cityIndustries = city
    ? industries.filter((ind) => city.recommendedIndustries.includes(ind.slug))
    : [];

  const structuredData = city
    ? [
        buildLocalBusinessSeoJsonLd({
          city: city.city,
          region: city.region,
          title,
          description,
          path: `/${slug}`,
          areasServed: city.localAreas,
        }),
        buildServiceJsonLd({
          title,
          description,
          category: 'Software Development & Enterprise Solutions',
          slug,
          features: city.localBusinessNeeds,
        }),
        buildFaqJsonLd(city.faqs),
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: title, path: `/${slug}` },
        ]),
      ]
    : [
        buildWebPageJsonLd({
          name: title,
          description: description || `${title} — Unbroken Technologies`,
          path: `/${slug}`,
        }),
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: title, path: `/${slug}` },
        ]),
      ];

  return (
    <>
      <JsonLd data={structuredData} />

      <PageBanner
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumbs={[{ label: title }]}
      >
        <Button asChild variant="brand">
          <Link href="/request-quote">
            Request a Proposal <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          <Link href="/book-consultation">Book Consultation</Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-12">
            {hasCmsOverride && contentHtml && (
              <div className="enterprise-card p-8">
                <div
                  className="prose prose-slate max-w-none prose-headings:font-heading prose-headings:text-ink-heading"
                  dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(contentHtml) }}
                />
              </div>
            )}

            {city && (
              <>
                {/* Local SEO Intro */}
                <div className="space-y-4">
                  <h2 className="font-heading text-2xl font-bold text-ink-heading sm:text-3xl">
                    Custom Software, ERP, CRM &amp; Web Engineering in {city.city}
                  </h2>
                  {city.introParagraphs.map((paragraph, i) => (
                    <p key={i} className="text-base leading-relaxed text-ink-body">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Business Needs Solved */}
                <div>
                  <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                    Key Business Needs We Solve Across {city.city}
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {city.localBusinessNeeds.map((need) => (
                      <div key={need} className="enterprise-card p-4 flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-cyan mt-0.5" />
                        <span className="text-sm font-medium text-ink-heading">{need}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Services Available */}
                <div>
                  <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                    Software Services Available for {city.city} Businesses
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {services.slice(0, 6).map((srv) => (
                      <Link
                        key={srv.slug}
                        href={`/services/${srv.slug}`}
                        className="group enterprise-card enterprise-card-hover p-5 flex flex-col justify-between"
                      >
                        <div>
                          <Badge variant="brand">{srv.category}</Badge>
                          <h3 className="mt-2.5 font-heading text-base font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                            {srv.title} in {city.city}
                          </h3>
                          <p className="mt-1.5 text-xs text-ink-body leading-relaxed line-clamp-2">
                            {srv.tagline || srv.description}
                          </p>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-royal">
                          Explore {srv.shortTitle} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Enterprise Products */}
                <div>
                  <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                    Enterprise Software Suites Ready for {city.city}
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {products.slice(0, 6).map((prod) => (
                      <Link
                        key={prod.slug}
                        href={`/products/${prod.slug}`}
                        className="group enterprise-card enterprise-card-hover p-5 flex items-start gap-3"
                      >
                        <Layers className="h-5 w-5 shrink-0 text-brand-purple mt-0.5" />
                        <div>
                          <h3 className="font-heading text-sm font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                            {prod.name}
                          </h3>
                          <p className="mt-1 text-xs text-ink-body line-clamp-2">{prod.overview}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Service Areas & Hubs */}
                <div className="enterprise-card p-7 bg-surface-light space-y-4">
                  <div className="flex items-center gap-2 font-heading text-lg font-bold text-ink-heading">
                    <Globe2 className="h-5 w-5 text-brand-cyan" />
                    Commercial Corridors &amp; Locations Served Around {city.city}
                  </div>
                  <p className="text-sm text-ink-body leading-relaxed">
                    Whether your team operates locally in {city.city} or across multiple branches in{' '}
                    {city.region}, we provide structured discovery, cloud deployment, and dedicated
                    support across:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {city.localAreas.map((area) => (
                      <Badge key={area} variant="outline" className="bg-white py-1 px-3">
                        <MapPin className="h-3 w-3 mr-1 text-brand-cyan" /> {area}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Why Partner With Unbroken Technologies */}
                <div className="enterprise-card p-7 flex items-start gap-4">
                  <ShieldCheck className="h-6 w-6 shrink-0 text-brand-royal mt-0.5" />
                  <div className="space-y-2">
                    <h2 className="font-heading text-xl font-bold text-ink-heading">
                      Why Organizations in {city.city} Choose {BRAND.name}
                    </h2>
                    <p className="text-sm text-ink-body leading-relaxed">
                      Founded in {BRAND.foundedYear} in West Bengal, we combine enterprise architecture
                      standards—role-based access control, decimal-safe INR billing, A4 PDF generation,
                      and automated backups—with transparent milestone quotes (50% advance, 30%
                      second milestone, 20% final delivery, adjustable per project) and direct access to
                      our engineering leadership.
                    </p>
                  </div>
                </div>

                {/* City FAQs */}
                {city.faqs.length > 0 && (
                  <div>
                    <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">
                      Frequently Asked Questions — {city.city}
                    </h2>
                    <HomeFaqAccordion faqs={city.faqs} />
                  </div>
                )}
              </>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="enterprise-card p-6 bg-surface-light">
              <h3 className="font-heading text-lg font-bold text-ink-heading mb-3">
                Core Services Available
              </h3>
              <ul className="space-y-2 text-sm">
                {services.slice(0, 8).map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="text-brand-royal hover:underline">
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {cityIndustries.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Key Industries in {city?.city}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {cityIndustries.map((ind) => (
                    <Link
                      key={ind.slug}
                      href={`/industries/${ind.slug}`}
                      className="rounded-lg border border-surface-border bg-surface-light px-3 py-1.5 text-xs font-medium text-ink-heading hover:border-brand-cyan hover:text-brand-royal transition-colors"
                    >
                      {ind.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="enterprise-card p-6 space-y-3">
              <h3 className="font-heading text-base font-bold text-ink-heading">
                West Bengal Offices &amp; Contact
              </h3>
              <div className="space-y-2.5 text-xs text-ink-body leading-relaxed">
                <div className="flex items-start gap-2">
                  <Building2 className="h-4 w-4 text-brand-cyan shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-ink-heading">Corporate Office:</span>{' '}
                    {BRAND.corporateOffice}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-brand-purple shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-ink-heading">Registered Office:</span>{' '}
                    {BRAND.registeredAddress}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-brand-royal shrink-0" />
                  <a
                    href={`tel:${BRAND.phone.replace(/\s+/g, '')}`}
                    className="font-semibold text-brand-royal hover:underline"
                  >
                    {BRAND.phone}
                  </a>
                </div>
              </div>
            </div>

            {otherCities.length > 0 && (
              <div className="enterprise-card p-6 space-y-3">
                <h3 className="font-heading text-base font-bold text-ink-heading">
                  Other Regional Locations
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {otherCities.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/${c.slug}`} className="text-brand-royal hover:underline">
                        {c.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl bg-navy-deep p-6 text-white space-y-3">
              <h3 className="font-heading text-lg font-bold">
                Start Your {city ? city.city : 'Software'} Project
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Share your business goals and receive a clear quotation and architecture plan.
              </p>
              <Button asChild variant="brand" className="w-full">
                <Link href="/request-quote">
                  Request Quotation <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/contact">Contact Team</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

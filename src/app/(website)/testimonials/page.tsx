import { SITE_URL } from '@/config/public-url';
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  ExternalLink,
  MapPin,
  MessageSquarePlus,
  Quote,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTestimonialsWithGmb } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

function GoogleGIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/testimonials',
    title: 'Client Testimonials & Google Reviews',
    description:
      'Verified Google Business Profile reviews and client testimonials for Unbroken Technologies software development, ERP, CRM, and web solutions.',
    keywords: [
      'Unbroken Technologies Reviews',
      'Unbroken Technologies Google Reviews',
      'Client Testimonials Software Company Kolkata',
      'Verified Client Feedback',
    ],
  });
}

export default async function TestimonialsPage() {
  const { gmb, testimonials } = await getTestimonialsWithGmb();

  const jsonLdItems: object[] = [
    buildWebPageJsonLd({
      name: 'Client Testimonials & Google Reviews — Unbroken Technologies',
      description:
        'Verified Google Business Profile reviews and client testimonials for Unbroken Technologies.',
      path: '/testimonials',
      type: 'CollectionPage',
    }),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Testimonials', path: '/testimonials' },
    ]),
  ];

  // Emit AggregateRating schema strictly from published GMB/verified review records
  if (gmb.averageRating !== null && gmb.totalReviews > 0) {
    jsonLdItems.push({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: BRAND.name,
      url: SITE_URL,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: gmb.averageRating,
        reviewCount: gmb.totalReviews,
        bestRating: 5,
        worstRating: 1,
      },
    });
  }

  return (
    <>
      <JsonLd data={jsonLdItems} />

      <PageBanner
        eyebrow="Google Business Profile & Client Feedback"
        title="Verified Client Testimonials"
        description="Authentic reviews curated from our Google Business Profile data and verified client engagements."
        breadcrumbs={[{ label: 'Testimonials' }]}
      >
        <Button asChild variant="brand">
          <a href={gmb.writeReviewUrl} target="_blank" rel="noopener noreferrer">
            <MessageSquarePlus className="h-4 w-4" /> Write a Google Review
          </a>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          <a href={gmb.mapsUrl} target="_blank" rel="noopener noreferrer">
            View GMB Profile <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Google Business Profile Summary Banner */}
          <div className="enterprise-card bg-surface-light/80 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-surface-border bg-white shadow-xs">
                <GoogleGIcon className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-heading text-xl font-bold text-ink-heading">
                    {gmb.businessName} — Google Business Profile
                  </h2>
                  <Badge variant="success" className="gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified Listing
                  </Badge>
                </div>

                {gmb.averageRating !== null && gmb.totalReviews > 0 ? (
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="font-heading text-lg font-extrabold text-ink-heading">
                      {gmb.averageRating.toFixed(1)}
                    </span>
                    <div className="flex gap-0.5" aria-label={`${gmb.averageRating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.round(gmb.averageRating || 0)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-ink-body">
                      Based on <strong>{gmb.totalReviews}</strong> verified reviews
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-ink-body flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-brand-cyan shrink-0" />
                    <span>{gmb.locationLabel}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="outline">
                <a href={gmb.mapsUrl} target="_blank" rel="noopener noreferrer">
                  See Listing on Google Maps <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="brand">
                <a href={gmb.writeReviewUrl} target="_blank" rel="noopener noreferrer">
                  Leave a Review <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>

          {/* Testimonials Grid or Authentic Empty State */}
          {testimonials.length === 0 ? (
            <div className="enterprise-card p-10 text-center space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-light border border-surface-border">
                <GoogleGIcon className="h-7 w-7" />
              </div>
              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-bold text-ink-heading">
                  Verified Client &amp; GMB Reviews
                </h3>
                <p className="mx-auto max-w-2xl text-sm leading-relaxed text-ink-body">
                  In accordance with our strict accuracy policy, we publish only verified reviews
                  from your Google Business Profile and approved client feedback stored in our CMS.
                  Explore our verified client portfolio or visit our Google Maps listing below.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Button asChild variant="brand">
                  <a href={gmb.mapsUrl} target="_blank" rel="noopener noreferrer">
                    View Google Maps Profile <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/portfolio">
                    Explore Delivered Portfolio <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => {
                const initials = t.author_name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || '')
                  .join('');

                return (
                  <article
                    key={t.id}
                    className="enterprise-card enterprise-card-hover p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex gap-0.5" aria-label={`${t.rating || 5} out of 5 stars`}>
                          {Array.from({ length: t.rating || 5 }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        {t.source === 'gmb' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-light px-2.5 py-1 text-[11px] font-semibold text-ink-heading">
                            <GoogleGIcon className="h-3.5 w-3.5" />
                            <span>Google Review</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-brand-cyan/30 bg-brand-cyan/10 px-2.5 py-1 text-[11px] font-semibold text-brand-royal">
                            <Quote className="h-3 w-3" /> Verified Client
                          </span>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed text-ink-body">&ldquo;{t.quote}&rdquo;</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {t.avatar_url ? (
                          <img
                            src={t.avatar_url}
                            alt={t.author_name}
                            width={38}
                            height={38}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover border border-surface-border shrink-0"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-deep text-xs font-bold text-white">
                            {initials || 'UT'}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-heading text-sm font-bold text-ink-heading truncate">
                            {t.author_name}
                          </div>
                          <div className="text-xs text-ink-body truncate">
                            {t.relative_time ||
                              [t.author_role, t.company_name].filter(Boolean).join(', ')}
                          </div>
                        </div>
                      </div>

                      {t.review_url && (
                        <a
                          href={t.review_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View review by ${t.author_name} on Google`}
                          className="text-ink-body/60 hover:text-brand-royal transition-colors shrink-0"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

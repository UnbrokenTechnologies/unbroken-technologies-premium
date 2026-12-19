import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Quote, Star } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Button } from '@/components/ui/button';
import { getPublishedTestimonials } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/testimonials',
    title: 'Testimonials',
    description: 'Verified client testimonials and feedback for Unbroken Technologies.',
    keywords: ['Client Testimonials', 'Unbroken Technologies Reviews', 'Verified Client Feedback'],
  });
}

export default async function TestimonialsPage() {
  const testimonials = await getPublishedTestimonials();

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Verified Client Testimonials — Unbroken Technologies',
            description: 'Verified client testimonials and feedback for Unbroken Technologies.',
            path: '/testimonials',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Testimonials', path: '/testimonials' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Client Partnerships"
        title="Verified Client Testimonials"
        description="We publish only verified client feedback approved through our administration system."
        breadcrumbs={[{ label: 'Testimonials' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          {testimonials.length === 0 ? (
            <div className="enterprise-card p-10 text-center space-y-4">
              <Quote className="mx-auto h-10 w-10 text-brand-cyan" />
              <h2 className="font-heading text-2xl font-bold text-ink-heading">
                Verified Client Reviews Coming Soon
              </h2>
              <p className="mx-auto max-w-xl text-sm text-ink-body">
                In accordance with our strict accuracy policy, we display only verified testimonials
                published by our clients in the CMS. Explore our delivered client portfolio in the
                meantime.
              </p>
              <Button asChild variant="brand">
                <Link href="/portfolio">Explore Delivered Portfolio</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div key={t.id} className="enterprise-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-ink-body">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-surface-border">
                    <div className="font-heading text-sm font-bold text-ink-heading">{t.author_name}</div>
                    <div className="text-xs text-ink-body">
                      {[t.author_role, t.company_name].filter(Boolean).join(', ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

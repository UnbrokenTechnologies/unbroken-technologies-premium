import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Button } from '@/components/ui/button';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { sanitizeCmsHtml } from '@/lib/security/sanitize';
import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';
import { getPublishedServices } from '@/lib/cms/queries';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const city = VERIFIED_CITY_SLUGS.find((c) => c.slug === slug);
  if (city) {
    return {
      title: city.title,
      description: city.description,
      alternates: { canonical: `/${city.slug}` },
    };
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
      return {
        title: data.title,
        description: data.hero_description || undefined,
        alternates: { canonical: `/${slug}` },
      };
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

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from('pages')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (data) {
      title = data.hero_heading || data.title;
      eyebrow = data.hero_eyebrow || eyebrow;
      description = data.hero_description || '';
      contentHtml = data.content_html || '';
    }
  }

  if (!title) {
    const city = VERIFIED_CITY_SLUGS.find((c) => c.slug === slug);
    if (!city) notFound();
    title = city.title;
    eyebrow = `${city.city} • Software Engineering`;
    description = city.description;
    contentHtml = `<h2>Custom Software, ERP &amp; Web Development in ${city.city}</h2><p>${city.description}</p><p>Unbroken Technologies supports organizations across ${city.city} and West Bengal with custom business software, ERP, CRM, HRMS, responsive websites, and mobile apps.</p>`;
  }

  const services = await getPublishedServices();

  return (
    <>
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
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 enterprise-card p-8">
            <div
              className="prose prose-slate max-w-none prose-headings:font-heading prose-headings:text-ink-heading"
              dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(contentHtml) }}
            />
          </div>
          <aside className="lg:col-span-4 space-y-4">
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
          </aside>
        </div>
      </section>
    </>
  );
}

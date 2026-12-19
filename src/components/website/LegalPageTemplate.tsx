import React from 'react';
import { PageBanner } from '@/components/website/PageBanner';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { sanitizeCmsHtml } from '@/lib/security/sanitize';
import { BRAND } from '@/config/brand';

export async function LegalPageTemplate({
  slug,
  fallbackTitle,
  fallbackDescription,
  fallbackHtml,
}: {
  slug: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackHtml: string;
}) {
  let title = fallbackTitle;
  let description = fallbackDescription;
  let contentHtml = fallbackHtml;

  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('pages')
        .select('title, hero_description, content_html')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      if (data) {
        title = data.title || title;
        description = data.hero_description || description;
        contentHtml = data.content_html || contentHtml;
      }
    }
  } catch {
    // use fallback
  }

  return (
    <>
      <PageBanner
        eyebrow="Legal & Governance"
        title={title}
        description={description}
        breadcrumbs={[{ label: title }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 enterprise-card p-8 sm:p-12">
          <div
            className="prose prose-slate max-w-none prose-headings:font-heading prose-headings:text-ink-heading prose-a:text-brand-royal"
            dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(contentHtml) }}
          />
          <p className="mt-8 pt-6 border-t border-surface-border text-xs text-ink-body">
            For legal or compliance enquiries, contact {BRAND.name} at{' '}
            <a href={`mailto:${BRAND.email}`} className="text-brand-royal underline">
              {BRAND.email}
            </a>.
          </p>
        </div>
      </section>
    </>
  );
}

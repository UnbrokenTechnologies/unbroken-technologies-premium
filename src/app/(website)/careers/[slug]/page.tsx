import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, CheckCircle2, MapPin } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { JobApplicationForm } from '@/components/website/JobApplicationForm';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildJobPostingJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data: job } = await supabase
      .from('job_openings')
      .select('title, summary, department_name, location, employment_type')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle();
    if (job) {
      return buildPageMetadata({
        path: `/careers/${slug}`,
        title: `${job.title} — Careers`,
        description: job.summary || `Apply for ${job.title} at Unbroken Technologies.`,
        keywords: [job.title, job.department_name, job.location, job.employment_type, 'IT Jobs Kolkata'],
      });
    }
  }
  return buildPageMetadata({
    path: `/careers/${slug}`,
    title: 'Job Details',
    description: 'Role details and application form for Unbroken Technologies.',
  });
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const { data: job } = await supabase
    .from('job_openings')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (!job) notFound();

  return (
    <>
      <JsonLd
        data={[
          buildJobPostingJsonLd({
            title: job.title,
            description: job.summary,
            slug,
            department: job.department_name,
            location: job.location,
            employmentType: job.employment_type,
            datePosted: job.created_at ? String(job.created_at).slice(0, 10) : undefined,
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
            { name: job.title, path: `/careers/${slug}` },
          ]),
        ]}
      />
      <PageBanner
        eyebrow={job.department_name}
        title={job.title}
        description={job.summary}
        breadcrumbs={[{ label: 'Careers', href: '/careers' }, { label: job.title }]}
      >
        <div className="flex flex-wrap gap-3 text-xs text-slate-200">
          <Badge variant="brand">{job.employment_type}</Badge>
          {job.experience_range && <Badge variant="outline" className="border-white/25 text-white">{job.experience_range}</Badge>}
          {job.salary_range && <Badge variant="outline" className="border-white/25 text-white">{job.salary_range}</Badge>}
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-brand-cyan" /> {job.location}
          </span>
        </div>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-8">
            {Array.isArray(job.responsibilities) && job.responsibilities.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">Responsibilities</h2>
                <ul className="space-y-2.5">
                  {(job.responsibilities as string[]).map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-ink-body">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {Array.isArray(job.requirements) && job.requirements.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">Requirements</h2>
                <ul className="space-y-2.5">
                  {(job.requirements as string[]).map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-ink-body">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-purple mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {Array.isArray(job.benefits) && job.benefits.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-ink-heading mb-4">Benefits &amp; Perks</h2>
                <ul className="space-y-2.5">
                  {(job.benefits as string[]).map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-ink-body">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link href="/careers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-royal hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to Careers
            </Link>
          </div>
          <div className="lg:col-span-5">
            <div className="enterprise-card p-7">
              <h2 className="font-heading text-xl font-bold text-ink-heading mb-4">Apply for this Role</h2>
              <JobApplicationForm jobId={job.id} jobTitle={job.title} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

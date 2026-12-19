import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Briefcase, MapPin } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Explore open engineering, design, and business roles at Unbroken Technologies in Kolkata and hybrid locations.',
  alternates: { canonical: '/careers' },
};

export default async function CareersPage() {
  let jobs: Array<{
    slug: string;
    title: string;
    department_name: string;
    location: string;
    employment_type: string;
    summary: string;
  }> = [];

  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('job_openings')
        .select('slug, title, department_name, location, employment_type, summary')
        .eq('is_published', true)
        .eq('status', 'open')
        .order('created_at', { ascending: false });
      jobs = data || [];
    }
  } catch {
    jobs = [];
  }

  return (
    <>
      <PageBanner
        eyebrow="Join Our Team"
        title="Careers at Unbroken Technologies"
        description="Build meaningful enterprise software alongside engineers, designers, and problem-solvers in Kolkata and hybrid teams."
        breadcrumbs={[{ label: 'Careers' }]}
      />

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {jobs.length === 0 ? (
            <div className="enterprise-card p-10 text-center space-y-4">
              <Briefcase className="mx-auto h-10 w-10 text-brand-cyan" />
              <h2 className="font-heading text-2xl font-bold text-ink-heading">
                No Published Openings Right Now
              </h2>
              <p className="mx-auto max-w-xl text-sm text-ink-body">
                We periodically publish engineering, QA, UI/UX, and business analyst openings via our
                HR portal. You may still introduce yourself via our contact channel.
              </p>
              <Button asChild variant="brand">
                <Link href="/contact">Get in Touch</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <Link
                  key={job.slug}
                  href={`/careers/${job.slug}`}
                  className="enterprise-card enterprise-card-hover p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge variant="brand">{job.department_name}</Badge>
                      <Badge variant="outline">{job.employment_type}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-ink-body">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </span>
                    </div>
                    <h2 className="font-heading text-xl font-bold text-ink-heading">{job.title}</h2>
                    <p className="mt-1 text-sm text-ink-body">{job.summary}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-royal shrink-0">
                    View Role <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

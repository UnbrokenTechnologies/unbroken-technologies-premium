import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  Briefcase,
  Code2,
  Compass,
  Layers,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HomeFaqAccordion } from '@/components/website/HomeSections';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebPageJsonLd,
} from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/careers',
    title: 'Careers',
    description:
      'Explore open engineering, design, and business roles at Unbroken Technologies in Kolkata, Medinipur(W), and hybrid teams.',
    keywords: [
      'IT Careers Kolkata',
      'Software Engineer Jobs West Bengal',
      'Next.js Developer Jobs India',
      'Unbroken Technologies Careers',
    ],
  });
}

const CULTURE_PILLARS = [
  {
    icon: Code2,
    title: 'Real Enterprise Product Ownership',
    description:
      'Build lasting systems—ERP, CRM, invoicing engines, customer portals, and mobile apps—used daily by real teams.',
  },
  {
    icon: Layers,
    title: 'Modern Type-Safe Engineering Stack',
    description:
      'Ship production platforms using Next.js App Router, React, TypeScript, Tailwind CSS, PostgreSQL, Supabase, and Flutter.',
  },
  {
    icon: MapPin,
    title: 'Kolkata & Medinipur(W) Presence',
    description:
      'Work from our Salt Lake City Corporate Office or Medinipur(W) headquarters with role-appropriate hybrid flexibility.',
  },
  {
    icon: ShieldCheck,
    title: 'Craft, Testing & Clear Architecture',
    description:
      'Focus on readable code, automated tests, decimal-safe logic, and direct collaboration with engineering leadership.',
  },
];

const TEAMS = [
  {
    name: 'Software & Full-Stack Engineering',
    focus: 'Next.js, React, TypeScript, Node.js, PostgreSQL & REST APIs',
  },
  {
    name: 'Mobile Engineering',
    focus: 'Flutter, React Native, Android & iOS companion business apps',
  },
  {
    name: 'UI/UX & Product Design',
    focus: 'Enterprise design systems, Figma prototyping & accessibility',
  },
  {
    name: 'QA, Solutions & Growth',
    focus: 'Financial test verification, onboarding, SEO & client consulting',
  },
];

const HIRING_PROCESS = [
  {
    step: '01',
    title: 'Application & Portfolio Review',
    detail: 'We review your practical projects, production experience, GitHub/design portfolio, and role fit.',
  },
  {
    step: '02',
    title: 'Introductory Discussion',
    detail: 'A focused 25-minute conversation covering your background, interests, and team expectations.',
  },
  {
    step: '03',
    title: 'Technical & Practical Evaluation',
    detail: 'Role-relevant architecture walkthrough, problem-solving exercise, or UI/code review.',
  },
  {
    step: '04',
    title: 'Offer & Structured Onboarding',
    detail: 'Clear role responsibilities, documentation walkthrough, and collaborative project kickoff.',
  },
];

const CAREERS_FAQS = [
  {
    question: 'Where are Unbroken Technologies roles based?',
    answer: `On-site and hybrid roles collaborate from our Corporate Office (${BRAND.corporateOffice}) and Registered Office (${BRAND.registeredAddress}), depending on team needs.`,
  },
  {
    question: 'What technology stack do engineering teams primarily work with?',
    answer:
      'Our core stack includes Next.js (App Router), React, TypeScript, Tailwind CSS, Node.js, PostgreSQL, Supabase, React PDF, and Flutter / React Native.',
  },
  {
    question: 'Can I share my resume even if no specific opening matches right now?',
    answer: `Yes. You can introduce yourself through our Contact page or send your resume and portfolio links to ${BRAND.email}.`,
  },
];

export default async function CareersPage() {
  let jobs: Array<{
    slug: string;
    title: string;
    department_name: string;
    location: string;
    employment_type: string;
    experience_range: string | null;
    salary_range: string | null;
    summary: string;
  }> = [];

  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from('job_openings')
        .select('slug, title, department_name, location, employment_type, experience_range, salary_range, summary')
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
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Careers at Unbroken Technologies',
            description:
              'Explore open engineering, design, and business roles at Unbroken Technologies in Kolkata and hybrid locations.',
            path: '/careers',
            type: 'CollectionPage',
          }),
          buildFaqJsonLd(CAREERS_FAQS),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Careers', path: '/careers' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Join Our Team"
        title="Careers at Unbroken Technologies"
        description="Build meaningful enterprise software alongside engineers, designers, and problem-solvers across Kolkata, Medinipur(W), and hybrid teams."
        breadcrumbs={[{ label: 'Careers' }]}
      >
        <Button asChild variant="brand">
          <a href="#open-positions">
            View Open Positions <ArrowRight className="h-4 w-4" />
          </a>
        </Button>
        <Button
          asChild
          variant="outline"
          className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          <Link href="/contact">Introduce Yourself</Link>
        </Button>
      </PageBanner>

      {/* Culture & Pillars */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <Badge variant="brand">
              <Sparkles className="h-3.5 w-3.5 mr-1" /> Engineering Culture
            </Badge>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
              Why Build Your Career With Us
            </h2>
            <p className="mt-3 text-base text-ink-body leading-relaxed">
              Since {BRAND.foundedYear}, we have prioritized clean systems, pragmatic engineering, and
              long-term client partnerships over short-lived agency churn.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CULTURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="enterprise-card enterprise-card-hover p-6 space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cyan/10 text-brand-royal">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-ink-heading">{pillar.title}</h3>
                  <p className="text-sm text-ink-body leading-relaxed">{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section id="open-positions" className="border-y border-surface-border bg-surface-light py-16 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <Badge variant="purple">Current Opportunities</Badge>
              <h2 className="mt-2 font-heading text-3xl font-extrabold text-ink-heading">
                Open Positions ({jobs.length})
              </h2>
            </div>
            <p className="text-xs text-ink-body">
              Published directly from Unbroken Technologies HR Portal
            </p>
          </div>

          {jobs.length === 0 ? (
            <div className="enterprise-card bg-white p-8 sm:p-10 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-cyan/10 text-brand-royal">
                  <Briefcase className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-heading text-2xl font-bold text-ink-heading">
                    No Published Openings Right Now
                  </h3>
                  <p className="text-sm text-ink-body leading-relaxed max-w-2xl">
                    New roles in Software Engineering, Mobile App Development, UI/UX Design, QA, and
                    Business Solutions appear here as soon as our HR team publishes them. Strong
                    engineers and designers are always welcome to share their work with us.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-surface-border">
                <Button asChild variant="brand">
                  <Link href="/contact">
                    Send General Application / Portfolio <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <a href={`mailto:${BRAND.email}?subject=${encodeURIComponent('Career Enquiry — Unbroken Technologies')}`}>
                    <Mail className="h-4 w-4" /> Email {BRAND.email}
                  </a>
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <Link
                  key={job.slug}
                  href={`/careers/${job.slug}`}
                  className="enterprise-card enterprise-card-hover bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge variant="brand">{job.department_name}</Badge>
                      <Badge variant="outline">{job.employment_type}</Badge>
                      {job.experience_range && (
                        <Badge variant="outline">{job.experience_range}</Badge>
                      )}
                      {job.salary_range && (
                        <Badge variant="outline">{job.salary_range}</Badge>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-ink-body">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-ink-heading">{job.title}</h3>
                    <p className="mt-1 text-sm text-ink-body">{job.summary}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-royal shrink-0">
                    View Role &amp; Apply <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Teams & Hiring Process */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <Badge variant="brand">
              <Users className="h-3.5 w-3.5 mr-1" /> Our Disciplines
            </Badge>
            <h2 className="font-heading text-3xl font-extrabold text-ink-heading">
              Teams Across Unbroken Technologies
            </h2>
            <p className="text-sm text-ink-body leading-relaxed">
              Every project brings together product thinking, relational data modeling, modern
              frontend craft, and thorough QA verification.
            </p>
            <div className="space-y-3 pt-2">
              {TEAMS.map((team) => (
                <div key={team.name} className="enterprise-card p-4">
                  <div className="font-heading text-base font-bold text-ink-heading">{team.name}</div>
                  <p className="mt-1 text-xs text-ink-body">{team.focus}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <Badge variant="purple">
              <Compass className="h-3.5 w-3.5 mr-1" /> Transparent Hiring
            </Badge>
            <h2 className="font-heading text-3xl font-extrabold text-ink-heading">
              Our Hiring &amp; Selection Process
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              {HIRING_PROCESS.map((item) => (
                <div key={item.step} className="enterprise-card p-6 space-y-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-deep text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <h3 className="font-heading text-base font-bold text-ink-heading">{item.title}</h3>
                  <p className="text-xs text-ink-body leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Careers FAQ */}
      <section className="border-t border-surface-border bg-surface-light py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge variant="brand">Candidate FAQ</Badge>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading">
              Frequently Asked Questions
            </h2>
          </div>
          <HomeFaqAccordion faqs={CAREERS_FAQS} />
        </div>
      </section>
    </>
  );
}

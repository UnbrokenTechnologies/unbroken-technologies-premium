import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2, Cpu, Layers, ShieldCheck, Zap } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TechStackTabs } from '@/components/website/HomeSections';
import { RevealBlock, RevealItem } from '@/components/website/MotionReveal';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/technologies',
    title: 'Technologies',
    description:
      'Modern software stack: Next.js, React, TypeScript, Node.js, NestJS, Express.js, Python, GraphQL, PostgreSQL, MongoDB, MySQL, Supabase, Redis, Flutter, React Native, AWS, Azure, Docker, and Vercel.',
    keywords: [
      'Next.js Development',
      'React TypeScript',
      'Node.js NestJS Express.js',
      'PostgreSQL MongoDB MySQL Supabase',
      'Python GraphQL Redis',
      'Flutter React Native',
      'AWS Azure Docker Vercel',
    ],
  });
}

const SELECTION_PRINCIPLES = [
  {
    icon: Zap,
    title: 'Performance & Low Latency',
    detail:
      'Server-first rendering, minimal client bundles, Redis caching, and edge CDN routing keep public and admin workflows fast.',
  },
  {
    icon: ShieldCheck,
    title: 'Security & Transactional Safety',
    detail:
      'Strict TypeScript validation, ACID PostgreSQL transactions, Row Level Security (RLS), and RBAC protect financial data.',
  },
  {
    icon: Layers,
    title: 'Maintainability & Open Ecosystem',
    detail:
      'Proven frameworks with clear upgrade paths avoid proprietary vendor lock-in and simplify long-term engineering ownership.',
  },
  {
    icon: Cpu,
    title: 'Seamless Integration Readiness',
    detail:
      'REST APIs, GraphQL, webhooks, and verified payment/analytics SDKs connect cleanly with third-party enterprise tools.',
  },
];

export default function TechnologiesPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Engineering Technology Stack — Unbroken Technologies',
            description:
              'Modern software stack: Next.js, React, TypeScript, Node.js, NestJS, Express.js, Python, GraphQL, PostgreSQL, MongoDB, MySQL, Supabase, Flutter, React Native, AWS, Azure, Docker, and Vercel.',
            path: '/technologies',
            type: 'CollectionPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Technologies', path: '/technologies' },
          ]),
        ]}
      />
      <PageBanner
        animate
        eyebrow="Engineering Stack"
        title="Technologies Powering Our Platforms"
        description="We choose proven, maintainable technologies backed by strong typing, transactional databases, and modern cloud infrastructure."
        breadcrumbs={[{ label: 'Technologies' }]}
      >
        <Button asChild variant="brand">
          <Link href="/request-quote">
            Discuss Your Stack <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </PageBanner>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-16">
          <RevealBlock delay={0.04}>
            <h2 className="sr-only">Technology categories</h2>
            <TechStackTabs />
          </RevealBlock>

          <div className="border-t border-surface-border pt-14">
            <RevealBlock className="max-w-2xl mb-8">
              <Badge variant="brand">Architecture Principles</Badge>
              <h2 className="mt-3 font-heading text-2xl font-extrabold text-ink-heading sm:text-3xl">
                How We Choose Technologies for Each Client System
              </h2>
              <p className="mt-2 text-sm text-ink-body leading-relaxed">
                Every technology choice is evaluated against operational workload, long-term
                maintainability, security boundaries, and total cost of ownership.
              </p>
            </RevealBlock>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {SELECTION_PRINCIPLES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealItem key={item.title} index={idx} stagger={0.07}>
                    <div className="group enterprise-card enterprise-card-hover h-full p-6 space-y-3 transition-colors hover:border-brand-cyan/40">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cyan/10 text-brand-royal transition-all duration-300 group-hover:scale-110 group-hover:bg-brand-cyan/15">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-heading text-base font-bold text-ink-heading transition-colors group-hover:text-brand-royal">
                        {item.title}
                      </h3>
                      <p className="text-xs text-ink-body leading-relaxed">{item.detail}</p>
                    </div>
                  </RevealItem>
                );
              })}
            </div>
          </div>

          <RevealBlock delay={0.08}>
            <div className="relative overflow-hidden rounded-2xl bg-navy-deep p-8 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div
                aria-hidden="true"
                className="animate-hero-orb pointer-events-none absolute -top-20 right-10 h-56 w-56 rounded-full bg-brand-cyan/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                style={{ animationDelay: '2.5s' }}
                className="animate-hero-orb pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-brand-purple/20 blur-3xl"
              />
              <div className="relative space-y-2 max-w-2xl">
                <h2 className="font-heading text-2xl font-bold text-white">
                  Planning an Enterprise Migration or New Build?
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Our architects can audit your existing system, recommend the right database and
                  cloud footprint, and deliver a phased milestone roadmap.
                </p>
                <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-cyan" /> Zero SaaS Lock-in
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-cyan" /> Source &amp; Schema Ownership
                  </span>
                </div>
              </div>
              <div className="relative flex flex-wrap gap-3 shrink-0">
                <Button asChild variant="brand">
                  <Link href="/book-consultation">Book Architecture Review</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/services">Explore Services</Link>
                </Button>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>
    </>
  );
}

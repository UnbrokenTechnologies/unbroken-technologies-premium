import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { HeroTextEntrance } from '@/components/website/MotionReveal';

interface PageBannerProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs?: { label: string; href?: string }[];
  animate?: boolean;
  children?: React.ReactNode;
}

export function PageBanner({
  eyebrow,
  title,
  description,
  breadcrumbs,
  animate = false,
  children,
}: PageBannerProps) {
  const inner = (
    <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <Link href="/" className="hover:text-brand-cyan">Home</Link>
          {breadcrumbs.map((bc, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="h-3.5 w-3.5" />
              {bc.href ? (
                <Link href={bc.href} className="hover:text-brand-cyan">
                  {bc.label}
                </Link>
              ) : (
                <span className="text-slate-200 font-medium">{bc.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-brand-cyan">
        {eyebrow}
      </span>
      <h1 className="mt-3 max-w-4xl font-heading text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
        {description}
      </p>
      {children && <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:flex-wrap">{children}</div>}
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-navy-deep py-16 lg:py-24 text-white">
      <div className="navy-grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
      {animate ? <HeroTextEntrance>{inner}</HeroTextEntrance> : inner}
    </section>
  );
}

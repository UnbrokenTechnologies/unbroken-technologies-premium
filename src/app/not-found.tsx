import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BRAND } from '@/config/brand';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-light px-4 text-center">
      <img
        src={BRAND.logoWebp}
        alt={BRAND.name}
        width={180}
        height={56}
        className="h-11 w-auto object-contain mb-8"
      />
      <div className="max-w-lg rounded-2xl border border-surface-border bg-white p-8 sm:p-10 shadow-enterprise-md">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-cyan/10 text-brand-royal mb-4">
          <Search className="h-6 w-6" />
        </span>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">Error 404</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink-heading">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-ink-body leading-relaxed">
          The page you requested could not be located or may have moved to a new URL.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="brand">
            <Link href="/">
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/html-sitemap">View Sitemap</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

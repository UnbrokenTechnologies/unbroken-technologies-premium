import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { PageBanner } from '@/components/website/PageBanner';
import { Button } from '@/components/ui/button';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/our-story',
    title: 'Our Story',
    description: 'How Unbroken Technologies evolved since 2015 to build enterprise software, ERP, CRM, and digital platforms.',
    keywords: ['Unbroken Technologies Story', 'Company History', 'Software Company West Bengal'],
  });
}

export default function OurStoryPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'Our Story — Unbroken Technologies',
            description: 'How Unbroken Technologies evolved since 2015 to build enterprise software, ERP, CRM, and digital platforms.',
            path: '/our-story',
            type: 'AboutPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'About Us', path: '/about' },
            { name: 'Our Story', path: '/our-story' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Since 2015"
        title="Our Story: From Local Craft to Enterprise Systems"
        description="Founded in Medinipur(W) and expanding to Salt Lake City, Kolkata, Unbroken Technologies has focused on building dependable software that solves operational problems."
        breadcrumbs={[{ label: 'Company', href: '/about' }, { label: 'Our Story' }]}
      />

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="enterprise-card p-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-cyan">2015 — Foundation</span>
            <h2 className="font-heading text-2xl font-bold text-ink-heading">
              Started With Direct Problem-Solving
            </h2>
            <p className="text-base leading-relaxed text-ink-body">
              Unbroken Technologies was established in {BRAND.foundedYear} in West Bengal with a
              practical mandate: help regional businesses move beyond manual paper ledgers and
              generic templates into tailored web applications and business software.
            </p>
          </div>

          <div className="enterprise-card p-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-royal">Growth — Multi-Industry Delivery</span>
            <h2 className="font-heading text-2xl font-bold text-ink-heading">
              Expanding Into Finance, Logistics, Retail &amp; Agribusiness
            </h2>
            <p className="text-base leading-relaxed text-ink-body">
              Over successive engagements—including microfinance operations, export portals, retail
              POS &amp; inventory platforms, logistics tracking portals, and enterprise finance
              dashboards—we formalized reusable ERP, CRM, HRMS, and billing modules.
            </p>
          </div>

          <div className="enterprise-card p-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-purple">Today — Full-Stack Digital Transformation</span>
            <h2 className="font-heading text-2xl font-bold text-ink-heading">
              Serving Businesses From Kolkata &amp; Globally
            </h2>
            <p className="text-base leading-relaxed text-ink-body">
              Operating from our Corporate Office in Salt Lake Sector V ({BRAND.corporateOffice}) and
              Registered Office in Medinipur(W), we combine modern Next.js, PostgreSQL, cloud
              infrastructure, mobile engineering, and practical AI integration.
            </p>
            <div className="pt-3">
              <Button asChild variant="brand">
                <Link href="/contact">
                  Start a Conversation <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

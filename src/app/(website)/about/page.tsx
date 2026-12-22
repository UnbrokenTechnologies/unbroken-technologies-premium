import Image from 'next/image';
import styles from './about.module.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Target, Compass } from 'lucide-react';
import { RevealBlock, RevealItem } from '@/components/website/MotionReveal';
import { Button } from '@/components/ui/button';
import { BRAND } from '@/config/brand';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/about',
    title: 'About Us',
    description:
      'Learn about Unbroken Technologies, an IT services and custom software engineering company founded in 2015 in West Bengal serving businesses worldwide.',
    keywords: ['About Unbroken Technologies', 'IT Services Kolkata', 'Software Engineering Company India'],
  });
}

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'About Unbroken Technologies',
            description:
              'Learn about Unbroken Technologies, an IT services and custom software engineering company founded in 2015 in West Bengal serving businesses worldwide.',
            path: '/about',
            type: 'AboutPage',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'About Us', path: '/about' },
          ]),
        ]}
      />
      <section className={`${styles.hero} relative isolate overflow-hidden`}>
        <div aria-hidden="true" className="navy-grid-bg absolute inset-0 -z-10 opacity-50" />
        <div className="mx-auto grid max-w-[1360px] items-center gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-12 lg:gap-14 lg:py-16">
          <div className={`${styles.copy} lg:col-span-7`}>
            <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-3 text-xs text-slate-300">
              <Link href="/" className="hover:underline">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="text-white">About Us</span>
            </nav>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
              About Unbroken Technologies
            </p>
            <h1 className="mt-4 max-w-2xl font-heading text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl xl:text-6xl">
              Engineering Practical Digital Systems <span className="inline-block text-cyan-300">Since 2015</span>
            </h1>
            <p className="mt-5 max-w-xl leading-7 text-slate-200 sm:text-lg sm:leading-8">
              We partner with startups, SMEs, and enterprises to design and deliver custom software, ERP &amp; CRM suites, web applications, mobile apps, and resilient cloud platforms.
            </p>
            <div className={`${styles.actions} mt-7 flex flex-wrap gap-3`}>
              <Button asChild variant="brand" className="w-full sm:w-auto">
                <Link href="/book-consultation">
                  Schedule a Consultation <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full border-white/30 bg-white/5 text-white hover:bg-white/10 hover:text-white sm:w-auto">
                <Link href="/our-story">Read Our Story</Link>
              </Button>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[490px] px-2 lg:col-span-5 lg:mr-0">
            <div className={styles.portrait}>
              <Image src="/images/about/unbroken-office.webp" alt="Office portrait at Unbroken Technologies"
                width={1536} height={1536} priority fetchPriority="high" quality={73} sizes="(min-width: 1280px) 462px, (min-width: 1024px) 38vw, (min-width: 540px) 462px, 90vw"
                className="block h-auto w-full rounded-[1.3rem] object-contain" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 items-start">
          <RevealBlock className="lg:col-span-7 space-y-5">
            <h2 className="font-heading text-3xl font-extrabold text-ink-heading">
              Built Around Real Business Workflows
            </h2>
            <p className="text-base leading-relaxed text-ink-body">
              Founded in {BRAND.foundedYear}, Unbroken Technologies began with a clear focus: helping
              growing businesses replace disconnected spreadsheets and off-the-shelf limitations
              with reliable, custom-engineered software.
            </p>
            <p className="text-base leading-relaxed text-ink-body">
              Today, from our Corporate Office at {BRAND.corporateOffice} and Registered Office at{' '}
              {BRAND.registeredAddress}, our engineering teams deliver end-to-end digital platforms—from
              multi-department ERP and CRM systems to customer portals, mobile apps, and cloud
              automation.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 pt-4">
              {[
                'Decimal-safe financial and billing architectures',
                'Granular role-based access and auditability',
                'Clean Next.js, TypeScript, and PostgreSQL stacks',
                'Transparent milestone communication and handover',
              ].map((item, index) => (
                <RevealItem key={item} index={index} stagger={0.09}>
                  <div className={`${styles.feature} flex items-start gap-2.5 text-sm font-medium text-ink-heading`}>
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-cyan" />
                    <span>{item}</span>
                  </div>
                </RevealItem>
              ))}
            </div>
          </RevealBlock>

          <div className="lg:col-span-5 space-y-5">
            <RevealItem index={0} stagger={0.1}>
              <div className={`${styles.card} enterprise-card p-6`}>
                <div className="flex items-center gap-2 text-brand-royal font-heading font-bold">
                  <Target className="h-5 w-5" /> Our Mission
                </div>
                <p className="mt-2 text-sm text-ink-body leading-relaxed">
                  To empower businesses with scalable, secure, and user-friendly software solutions
                  that simplify complex operations, improve accountability, and support sustainable
                  digital growth.
                </p>
              </div>
            </RevealItem>
            <RevealItem index={1} stagger={0.1}>
              <div className={`${styles.card} enterprise-card p-6`}>
                <div className="flex items-center gap-2 text-brand-purple font-heading font-bold">
                  <Compass className="h-5 w-5" /> Our Vision
                </div>
                <p className="mt-2 text-sm text-ink-body leading-relaxed">
                  To serve as a long-term, trusted engineering partner recognized for technical rigor,
                  honest scoping, and dependable execution across India and global markets.
                </p>
              </div>
            </RevealItem>
            <RevealItem index={2} stagger={0.1}>
              <div className={`${styles.card} enterprise-card p-6 bg-surface-light`}>
                <div className="flex items-center gap-2 text-ink-heading font-heading font-bold">
                  <MapPin className="h-5 w-5 text-brand-cyan" /> Our Offices
                </div>
                <div className="mt-3 space-y-2 text-sm text-ink-body">
                  <p><strong>Corporate Office:</strong> {BRAND.corporateOffice}</p>
                  <p><strong>Registered Office:</strong> {BRAND.registeredAddress}</p>
                </div>
              </div>
            </RevealItem>
          </div>
        </div>
      </section>

      <section className="border-t border-surface-border bg-surface-light py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Integrity First', desc: 'Honest estimates, verified capabilities, and no fabricated promises.' },
            { icon: Target, title: 'Operational Precision', desc: 'Software validated against real accounting, tax, and workflow rules.' },
            { icon: Compass, title: 'Long-Term Ownership', desc: 'Documented codebases, backups, and maintainable architecture.' },
          ].map((val, index) => (
            <RevealItem key={val.title} index={index} stagger={0.1}>
              <div className={`${styles.card} enterprise-card h-full p-6`}>
                <val.icon className="h-6 w-6 text-brand-cyan" />
                <h3 className="mt-4 font-heading text-lg font-bold text-ink-heading">{val.title}</h3>
                <p className="mt-2 text-sm text-ink-body">{val.desc}</p>
              </div>
            </RevealItem>
          ))}
        </div>
      </section>
    </>
  );
}

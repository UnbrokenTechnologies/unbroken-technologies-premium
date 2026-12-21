import styles from './story.module.css';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronRight, Landmark, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/seo/JsonLd';
import { RevealBlock } from '@/components/website/MotionReveal';
import { BRAND } from '@/config/brand';
import { getPublishedPortfolio } from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';

const description =
  'Follow Unbroken Technologies from our beginnings in Medinipur in 2015 to our Kolkata office and the business software we build for teams across India.';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/our-story',
    title: 'Our Story | From Medinipur to Kolkata',
    description,
    ogImage: '/images/our-story/kolkata.webp',
    keywords: ['Unbroken Technologies Story', 'Company History', 'Software Company West Bengal'],
  });
}

const milestones = [
  {
    label: String(BRAND.foundedYear),
    title: 'Our start in Medinipur',
    text: 'We founded Unbroken Technologies in West Bengal to help local businesses move beyond paper ledgers. Our first step was to understand what people wrote down, who needed that information next and where mistakes crept in.',
  },
  {
    label: 'Growth',
    title: 'Connecting work across teams',
    text: 'A sale changes stock. A payment changes a balance. As we took on projects in retail, logistics and finance, we began linking these steps so teams could work from the same records.',
  },
  {
    label: 'Today',
    title: 'From Kolkata to teams across India',
    text: 'Our corporate office is in Salt Lake, Kolkata, and our registered office remains in Medinipur. We build websites, mobile apps and custom ERP and CRM systems for businesses across India.',
  },
];

const examples = [
  {
    slug: 'bandhu-powering-microfinance-operations-with-comprehensive-solutions',
    icon: Landmark,
    sector: 'Microfinance',
    text: 'A field officer records a collection. The branch can verify it, and the borrower can check their repayment history through a customer portal.',
  },
  {
    slug: 'smart-aquarium-flower-decoration',
    icon: Store,
    sector: 'E-commerce',
    text: 'Customers can browse aquarium designs and floral arrangements, place an order and track it online. The shop manages its catalogue and orders from one admin panel.',
  },
];

export default async function OurStoryPage() {
  const portfolio = await getPublishedPortfolio();
  const stories = examples.flatMap((example) => {
    const project = portfolio.find((item) => item.slug === example.slug);
    return project ? [{ ...example, name: project.clientName }] : [];
  });

  return (
    <>
      <JsonLd data={[
        buildWebPageJsonLd({ name: 'Our Story — Unbroken Technologies', description, path: '/our-story', type: 'AboutPage' }),
        buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
          { name: 'Our Story', path: '/our-story' },
        ]),
      ]} />

      <section className={`${styles.hero} relative isolate overflow-hidden bg-navy-deep text-white`}>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-[52%] md:h-full">
          <Image src="/images/our-story/kolkata.webp" fill priority sizes="100vw"
            className="object-cover object-[72%_center]" alt="" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#071326,transparent_68%)] md:bg-[linear-gradient(90deg,#071326_0%,rgba(7,19,38,0.92)_24%,rgba(7,19,38,0.65)_48%,rgba(7,19,38,0.03)_82%)]" />
        </div>
        <div className="mx-auto max-w-7xl px-5 pb-48 pt-8 sm:px-8 sm:pb-64 md:py-16 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-2 text-xs text-slate-200 lg:mb-16">
            <Link href="/" className="hover:underline">Home</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <Link href="/about" className="hover:underline">About Us</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">Our Story</span>
          </nav>
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
            <span className="h-px w-9 bg-cyan-300" /> Our story
          </p>
          <h1 className="mt-5 font-heading text-[clamp(2.25rem,5.2vw,4.5rem)] font-extrabold leading-[1.09] tracking-[-0.045em] text-white">
            From Medinipur<br />to Kolkata<span className="text-cyan-300">.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-slate-100 md:max-w-[48%] lg:max-w-lg lg:text-lg lg:leading-8">
            Since {BRAND.foundedYear}, we’ve built software around the way people work, from a shopkeeper checking stock to a field officer recording a payment.
          </p>
          <Link href="#journey" className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-white hover:text-cyan-200">
            <span className="rounded-full border border-white/50 p-2.5"><ArrowDown size={16} aria-hidden="true" /></span>
            Explore our journey
          </Link>
        </div>
      </section>

      <section id="journey" className="scroll-mt-20 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:py-24">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-royal">Our journey</p>
            <h2 className="mt-4 max-w-md font-heading text-3xl font-extrabold leading-tight tracking-tight text-ink-heading sm:text-4xl lg:text-[2.75rem]">
              It started with a paper ledger.
            </h2>
            <p className="mt-5 max-w-md leading-7 text-ink-body">
              The question that guided us then still shapes each project today. Where does your team have to enter the same information twice?
            </p>
            <Link href="/about" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-royal hover:underline">
              About Unbroken Technologies <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ol className="lg:col-span-7">
            {milestones.map(({ label, title, text }) => (
              <li key={label} className="relative ml-2 border-l border-blue-200 pb-10 pl-7 last:border-transparent last:pb-0 sm:pl-10">
                <span aria-hidden="true" className="absolute -left-[7px] top-1 h-[13px] w-[13px] rounded-full border-[3px] border-white bg-brand-royal ring-2 ring-blue-200" />
                <p className="text-xs font-bold uppercase leading-5 tracking-[0.14em] text-brand-royal">{label}</p>
                <h3 className="mb-2 mt-1.5 font-heading text-xl font-extrabold text-ink-heading sm:text-2xl">{title}</h3>
                <p className="leading-7 text-ink-body">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {stories.length > 0 && (
        <section className="border-t border-surface-border bg-surface-light">
          <RevealBlock className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-royal">Client stories</p>
                <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">Our software at work</h2>
              </div>
              <Link href="/portfolio" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-royal hover:underline">
                View all projects <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className={stories.length > 1 ? 'grid gap-6 md:grid-cols-2' : ''}>
              {stories.map(({ slug, sector, icon: Icon, name, text }) => (
                <Link key={slug} href={`/projects/${slug}`} className="group flex flex-col rounded-2xl border border-surface-border bg-white p-6 transition-shadow hover:shadow-lg sm:p-9">
                  <div className="flex items-center gap-3 text-sm font-bold text-brand-royal">
                    <span className="rounded-xl bg-blue-50 p-3"><Icon size={22} aria-hidden="true" /></span>{sector}
                  </div>
                  <h3 className="mb-3 mt-6 font-heading text-2xl font-extrabold text-ink-heading">{name}</h3>
                  <p className="mb-7 leading-7 text-ink-body">{text}</p>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-bold text-brand-royal group-hover:underline">
                    Read the case study <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </RevealBlock>
        </section>
      )}

      <section className="relative overflow-hidden bg-navy-deep">
        <div className="navy-grid-bg absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-heading text-3xl font-extrabold text-white sm:text-4xl">What takes up your team’s time?</h2>
            <p className="mt-4 leading-7 text-slate-300">Tell us about one task you’d like to simplify. We’ll work through it with you and suggest a practical first step.</p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Button asChild variant="brand" size="lg">
              <Link href="/book-consultation">Book a consultation <ArrowRight aria-hidden="true" /></Link>
            </Button>
            <Link href="/contact" className="text-sm font-semibold text-white underline underline-offset-4">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}

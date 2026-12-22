import { HomeFaqAccordion } from '@/components/website/HomeFaqAccordion';
import { EnquiryForm } from '@/components/website/EnquiryForm';
import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Layers,
  ShieldCheck,
  Sparkles,
  Headphones,
  Handshake,
  Cpu,
  MessageSquareCode,
  Quote,
  Star,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HeroVisualization } from '@/components/website/HeroVisualization';
import { ClientLogoMarquee } from '@/components/website/ClientLogoMarquee';
import { IndustriesGrid } from '@/components/website/IndustriesGrid';
import {
  HeroTextEntrance,
  RevealBlock,
  RevealItem,
} from '@/components/website/MotionReveal';
import {
  InteractiveProductShowcase,
  TechStackTabs,
} from '@/components/website/HomeSections';
import {
  getPublishedBlogPosts,
  getPublishedClients,
  getPublishedFaqs,
  getPublishedIndustries,
  getPublishedPortfolio,
  getPublishedProducts,
  getPublishedServices,
  getPublishedTestimonials,
} from '@/lib/cms/queries';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildFaqJsonLd, buildWebSiteJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/',
    title: 'Unbroken Technologies',
    absoluteTitle: 'Software Company in West Bengal | Unbroken Technologies',
    description:
      'Unbroken Technologies builds custom software, ERP, CRM, websites and mobile apps for businesses in Kolkata, across West Bengal and throughout India.',
    keywords: [
      'Unbroken Technologies',
      'Software Development Company Kolkata',
      'Custom Software Development India',
      'Enterprise ERP CRM Software',
      'Web Application Development',
    ],
  });
}

const homeLocations = [
  ...VERIFIED_CITY_SLUGS.filter(({ city }) => city !== 'West Bengal'),
  ...VERIFIED_CITY_SLUGS.filter(({ city }) => city === 'West Bengal'),
];

const whyChooseUsPillars = [
  {
    icon: Code2,
    title: 'Custom Software Engineering',
    description: 'Systems designed around your exact operational rules, user roles, and approval flows rather than forcing compromises.',
  },
  {
    icon: Layers,
    title: 'Scalable Architecture',
    description: 'Modular PostgreSQL and Next.js foundations engineered to handle growing teams, data volumes, and integrations.',
  },
  {
    icon: Sparkles,
    title: 'Business-Focused Solutions',
    description: 'Every feature prioritizes measurable operational clarity, reduced manual effort, and cleaner reporting.',
  },
  {
    icon: MessageSquareCode,
    title: 'Transparent Communication',
    description: 'Clear milestone scopes, review builds, and direct collaboration with engineering leadership.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Assurance',
    description: 'Automated testing, decimal-safe financial validation, and strict server-side authorization before release.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Technical Support',
    description: 'Structured post-launch SLA coverage, security patching, backups, and operational documentation.',
  },
  {
    icon: Handshake,
    title: 'Long-Term Technology Partnership',
    description: 'Supporting clients since 2015 as their digital platforms evolve alongside business growth.',
  },
];

const processSteps = [
  { step: '01', title: 'Discovery', desc: 'Map users, workflows, constraints, and business objectives.' },
  { step: '02', title: 'Planning', desc: 'Define architecture, data models, milestones, and acceptance criteria.' },
  { step: '03', title: 'Design', desc: 'Craft intuitive interfaces, design systems, and clickable prototypes.' },
  { step: '04', title: 'Development', desc: 'Iterative full-stack engineering with clean TypeScript and APIs.' },
  { step: '05', title: 'Testing', desc: 'Functional, security, decimal-accuracy, and cross-device validation.' },
  { step: '06', title: 'Deployment', desc: 'Controlled production rollout with zero-downtime verification.' },
  { step: '07', title: 'Support', desc: 'Ongoing monitoring, SLA maintenance, and iterative enhancements.' },
];

export default async function HomePage() {
  const [services, products, industries, portfolio, clients, testimonials, blogPosts, faqs] =
    await Promise.all([
      getPublishedServices(),
      getPublishedProducts(),
      getPublishedIndustries(),
      getPublishedPortfolio(),
      getPublishedClients(),
      getPublishedTestimonials(),
      getPublishedBlogPosts(),
      getPublishedFaqs('home'),
    ]);

  const faqJsonLd = buildFaqJsonLd(faqs);

  return (
    <>
      <JsonLd data={[...buildWebSiteJsonLd(), faqJsonLd]} />

      {/* SECTION 1: HERO */}
      <section className="relative overflow-hidden bg-navy-deep py-20 lg:py-28 text-white">
        <div className="navy-grid-bg absolute inset-0 opacity-70" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="animate-hero-orb absolute -top-32 left-1/3 h-96 w-96 rounded-full home-glow-cyan"
        />
        <div
          aria-hidden="true"
          style={{ animationDelay: '2.5s' }}
          className="animate-hero-orb absolute -bottom-32 right-1/4 h-80 w-80 rounded-full home-glow-purple"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <HeroTextEntrance className="lg:col-span-6 min-w-0 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/30 bg-brand-cyan/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-cyan">
                Kolkata, West Bengal • Serving India
              </div>
              <h1 className="font-heading text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[48px] xl:text-[56px]">
                Custom Software Development for{' '}
                <span className="brand-gradient-text">Businesses Across India</span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Based in Kolkata, West Bengal, we build ERP and CRM systems, websites and mobile
                apps that help teams track sales, manage inventory and automate everyday tasks.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button asChild variant="brand" size="lg">
                  <Link href="#project-enquiry">
                    Get a Project Quote
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link prefetch={false} href="/services">Explore Our Services</Link>
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-cyan" /> Since 2015
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-cyan" /> Dedicated Technical Support
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-brand-cyan" /> Pan-India Service
                </span>
              </div>
            </HeroTextEntrance>

            <div className="lg:col-span-6">
              <HeroVisualization />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: TRUST AND TECHNOLOGY */}
      {clients.length > 0 && (
        <section
          style={{ '--mobile-height': '230px', '--tablet-height': '215px', '--desktop-height': '215px' } as React.CSSProperties}
          className="home-section border-b border-surface-border bg-surface-light py-10">
          <RevealBlock y={14} className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-ink-body">
              Trusted Across Finance, Logistics, Agribusiness &amp; Enterprise Operations
            </p>
            <ClientLogoMarquee clients={clients} />
          </RevealBlock>
        </section>
      )}

      {/* SECTION 3: OUR SERVICES (Bento Showcase) */}
      {services.length > 0 && (
        <section
          style={{ '--mobile-height': '2400px', '--tablet-height': '1300px', '--desktop-height': '760px' } as React.CSSProperties}
          className="home-section bg-surface-light py-20 lg:py-24 border-y border-surface-border">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <Badge variant="brand">Engineering &amp; Consulting</Badge>
                <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
                  Software Development Services
                </h2>
                <p className="mt-3 text-base text-ink-body">
                  Full-lifecycle software delivery spanning web engineering, mobile apps, enterprise
                  ERP/CRM systems, cloud migration, and practical AI automation.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/services">
                  All Services <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </RevealBlock>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {services.slice(0, 8).map((service, idx) => (
                <RevealItem key={service.slug} index={idx} stagger={0.05}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="group enterprise-card enterprise-card-hover h-full flex flex-col justify-between p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-brand-royal truncate">
                          {service.category}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-ink-body/40 transition-transform group-hover:translate-x-1 group-hover:text-brand-cyan" />
                      </div>
                      <h3 className="mt-3 font-heading text-lg font-bold text-ink-heading line-clamp-2 min-h-[3.5rem] group-hover:text-brand-royal transition-colors">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-body line-clamp-3">
                        {service.tagline || service.description}
                      </p>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-1.5 pt-4 border-t border-surface-border">
                      {service.technologies.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-surface-light px-2 py-0.5 text-[11px] font-medium text-ink-body whitespace-nowrap"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </Link>
                </RevealItem>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: SOFTWARE PRODUCTS */}
      {products.length > 0 && (
        <section
          style={{ '--mobile-height': '1760px', '--tablet-height': '1350px', '--desktop-height': '800px' } as React.CSSProperties}
          className="home-section py-20 lg:py-24 bg-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <Badge variant="purple">Business Software Suite</Badge>
                <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
                  Purpose-Built Software Products
                </h2>
                <p className="mt-3 text-base text-ink-body">
                  Configurable enterprise platforms ready for rapid deployment and custom workflow alignment.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/products">
                  Explore All Products <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </RevealBlock>

            <RevealBlock delay={0.08}>
              <InteractiveProductShowcase
                products={products.slice(0, 5).map(({ slug, name, shortName, tagline, overview, category, benefits, modules }) => ({
                  slug, name, shortName, tagline, overview, category,
                  benefits: benefits.slice(0, 4),
                  modules: modules?.slice(0, 4).map(({ title, description }) => ({ title, description })),
                }))}
              />
            </RevealBlock>
          </div>
        </section>
      )}

      {/* SECTION 5: FEATURED PROJECTS */}
      {portfolio.length > 0 && (
        <section
          style={{ '--mobile-height': '2240px', '--tablet-height': '1700px', '--desktop-height': '685px' } as React.CSSProperties}
          className="home-section border-y border-surface-border bg-surface-light py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <Badge variant="brand">Featured Work</Badge>
                <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
                  Featured Client Projects
                </h2>
                <p className="mt-3 text-base text-ink-body">
                  Verified platforms delivered across microfinance, retail POS, logistics, exports, and enterprise finance.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/portfolio">
                  View Full Portfolio <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </RevealBlock>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {portfolio.slice(0, 4).map((project, idx) => (
                <RevealItem key={project.slug} index={idx} stagger={0.07}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group enterprise-card enterprise-card-hover h-full overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-surface-border bg-navy-deep">
                        <Image
                          src={project.coverImageUrl || `/og/project/${project.slug}`}
                          alt={project.title}
                          width={640}
                          height={360}
                          sizes="(min-width: 1024px) 24vw, (min-width: 768px) 48vw, 95vw"
                          unoptimized={Boolean(project.coverImageUrl && !/^\/(images|og)\//.test(project.coverImageUrl))}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {project.clientLogoUrl && (
                          <div className="absolute bottom-2.5 left-2.5 rounded-lg bg-white/95 px-2 py-1 shadow-sm">
                            <Image
                              src={project.clientLogoUrl}
                              alt={project.clientName}
                              width={72}
                              height={24}
                              className="h-5 w-auto object-contain"
                            />
                          </div>
                        )}
                      </div>
                      <div className="p-6 pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="outline">{project.industry}</Badge>
                          <ArrowRight className="h-4 w-4 text-ink-body/40 group-hover:translate-x-1 group-hover:text-brand-cyan transition-transform" />
                        </div>
                        <h3 className="mt-3 font-heading text-lg font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                          {project.title}
                        </h3>
                        <p className="mt-2 text-sm text-ink-body leading-relaxed line-clamp-3">
                          {project.summary}
                        </p>
                      </div>
                    </div>
                    <div className="m-6 mt-5 flex flex-wrap gap-1.5 pt-4 border-t border-surface-border">
                      {project.techStack.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-surface-light px-2 py-0.5 text-[11px] font-medium text-ink-body"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </Link>
                </RevealItem>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: ABOUT COMPANY */}
      <section
          style={{ '--mobile-height': '1300px', '--tablet-height': '760px', '--desktop-height': '440px' } as React.CSSProperties}
          className="home-section py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <RevealBlock direction="right" y={18} className="lg:col-span-6 space-y-5">
              <Badge variant="brand">About Unbroken Technologies</Badge>
              <h2 className="font-heading text-3xl font-extrabold tracking-tight text-ink-heading sm:text-4xl">
                Technology That Moves{' '}
                <span className="brand-gradient-text">Business Forward.</span>
              </h2>
              <p className="text-base leading-relaxed text-ink-body">
                Founded in 2015, Unbroken Technologies partners with startups, SMEs, and growing
                enterprises across West Bengal, India, and international markets to replace manual
                bottlenecks with resilient digital platforms.
              </p>
              <p className="text-base leading-relaxed text-ink-body">
                From our Corporate Office in Salt Lake City, Kolkata and Registered Office in
                Medinipur(W), our engineering and solutions architecture teams design custom ERP,
                CRM, HRMS, web applications, mobile apps, and cloud systems tailored to how your
                business actually operates.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="default">
                  <Link href="/about">
                    Discover Our Story <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/book-consultation">Book a Consultation</Link>
                </Button>
              </div>
            </RevealBlock>

            <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
              {[
                { label: 'Established', value: 'Since 2015', sub: 'Consistent software engineering & client delivery' },
                { label: 'Core Focus', value: 'B2B & Enterprise', sub: 'Custom ERP, CRM, web portals & mobile systems' },
                { label: 'Architecture', value: 'Cloud-Native', sub: 'PostgreSQL, Next.js, TypeScript & modern APIs' },
                { label: 'Engagement', value: 'End-to-End', sub: 'Discovery, build, QA, deployment & SLA support' },
              ].map((card, idx) => (
                <RevealItem key={card.label} index={idx}>
                  <div className="enterprise-card enterprise-card-hover h-full p-6">
                    <div className="text-xs font-semibold uppercase tracking-wider text-brand-royal">
                      {card.label}
                    </div>
                    <div className="mt-2 font-heading text-2xl font-extrabold text-ink-heading">
                      {card.value}
                    </div>
                    <p className="mt-1.5 text-sm text-ink-body">{card.sub}</p>
                  </div>
                </RevealItem>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: INDUSTRIES */}
      {industries.length > 0 && (
        <section
          style={{ '--mobile-height': '2250px', '--tablet-height': '1240px', '--desktop-height': '740px' } as React.CSSProperties}
          className="home-section relative overflow-hidden bg-navy-deep py-20 lg:py-24 text-white">
          <div
            aria-hidden="true"
            className="animate-hero-orb pointer-events-none -top-24 left-10 absolute h-72 w-72 rounded-full bg-brand-cyan/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            style={{ animationDelay: '3s' }}
            className="animate-hero-orb pointer-events-none -bottom-24 right-10 absolute h-72 w-72 rounded-full home-glow-purple"
          />
          <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-cyan">
                  Domain Expertise
                </span>
                <h2 className="mt-3 font-heading text-3xl font-extrabold text-white sm:text-4xl">
                  Industries We Empower
                </h2>
                <p className="mt-3 text-base text-slate-300">
                  Tailored operational software across regulated, high-volume, and service-driven sectors.
                </p>
              </div>
              <Button
                asChild
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/industries">View All Industries</Link>
              </Button>
            </RevealBlock>

            <IndustriesGrid industries={industries} variant="dark" />
          </div>
        </section>
      )}

      {/* SECTION 8: WHY CHOOSE US */}
      <section
          style={{ '--mobile-height': '1740px', '--tablet-height': '1010px', '--desktop-height': '640px' } as React.CSSProperties}
          className="home-section py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <RevealBlock className="mx-auto max-w-2xl text-center mb-14">
            <Badge variant="brand">Why Unbroken Technologies</Badge>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
              Built for Longevity, Security &amp; Clarity
            </h2>
          </RevealBlock>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseUsPillars.map((pillar, idx) => (
              <RevealItem key={pillar.title} index={idx} stagger={0.05}>
                <div className="enterprise-card enterprise-card-hover h-full p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-cyan/15 to-brand-purple/15 text-brand-royal">
                    <pillar.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-ink-heading">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-body leading-relaxed">{pillar.description}</p>
                </div>
              </RevealItem>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: CLIENT TESTIMONIALS (Strictly shown ONLY when verified published testimonials exist) */}
      {testimonials.length > 0 && (
        <section
          style={{ '--mobile-height': '780px', '--tablet-height': '480px', '--desktop-height': '390px' } as React.CSSProperties}
          className="home-section py-20 lg:py-24 bg-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <RevealBlock className="mx-auto max-w-2xl text-center mb-12">
              <Badge variant="brand">Verified Client Feedback</Badge>
              <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
                What Our Clients Say
              </h2>
            </RevealBlock>

            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((t, idx) => (
                <RevealItem key={t.id} index={idx} stagger={0.08}>
                  <div className="enterprise-card enterprise-card-hover h-full p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                          {Array.from({ length: t.rating || 5 }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <Quote className="h-5 w-5 text-brand-cyan/40" />
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-ink-body">&ldquo;{t.quote}&rdquo;</p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-surface-border">
                      <div className="font-heading text-sm font-bold text-ink-heading">
                        {t.author_name}
                      </div>
                      <div className="text-xs text-ink-body">
                        {[t.author_role, t.company_name].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </div>
                </RevealItem>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 10: DEVELOPMENT PROCESS */}
      <section
          style={{ '--mobile-height': '1360px', '--tablet-height': '820px', '--desktop-height': '400px' } as React.CSSProperties}
          className="home-section py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <RevealBlock className="mx-auto max-w-2xl text-center mb-14">
            <Badge variant="purple">How We Deliver</Badge>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
              Structured Engineering Process
            </h2>
            <p className="mt-3 text-base text-ink-body">
              Seven disciplined stages from requirements discovery to post-launch support.
            </p>
          </RevealBlock>

          <div className="process-wave-group relative pt-2 pb-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 1400 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-4 top-1/2 hidden h-28 w-[calc(100%-2rem)] -translate-y-1/2 lg:block"
            >
              <defs>
                <linearGradient id="processWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#08A9DB" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#3467C8" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#B51B83" stopOpacity="0.35" />
                </linearGradient>
                <linearGradient id="processWaveGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#08A9DB" stopOpacity="0.7" />
                  <stop offset="50%" stopColor="#7849B5" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#B51B83" stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <path
                d="M 0 60 Q 100 12, 200 60 T 400 60 T 600 60 T 800 60 T 1000 60 T 1200 60 T 1400 60"
                fill="none"
                stroke="url(#processWaveGrad)"
                strokeWidth="3"
              />
              <path
                d="M 0 60 Q 100 12, 200 60 T 400 60 T 600 60 T 800 60 T 1000 60 T 1200 60 T 1400 60"
                fill="none"
                stroke="url(#processWaveGlow)"
                strokeWidth="3"
                strokeLinecap="round"
                className="animate-wave-line"
              />
            </svg>

            <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
              {processSteps.map((item, idx) => (
                <div
                  key={item.step}
                  style={{ animationDelay: `${idx * 280}ms` }}
                  className="enterprise-card animate-process-wave relative overflow-hidden p-5 flex flex-col justify-between transition-shadow duration-300 hover:shadow-lg hover:border-brand-cyan/40"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-brand-gradient opacity-80"
                  />
                  <div>
                    <span className="font-heading text-xs font-extrabold tracking-widest text-[#086487]">
                      STEP {item.step}
                    </span>
                    <h3 className="mt-2 font-heading text-base font-bold text-ink-heading">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-ink-body leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: TECHNOLOGY STACK */}
      <section
          style={{ '--mobile-height': '1325px', '--tablet-height': '760px', '--desktop-height': '560px' } as React.CSSProperties}
          className="home-section border-y border-surface-border bg-surface-light py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <RevealBlock className="mx-auto max-w-2xl text-center mb-12">
            <Badge variant="brand">
              <Cpu className="h-3.5 w-3.5 mr-1" /> Modern Stack
            </Badge>
            <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
              Proven Enterprise Technologies
            </h2>
          </RevealBlock>

          <RevealBlock delay={0.08}>
            <TechStackTabs />
          </RevealBlock>
        </div>
      </section>

      {/* SECTION 12: SERVICE LOCATIONS */}
      <section
          style={{ '--mobile-height': '1730px', '--tablet-height': '960px', '--desktop-height': '610px' } as React.CSSProperties}
          className="home-section bg-surface-light py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Badge variant="brand">Service locations</Badge>
          <h2 className="mt-4 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
            Software development across West Bengal
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-ink-body">
            Our team in Salt Lake, Kolkata works with businesses across West Bengal.
            Select a location to explore local projects and software needs.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {homeLocations.map(({ slug, city }) => (
              <Link key={slug} href={`/${slug}`}
                className="enterprise-card enterprise-card-hover flex items-center justify-between gap-2 p-5 font-semibold text-ink-heading hover:text-brand-royal">
                {city === 'West Bengal' ? 'All West Bengal' : city}
                <ArrowRight aria-hidden="true" className="h-4 w-4 text-brand-royal" />
              </Link>
            ))}
          </div>
          <p className="mt-6 text-ink-body">
            Based elsewhere in India?{' '}
            <Link className="font-semibold text-brand-royal underline" href="/book-consultation">
              Book a remote consultation
            </Link>
          </p>
        </div>
      </section>

      {/* SECTION 13: BLOG AND INSIGHTS */}
      {blogPosts.length > 0 && (
        <section
          style={{ '--mobile-height': '1110px', '--tablet-height': '930px', '--desktop-height': '430px' } as React.CSSProperties}
          className="home-section py-20 lg:py-24 bg-white">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <Badge variant="brand">Engineering Insights</Badge>
                <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
                  Latest Articles &amp; Guides
                </h2>
              </div>
              <Button asChild variant="outline">
                <Link href="/blog">
                  All Insights <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </RevealBlock>

            <div className="grid gap-6 md:grid-cols-3">
              {blogPosts.slice(0, 3).map((post, idx) => (
                <RevealItem key={post.slug} index={idx} stagger={0.08}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group enterprise-card enterprise-card-hover h-full flex flex-col justify-between p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-ink-body">
                        <Badge variant="outline">{post.category}</Badge>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> {post.publishedAt}
                        </span>
                      </div>
                      <h3 className="mt-4 font-heading text-lg font-bold text-ink-heading group-hover:text-brand-royal transition-colors">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm text-ink-body line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-surface-border flex items-center justify-between text-xs font-semibold text-brand-royal">
                      <span>Read article</span>
                      <span>{post.readingTime} min read</span>
                    </div>
                  </Link>
                </RevealItem>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 14: FAQ */}
      {faqs.length > 0 && (
        <section
          style={{ '--mobile-height': '1150px', '--tablet-height': '905px', '--desktop-height': '905px' } as React.CSSProperties}
          className="home-section border-t border-surface-border bg-surface-light py-20 lg:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <RevealBlock className="text-center mb-12">
              <Badge variant="brand">Questions &amp; Answers</Badge>
              <h2 className="mt-3 font-heading text-3xl font-extrabold text-ink-heading sm:text-4xl">
                Frequently Asked Questions
              </h2>
            </RevealBlock>

            <RevealBlock delay={0.08}>
              <HomeFaqAccordion faqs={faqs} />
            </RevealBlock>
          </div>
        </section>
      )}

      {/* SECTION 15: PROJECT ENQUIRY */}
      <section id="project-enquiry" className="relative scroll-mt-24 bg-navy-deep py-16 lg:py-20">
        <div className="navy-grid-bg pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="space-y-5 text-white lg:col-span-2">
            <h2 className="font-heading text-3xl font-extrabold text-white sm:text-4xl">Get a project estimate</h2>
            <p className="leading-relaxed text-slate-300">
              Tell us what you want to build, who will use it and when you need it.
              Our Kolkata team will follow up to discuss scope, timing and cost.
            </p>
            <Link className="inline-flex items-center gap-2 font-semibold text-brand-cyan underline" href="/book-consultation">
              Book a consultation <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="min-w-0 rounded-2xl bg-white p-5 text-ink-heading shadow-xl sm:p-8 lg:col-span-3">
            <EnquiryForm mode="quote" compact options={Array.from(new Set(services.map((service) => service.title)))}
              submitLabel="Request a Quote" />
            <p className="mt-4 text-xs text-ink-body">
              See how we handle your details in our <Link href="/privacy" className="underline">privacy policy</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

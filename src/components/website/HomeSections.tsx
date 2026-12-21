'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { useReducedMotion } from './useReducedMotion';
import { ArrowRight, CheckCircle2, CreditCard, Monitor, ShieldCheck, Sparkles, Webhook } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { VERIFIED_TECH_STACK } from '@/data/verified-catalog';

interface ProductPreviewItem {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  overview: string;
  category: string;
  benefits: string[];
  modules?: { title: string; description: string }[];
}

export function InteractiveProductShowcase({ products }: { products: ProductPreviewItem[] }) {
  const featured = products.slice(0, 5);
  const [selectedSlug, setSelectedSlug] = useState(featured[0]?.slug || '');
  const active = featured.find((p) => p.slug === selectedSlug) || featured[0];

  if (!active) return null;

  return (
    <div className="grid gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-5 space-y-2.5">
        {featured.map((prod) => {
          const isActive = prod.slug === active.slug;
          return (
            <button
              key={prod.slug}
              type="button"
              onClick={() => setSelectedSlug(prod.slug)}
              className={`w-full text-left rounded-2xl border p-4 transition-all ${
                isActive
                  ? 'border-brand-cyan bg-white shadow-enterprise-md'
                  : 'border-surface-border bg-white/70 hover:bg-white hover:border-brand-cyan/40'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-royal">
                  {prod.category}
                </span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform ${
                    isActive ? 'translate-x-0.5 text-brand-cyan' : 'text-ink-body/40'
                  }`}
                />
              </div>
              <h3 className="mt-1 font-heading text-base font-bold text-ink-heading">
                {prod.name}
              </h3>
              <p className="mt-1 text-xs text-ink-body line-clamp-2">{prod.tagline}</p>
            </button>
          );
        })}
      </div>

      {/* Interactive Dashboard Preview Card */}
      <motion.div
        key={active.slug}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-7 rounded-2xl border border-surface-border bg-navy-deep p-6 sm:p-8 text-white shadow-enterprise-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-cyan">
              {active.shortName} • Product Preview
            </span>
            <h3 className="mt-1 font-heading text-2xl font-bold text-white">{active.name}</h3>
          </div>
          <Button asChild variant="brand" size="sm">
            <Link href={`/products/${active.slug}`}>
              Explore Product <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-300">{active.overview}</p>

        {/* Simulated Workspace Preview */}
        <div className="mt-6 rounded-xl border border-white/10 bg-navy-dark p-5">
          <div className="flex items-center justify-between text-xs text-slate-400 pb-3 border-b border-white/10">
            <span className="inline-flex items-center gap-1.5 text-slate-200 font-semibold">
              <Monitor className="h-4 w-4 text-brand-cyan" /> Key Capabilities &amp; Modules
            </span>
            <span>Role-Based Enterprise Workspace</span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(active.modules && active.modules.length > 0
              ? active.modules.slice(0, 4).map((m) => ({ title: m.title, desc: m.description }))
              : active.benefits.slice(0, 4).map((b, i) => ({ title: `Capability ${i + 1}`, desc: b }))
            ).map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-navy-deep/70 p-3.5"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-white">{item.title}</div>
                    <p className="mt-0.5 text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" size="sm" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">
            <Link href={`/request-demo?product=${encodeURIComponent(active.name)}`}>
              Request Live Demo
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm" className="text-brand-cyan hover:bg-white/5 hover:text-brand-cyan">
            <Link href={`/request-quote?service=${encodeURIComponent(active.name)}`}>
              Request Pricing
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export function TechStackTabs() {
  const categories = Object.keys(VERIFIED_TECH_STACK);
  const [activeCategory, setActiveCategory] = useState<string>(categories[0] || '');
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.08 });
  const prefersReduced = useReducedMotion();

  // Flatten unique SVG technology items for the continuous ambient logo ribbon
  const marqueeTechs = React.useMemo(() => {
    const seen = new Set<string>();
    const items: { name: string; logo: string }[] = [];
    for (const list of Object.values(VERIFIED_TECH_STACK)) {
      for (const item of list) {
        if (item.logos.length > 0) {
          const primaryLogo = item.logos[0];
          if (!seen.has(primaryLogo)) {
            seen.add(primaryLogo);
            items.push({ name: item.name, logo: primaryLogo });
          }
        }
      }
    }
    return items;
  }, []);

  return (
    <div ref={containerRef} className="w-full space-y-10">
      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
        <div className="flex justify-center">
          <TabsList className="flex-wrap h-auto justify-center gap-1 bg-white/80 p-1.5 shadow-enterprise-xs">
            {categories.map((cat) => {
              const isActive = cat === activeCategory;
              return (
                <TabsTrigger
                  key={cat}
                  value={cat}
                  className="relative z-10 data-[state=active]:bg-transparent data-[state=active]:shadow-none transition-colors"
                >
                  {isActive && (
                    <motion.span
                      layoutId="tech-stack-active-tab"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 -z-10 rounded-lg bg-white shadow-enterprise-sm ring-1 ring-brand-cyan/25"
                    />
                  )}
                  <span className={isActive ? 'font-semibold text-navy-deep' : ''}>{cat}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        <AnimatePresence mode="wait">
          <TabsContent key={activeCategory} value={activeCategory} forceMount className="mt-8">
            <motion.div
              key={activeCategory}
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {(VERIFIED_TECH_STACK[activeCategory] || []).map((tech, idx) => (
                <motion.div
                  key={tech.name}
                  initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
                  animate={
                    prefersReduced || isInView
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: 18, scale: 0.96 }
                  }
                  whileHover={
                    prefersReduced
                      ? undefined
                      : { y: -4, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }
                  }
                  transition={{
                    duration: 0.38,
                    delay: prefersReduced ? 0 : Math.min(idx, 11) * 0.045,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group enterprise-card enterprise-card-hover p-6 flex items-start gap-4 transition-colors hover:border-brand-cyan/40"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-white p-2 shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 group-hover:border-brand-cyan/40 group-hover:shadow-enterprise-sm">
                    {tech.logos.length === 1 ? (
                      <Image
                        src={tech.logos[0]}
                        alt={`${tech.name} logo`}
                        width={32}
                        height={32}
                        unoptimized
                        className="h-8 w-8 object-contain"
                      />
                    ) : tech.logos.length > 1 ? (
                      <div className="flex items-center justify-center gap-1">
                        {tech.logos.map((logo, logoIdx) => (
                          <Image
                            key={logo}
                            src={logo}
                            alt={`${tech.name} logo ${logoIdx + 1}`}
                            width={18}
                            height={18}
                            unoptimized
                            className="h-[18px] w-[18px] object-contain"
                          />
                        ))}
                      </div>
                    ) : tech.name.includes('OWASP') ? (
                      <ShieldCheck className="h-6 w-6 text-brand-royal" />
                    ) : tech.name.includes('Razorpay') ? (
                      <CreditCard className="h-6 w-6 text-brand-purple" />
                    ) : tech.name.includes('LLM') || tech.name.includes('Testing') ? (
                      <Sparkles className="h-6 w-6 text-brand-cyan" />
                    ) : (
                      <Webhook className="h-6 w-6 text-brand-royal" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-ink-heading transition-colors group-hover:text-brand-royal">
                      {tech.name}
                    </h3>
                    <p className="mt-1 text-xs text-ink-body leading-relaxed">{tech.description}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
        </AnimatePresence>
      </Tabs>

      {/* Continuous Animated Technology Ecosystem Ribbon */}
      {marqueeTechs.length > 0 && (
        <div className="group relative overflow-hidden rounded-2xl border border-surface-border bg-white/80 py-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-surface-light to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-surface-light to-transparent"
          />

          <div className="flex w-max animate-tech-marquee group-hover:[animation-play-state:paused]">
            {[0, 1].map((dup) => (
              <div key={dup} aria-hidden={dup === 1} className="flex items-center gap-4 pr-4">
                {marqueeTechs.map((item) => (
                  <div
                    key={`${dup}-${item.name}`}
                    className="flex items-center gap-2.5 rounded-xl border border-surface-border bg-surface-light/70 px-4 py-2 text-xs font-semibold text-ink-heading shadow-2xs transition-colors hover:border-brand-cyan/40 hover:bg-white"
                  >
                    <Image
                      src={item.logo}
                      alt={dup === 1 ? '' : `${item.name} icon`}
                      width={20}
                      height={20}
                      unoptimized
                      className="h-5 w-5 object-contain"
                    />
                    <span className="whitespace-nowrap">{item.name}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function HomeFaqAccordion({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      {faqs.map((faq, idx) => (
        <AccordionItem key={idx} value={`faq-${idx}`}>
          <AccordionTrigger>{faq.question}</AccordionTrigger>
          <AccordionContent>{faq.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

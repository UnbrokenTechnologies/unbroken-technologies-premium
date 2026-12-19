'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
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
      <div className="lg:col-span-7 rounded-2xl border border-surface-border bg-navy-deep p-6 sm:p-8 text-white shadow-enterprise-lg">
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
      </div>
    </div>
  );
}

export function TechStackTabs() {
  const categories = Object.keys(VERIFIED_TECH_STACK);
  return (
    <Tabs defaultValue={categories[0]} className="w-full">
      <div className="flex justify-center">
        <TabsList className="flex-wrap h-auto justify-center gap-1">
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {categories.map((cat) => (
        <TabsContent key={cat} value={cat}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_TECH_STACK[cat].map((tech) => (
              <div
                key={tech.name}
                className="group enterprise-card enterprise-card-hover p-6 flex items-start gap-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-surface-border bg-white p-2 shadow-xs transition-transform duration-200 group-hover:scale-105">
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
                      {tech.logos.map((logo, idx) => (
                        <Image
                          key={logo}
                          src={logo}
                          alt={`${tech.name} logo ${idx + 1}`}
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
                  <h3 className="font-heading text-base font-bold text-ink-heading">{tech.name}</h3>
                  <p className="mt-1 text-xs text-ink-body leading-relaxed">{tech.description}</p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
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

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { CompanySettings } from '@/types/database';
import { trackConversionEvent } from '@/lib/analytics/events';
interface FooterProps {
  year: number;
  footerLocations: { city: string; slug: string }[];
  company: CompanySettings;
  services: { slug: string; title: string }[];
  products: { slug: string; name: string }[];
}

export function WebsiteFooter({ year, company, services, products, footerLocations }: FooterProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error || 'Could not subscribe right now.');
      } else {
        setSubscribed(true);
        setEmail('');
        toast.success('Subscribed to Unbroken Technologies insights.');
      }
    } catch {
      toast.error('Network error while subscribing.');
    } finally {
      setSubmitting(false);
    }
  };

  const socials = [
    {
      href: company.facebook_url,
      label: 'Facebook',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#1877F2"
            d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.05.28-1.73 1.76-1.73z"
          />
        </svg>
      ),
    },
    {
      href: company.twitter_url,
      label: 'X (Twitter)',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#0F1419"
            d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
          />
        </svg>
      ),
    },
    {
      href: company.linkedin_url,
      label: 'LinkedIn',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#0A66C2"
            d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z"
          />
        </svg>
      ),
    },
    {
      href: company.instagram_url,
      label: 'Instagram',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <defs>
            <linearGradient id="footerIgGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FD5949" />
              <stop offset="50%" stopColor="#D6249F" />
              <stop offset="100%" stopColor="#285AEB" />
            </linearGradient>
          </defs>
          <path
            fill="url(#footerIgGrad)"
            d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"
          />
        </svg>
      ),
    },
    {
      href: company.youtube_url,
      label: 'YouTube',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#FF0000"
            d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
          />
          <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    {
      href: company.github_url,
      label: 'GitHub',
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#181717"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      ),
    },
  ].filter((s) => Boolean(s.href?.trim()));

  return (
    <footer className="bg-navy-deep text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        {/* Top Newsletter & Summary Bar */}
        <div className="grid gap-8 rounded-2xl border border-white/10 bg-navy-dark/80 p-6 sm:p-8 lg:grid-cols-12 lg:items-center mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-cyan">
              Technology Briefings
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-white">
              Practical engineering & enterprise software insights
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Receive occasional architecture notes, product updates, and digital transformation guides.
            </p>
          </div>
          <div className="lg:col-span-5">
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Thank you for subscribing to our updates.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your work email"
                  aria-label="Work email for newsletter"
                  className="h-11 flex-1 rounded-xl border border-white/15 bg-navy-deep px-4 text-sm text-white placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-cta px-5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  {submitting ? 'Subscribing...' : 'Subscribe'}
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Main Columns */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 pb-12 border-b border-white/10">
          {/* Brand & About */}
          <div className="lg:col-span-4 space-y-5">
            <Link prefetch={false} href="/" className="inline-block rounded-xl bg-white px-3.5 py-2 shadow-enterprise-sm">
              <Image
                sizes="117px"
                unoptimized={Boolean(company.logo_url && !company.logo_url.startsWith('/'))}
                src={company.logo_url || '/branding/unbroken-technologies.webp'}
                alt={company.company_name}
                width={185}
                height={57}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {company.company_name} delivers custom software engineering, ERP & CRM products,
              web applications, mobile apps, and cloud solutions for growing organizations.
            </p>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2F4F7] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Our Story', href: '/our-story' },
                { label: 'Portfolio', href: '/portfolio' },
                { label: 'Case Studies', href: '/case-studies' },
                { label: 'Testimonials', href: '/testimonials' },
                { label: 'Blog & Insights', href: '/blog' },
                { label: 'Careers', href: '/careers' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Contact Us', href: '/contact' },
              ].map((link) => (
                <li key={link.href}>
                  <Link prefetch={false} href={link.href} className="text-slate-400 hover:text-brand-cyan transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0, 8).map((s) => (
                <li key={s.slug}>
                  <Link prefetch={false}
                    href={`/services/${s.slug}`}
                    className="text-slate-400 hover:text-brand-cyan transition-colors"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Software Products */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Products
            </h3>
            <ul className="space-y-2.5 text-sm">
              {products.slice(0, 8).map((p) => (
                <li key={p.slug}>
                  <Link prefetch={false}
                    href={`/products/${p.slug}`}
                    className="text-slate-400 hover:text-brand-cyan transition-colors"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Office Hours */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white mb-4">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <a
                  href={`mailto:${company.email}`}
                  onClick={() => trackConversionEvent('email_click', { location: 'footer' })}
                  className="inline-flex items-center gap-2 hover:text-brand-cyan transition-colors break-all"
                >
                  <Mail className="h-4 w-4 shrink-0 text-brand-cyan" />
                  {company.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${company.phone.replace(/\s+/g, '')}`}
                  onClick={() => trackConversionEvent('phone_click', { location: 'footer' })}
                  className="inline-flex items-center gap-2 hover:text-brand-cyan transition-colors"
                >
                  <Phone className="h-4 w-4 shrink-0 text-brand-cyan" />
                  {company.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                <span>
                  <strong className="text-slate-200 font-medium">Corporate Office:</strong>{' '}
                  {company.corporate_address}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand-purple mt-0.5" />
                <span>
                  <strong className="text-slate-200 font-medium">Registered Office:</strong>{' '}
                  {company.registered_address}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="h-4 w-4 shrink-0 text-brand-cyan mt-0.5" />
                <span className="text-xs leading-relaxed">
                  {company.business_hours?.weekdays}
                  <br />
                  {company.business_hours?.saturday}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Regional Locations Strip (preserving verified city SEO links) */}
        <div className="py-5 border-b border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Locations Served:</span>
          {footerLocations.map((city) => (
            <Link prefetch={false} key={city.slug} href={`/${city.slug}`} className="hover:text-brand-cyan transition-colors">
              {city.city}
            </Link>
          ))}
        </div>

        {/* Legal & Copyright Bottom Row */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {year} {company.legal_name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link prefetch={false} href="/privacy" className="hover:text-brand-cyan">Privacy Policy</Link>
            <Link prefetch={false} href="/terms" className="hover:text-brand-cyan">Terms &amp; Conditions</Link>
            <Link prefetch={false} href="/cookie-policy" className="hover:text-brand-cyan">Cookie Policy</Link>
            <Link prefetch={false} href="/return-refund" className="hover:text-brand-cyan">Refund Policy</Link>
            <Link prefetch={false} href="/html-sitemap" className="hover:text-brand-cyan">HTML Sitemap</Link>
            <Link prefetch={false} href="/sitemap.xml" className="hover:text-brand-cyan">XML Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowUp,
  Send,
  CheckCircle2,
  Linkedin,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Github,
} from 'lucide-react';
import { toast } from 'sonner';
import type { CompanySettings } from '@/types/database';
import { trackConversionEvent } from '@/lib/analytics/events';
import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';

interface FooterProps {
  company: CompanySettings;
  services: { slug: string; title: string }[];
  products: { slug: string; name: string }[];
}

export function WebsiteFooter({ company, services, products }: FooterProps) {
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socials = [
    { href: company.linkedin_url, label: 'LinkedIn', icon: Linkedin },
    { href: company.twitter_url, label: 'Twitter', icon: Twitter },
    { href: company.facebook_url, label: 'Facebook', icon: Facebook },
    { href: company.instagram_url, label: 'Instagram', icon: Instagram },
    { href: company.youtube_url, label: 'YouTube', icon: Youtube },
    { href: company.github_url, label: 'GitHub', icon: Github },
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
            <Link href="/" className="inline-block rounded-xl bg-white px-3.5 py-2 shadow-enterprise-sm">
              <img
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
              <div className="flex flex-wrap gap-2.5">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-navy-dark text-slate-300 hover:border-brand-cyan hover:text-brand-cyan transition-colors"
                  >
                    <s.icon className="h-4 w-4" />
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
                { label: 'Blog & Insights', href: '/blog' },
                { label: 'Careers', href: '/careers' },
                { label: 'FAQ', href: '/faq' },
                { label: 'Contact Us', href: '/contact' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-400 hover:text-brand-cyan transition-colors">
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
                  <Link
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
                  <Link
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
          {VERIFIED_CITY_SLUGS.map((city) => (
            <Link key={city.slug} href={`/${city.slug}`} className="hover:text-brand-cyan transition-colors">
              {city.city}
            </Link>
          ))}
        </div>

        {/* Legal & Copyright Bottom Row */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {company.legal_name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-brand-cyan">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-brand-cyan">Terms &amp; Conditions</Link>
            <Link href="/cookie-policy" className="hover:text-brand-cyan">Cookie Policy</Link>
            <Link href="/return-refund" className="hover:text-brand-cyan">Refund Policy</Link>
            <Link href="/html-sitemap" className="hover:text-brand-cyan">HTML Sitemap</Link>
            <Link href="/sitemap.xml" className="hover:text-brand-cyan">XML Sitemap</Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-slate-200 hover:border-brand-cyan hover:text-brand-cyan transition-colors"
            >
              Top <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

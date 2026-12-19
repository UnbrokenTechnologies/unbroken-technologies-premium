'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Building2,
  Code2,
  Layers,
  Briefcase,
  BookOpen,
  Phone,
  Sparkles,
} from 'lucide-react';
import { BRAND } from '@/config/brand';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NavService {
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
}

interface NavProduct {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
}

interface HeaderProps {
  services: NavService[];
  products: NavProduct[];
}

export function WebsiteHeader({ services, products }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<'company' | 'services' | 'products' | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveMenu(null);
  }, [pathname]);

  const companyItems = [
    { label: 'About Us', href: '/about', desc: 'Our mission, engineering ethos, and leadership.' },
    { label: 'Our Story', href: '/our-story', desc: 'Serving businesses since 2015 from West Bengal.' },
    { label: 'Solutions', href: '/solutions', desc: 'End-to-end digital transformation architecture.' },
    { label: 'Technologies', href: '/technologies', desc: 'Modern stack across web, mobile, cloud & AI.' },
    { label: 'Careers', href: '/careers', desc: 'Join our engineering and delivery teams.' },
    { label: 'Testimonials', href: '/testimonials', desc: 'Verified feedback from client partnerships.' },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'border-b border-surface-border bg-white/95 backdrop-blur-md shadow-enterprise-sm'
          : 'border-b border-surface-border/70 bg-white/90 backdrop-blur-sm'
      )}
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Official Brand Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan rounded-lg"
          aria-label="Unbroken Technologies Home"
        >
          <img
            src={BRAND.logoWebp}
            alt={BRAND.name}
            width={210}
            height={65}
            className="h-11 w-auto object-contain"
          />
        </Link>

        {/* Desktop Mega Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          <Link
            href="/"
            className={cn(
              'rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              pathname === '/' ? 'text-brand-royal bg-brand-cyan/10' : 'text-ink-heading hover:bg-surface-light'
            )}
          >
            Home
          </Link>

          {/* Company Dropdown */}
          <div className="relative" onMouseEnter={() => setActiveMenu('company')}>
            <button
              type="button"
              onClick={() => setActiveMenu(activeMenu === 'company' ? null : 'company')}
              className={cn(
                'inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                activeMenu === 'company' ? 'bg-surface-light text-brand-royal' : 'text-ink-heading hover:bg-surface-light'
              )}
              aria-expanded={activeMenu === 'company'}
            >
              Company
              <ChevronDown className={cn('h-4 w-4 transition-transform', activeMenu === 'company' && 'rotate-180')} />
            </button>
          </div>

          {/* Services Mega Menu */}
          <div className="relative" onMouseEnter={() => setActiveMenu('services')}>
            <Link
              href="/services"
              className={cn(
                'inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                pathname.startsWith('/services') || activeMenu === 'services'
                  ? 'bg-surface-light text-brand-royal'
                  : 'text-ink-heading hover:bg-surface-light'
              )}
            >
              Services
              <ChevronDown className={cn('h-4 w-4 transition-transform', activeMenu === 'services' && 'rotate-180')} />
            </Link>
          </div>

          {/* Products Mega Menu */}
          <div className="relative" onMouseEnter={() => setActiveMenu('products')}>
            <Link
              href="/products"
              className={cn(
                'inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                pathname.startsWith('/products') || activeMenu === 'products'
                  ? 'bg-surface-light text-brand-royal'
                  : 'text-ink-heading hover:bg-surface-light'
              )}
            >
              Products
              <ChevronDown className={cn('h-4 w-4 transition-transform', activeMenu === 'products' && 'rotate-180')} />
            </Link>
          </div>

          <Link
            href="/industries"
            className={cn(
              'rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              pathname.startsWith('/industries') ? 'text-brand-royal bg-brand-cyan/10' : 'text-ink-heading hover:bg-surface-light'
            )}
          >
            Industries
          </Link>

          <Link
            href="/portfolio"
            className={cn(
              'rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              pathname.startsWith('/portfolio') || pathname.startsWith('/projects')
                ? 'text-brand-royal bg-brand-cyan/10'
                : 'text-ink-heading hover:bg-surface-light'
            )}
          >
            Portfolio
          </Link>

          <Link
            href="/blog"
            className={cn(
              'rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              pathname.startsWith('/blog') || pathname.startsWith('/case-studies')
                ? 'text-brand-royal bg-brand-cyan/10'
                : 'text-ink-heading hover:bg-surface-light'
            )}
          >
            Insights
          </Link>
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            href="/request-quote"
            className="text-sm font-semibold text-ink-body hover:text-brand-royal transition-colors px-2"
          >
            Request Quote
          </Link>
          <Button asChild variant="brand" size="default">
            <Link href="/contact">
              Let&apos;s Talk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="lg:hidden inline-flex items-center justify-center rounded-xl border border-surface-border p-2.5 text-ink-heading hover:bg-surface-light"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Desktop Mega Menu Panels */}
      {activeMenu && (
        <div className="hidden lg:block border-t border-surface-border bg-white shadow-enterprise-lg">
          <div className="mx-auto max-w-[1440px] px-8 py-7">
            {activeMenu === 'company' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-4 rounded-2xl bg-navy-deep p-6 text-white">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-cyan">
                    <Building2 className="h-4 w-4" />
                    Unbroken Technologies
                  </div>
                  <h3 className="mt-3 font-heading text-xl font-bold text-white">
                    Engineering reliable software since 2015
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    Headquartered in West Bengal with our Corporate Office in Salt Lake, Kolkata, partnering with businesses worldwide.
                  </p>
                  <Link
                    href="/book-consultation"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-cyan hover:underline"
                  >
                    Book a Discovery Consultation <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="col-span-8 grid grid-cols-2 gap-3">
                  {companyItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="rounded-xl border border-transparent p-3.5 hover:border-surface-border hover:bg-surface-light transition-colors"
                    >
                      <div className="font-heading text-sm font-bold text-ink-heading">{item.label}</div>
                      <p className="mt-1 text-xs text-ink-body">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {activeMenu === 'services' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-3 border-r border-surface-border pr-6">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-royal">
                    <Code2 className="h-4 w-4" />
                    Engineering Services
                  </div>
                  <h3 className="mt-2 font-heading text-lg font-bold text-ink-heading">
                    Custom digital architecture end to end
                  </h3>
                  <p className="mt-2 text-sm text-ink-body">
                    From corporate websites and enterprise ERPs to cloud infrastructure and AI automation.
                  </p>
                  <Link
                    href="/services"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-royal hover:underline"
                  >
                    View all services <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="col-span-9 grid grid-cols-3 gap-3">
                  {services.slice(0, 12).map((s) => (
                    <Link
                      key={s.slug}
                      href={`/services/${s.slug}`}
                      className="rounded-xl border border-transparent p-3 hover:border-surface-border hover:bg-surface-light transition-colors"
                    >
                      <div className="font-heading text-sm font-bold text-ink-heading">{s.title}</div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink-body">{s.tagline}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {activeMenu === 'products' && (
              <div className="grid grid-cols-12 gap-8">
                <div className="col-span-3 border-r border-surface-border pr-6">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-purple">
                    <Layers className="h-4 w-4" />
                    Business Software
                  </div>
                  <h3 className="mt-2 font-heading text-lg font-bold text-ink-heading">
                    Configurable software products
                  </h3>
                  <p className="mt-2 text-sm text-ink-body">
                    Production-tested ERP, CRM, HRMS, POS, and vertical management platforms.
                  </p>
                  <Link
                    href="/request-demo"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-purple hover:underline"
                  >
                    Request a Product Demo <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="col-span-9 grid grid-cols-3 gap-3">
                  {products.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/products/${p.slug}`}
                      className="rounded-xl border border-transparent p-3 hover:border-surface-border hover:bg-surface-light transition-colors"
                    >
                      <div className="font-heading text-sm font-bold text-ink-heading">{p.name}</div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink-body">{p.tagline}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Accessible Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-surface-border bg-white max-h-[82vh] overflow-y-auto">
          <div className="space-y-1 px-4 py-5">
            {[
              { label: 'Home', href: '/' },
              { label: 'About Us', href: '/about' },
              { label: 'Services', href: '/services' },
              { label: 'Software Products', href: '/products' },
              { label: 'Industries', href: '/industries' },
              { label: 'Portfolio', href: '/portfolio' },
              { label: 'Case Studies', href: '/case-studies' },
              { label: 'Insights & Blog', href: '/blog' },
              { label: 'Careers', href: '/careers' },
              { label: 'FAQ', href: '/faq' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'block rounded-xl px-4 py-2.5 text-sm font-semibold',
                  pathname === item.href
                    ? 'bg-brand-cyan/10 text-brand-royal'
                    : 'text-ink-heading hover:bg-surface-light'
                )}
              >
                {item.label}
              </Link>
            ))}

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-surface-border">
              <Button asChild variant="outline" className="w-full">
                <Link href="/request-quote">
                  <Sparkles className="h-4 w-4" /> Get Quote
                </Link>
              </Button>
              <Button asChild variant="brand" className="w-full">
                <Link href="/contact">
                  <Phone className="h-4 w-4" /> Let&apos;s Talk
                </Link>
              </Button>
            </div>
            <div className="pt-2 flex items-center justify-between text-xs text-ink-body px-1">
              <Link href="/book-consultation" className="inline-flex items-center gap-1 hover:text-brand-royal">
                <Briefcase className="h-3.5 w-3.5" /> Book Consultation
              </Link>
              <Link href="/request-demo" className="inline-flex items-center gap-1 hover:text-brand-royal">
                <BookOpen className="h-3.5 w-3.5" /> Product Demo
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

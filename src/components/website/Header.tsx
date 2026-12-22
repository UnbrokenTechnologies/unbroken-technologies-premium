'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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

type NavKey = 'home' | 'company' | 'services' | 'products' | 'industries' | 'portfolio' | 'insights';

export function WebsiteHeader({ services, products }: HeaderProps) {
  // The prerendered path can differ from the browser path after a rewrite.
  // Both server and first render start with neutral navigation.
  const currentPath = usePathname();
  const [mounted, setMounted] = useState(false);
  const pathname = mounted ? currentPath : '';
  useEffect(() => { setMounted(true); }, []);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<'company' | 'services' | 'products' | null>(null);
  const [hoveredNav, setHoveredNav] = useState<NavKey | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveMenu(null);
  }, [pathname]);

  const activeRouteKey: NavKey | null =
    pathname === '/'
      ? 'home'
      : pathname.startsWith('/services')
        ? 'services'
        : pathname.startsWith('/products')
          ? 'products'
          : pathname.startsWith('/industries')
            ? 'industries'
            : pathname.startsWith('/portfolio') || pathname.startsWith('/projects')
              ? 'portfolio'
              : pathname.startsWith('/blog') || pathname.startsWith('/case-studies')
                ? 'insights'
                : pathname.startsWith('/about') ||
                    pathname.startsWith('/our-story') ||
                    pathname.startsWith('/solutions') ||
                    pathname.startsWith('/technologies') ||
                    pathname.startsWith('/careers') ||
                    pathname.startsWith('/testimonials')
                  ? 'company'
                  : null;

  const highlightedNav = hoveredNav || activeMenu || activeRouteKey;

  const companyItems = [
    { label: 'About Us', href: '/about', desc: 'Our mission, engineering ethos, and leadership.' },
    { label: 'Our Story', href: '/our-story', desc: 'Serving businesses since 2015 from West Bengal.' },
    { label: 'Solutions', href: '/solutions', desc: 'End-to-end digital transformation architecture.' },
    { label: 'Technologies', href: '/technologies', desc: 'Modern stack across web, mobile, cloud & AI.' },
    { label: 'Careers', href: '/careers', desc: 'Join our engineering and delivery teams.' },
    { label: 'Testimonials', href: '/testimonials', desc: 'Verified feedback from client partnerships.' },
  ];

  const navPill = (key: NavKey) =>
    highlightedNav === key ? (
      <span data-fx="pop"
        className="absolute inset-0 z-0 rounded-xl bg-brand-cyan/10"
        aria-hidden="true"
      />
    ) : null;

  const navUnderline = (key: NavKey) =>
    activeRouteKey === key ? (
      <span data-fx="pop"
        className="absolute inset-x-3 -bottom-0.5 z-10 h-0.5 rounded-full bg-brand-gradient"
        aria-hidden="true"
      />
    ) : null;

  return (
    <header data-fx="head"
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'border-b border-surface-border bg-white/95 backdrop-blur-md shadow-enterprise-sm'
          : 'border-b border-surface-border/70 bg-white/90 backdrop-blur-sm'
      )}
      onMouseLeave={() => {
        setActiveMenu(null);
        setHoveredNav(null);
      }}
    >
      <div
        className={cn(
          'mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8 transition-all duration-300',
          scrolled ? 'h-[72px]' : 'h-20'
        )}
      >
        {/* Official Brand Logo */}
        <Link prefetch={false}
          href="/"
          className="flex shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan rounded-lg transition-transform duration-200 hover:scale-[1.02]"
          aria-label="Unbroken Technologies Home"
        >
          <Image
            priority
            sizes="143px"
            src={BRAND.logoWebp}
            alt={BRAND.name}
            width={210}
            height={65}
            className={cn('w-auto object-contain transition-all duration-300', scrolled ? 'h-10' : 'h-11')}
          />
        </Link>

        {/* Desktop Mega Navigation */}
        <nav
          className="relative z-0 hidden xl:flex items-center gap-1"
          aria-label="Primary Navigation"
          onMouseLeave={() => setHoveredNav(null)}
        >
          <Link prefetch={false}
            href="/"
            onMouseEnter={() => {
              setHoveredNav('home');
              setActiveMenu(null);
            }}
            className={cn(
              'relative rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              highlightedNav === 'home' ? 'text-brand-royal' : 'text-ink-heading'
            )}
          >
            {navPill('home')}
            {navUnderline('home')}
            <span className="relative z-10">Home</span>
          </Link>

          {/* Company Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => {
              setHoveredNav('company');
              setActiveMenu('company');
            }}
          >
            <button
              type="button"
              onClick={() => setActiveMenu(activeMenu === 'company' ? null : 'company')}
              className={cn(
                'relative inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                highlightedNav === 'company' ? 'text-brand-royal' : 'text-ink-heading'
              )}
              aria-expanded={activeMenu === 'company'}
            >
              {navPill('company')}
              {navUnderline('company')}
              <span className="relative z-10 inline-flex items-center gap-1">
                Company
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    activeMenu === 'company' && 'rotate-180 text-brand-cyan'
                  )}
                />
              </span>
            </button>
          </div>

          {/* Services Mega Menu */}
          <div
            className="relative"
            onMouseEnter={() => {
              setHoveredNav('services');
              setActiveMenu('services');
            }}
          >
            <Link prefetch={false}
              href="/services"
              className={cn(
                'relative inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                highlightedNav === 'services' ? 'text-brand-royal' : 'text-ink-heading'
              )}
            >
              {navPill('services')}
              {navUnderline('services')}
              <span className="relative z-10 inline-flex items-center gap-1">
                Services
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    activeMenu === 'services' && 'rotate-180 text-brand-cyan'
                  )}
                />
              </span>
            </Link>
          </div>

          {/* Products Mega Menu */}
          <div
            className="relative"
            onMouseEnter={() => {
              setHoveredNav('products');
              setActiveMenu('products');
            }}
          >
            <Link prefetch={false}
              href="/products"
              className={cn(
                'relative inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                highlightedNav === 'products' ? 'text-brand-royal' : 'text-ink-heading'
              )}
            >
              {navPill('products')}
              {navUnderline('products')}
              <span className="relative z-10 inline-flex items-center gap-1">
                Products
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    activeMenu === 'products' && 'rotate-180 text-brand-cyan'
                  )}
                />
              </span>
            </Link>
          </div>

          <Link prefetch={false}
            href="/industries"
            onMouseEnter={() => {
              setHoveredNav('industries');
              setActiveMenu(null);
            }}
            className={cn(
              'relative rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              highlightedNav === 'industries' ? 'text-brand-royal' : 'text-ink-heading'
            )}
          >
            {navPill('industries')}
            {navUnderline('industries')}
            <span className="relative z-10">Industries</span>
          </Link>

          <Link prefetch={false}
            href="/portfolio"
            onMouseEnter={() => {
              setHoveredNav('portfolio');
              setActiveMenu(null);
            }}
            className={cn(
              'relative rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              highlightedNav === 'portfolio' ? 'text-brand-royal' : 'text-ink-heading'
            )}
          >
            {navPill('portfolio')}
            {navUnderline('portfolio')}
            <span className="relative z-10">Portfolio</span>
          </Link>

          <Link prefetch={false}
            href="/blog"
            onMouseEnter={() => {
              setHoveredNav('insights');
              setActiveMenu(null);
            }}
            className={cn(
              'relative rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
              highlightedNav === 'insights' ? 'text-brand-royal' : 'text-ink-heading'
            )}
          >
            {navPill('insights')}
            {navUnderline('insights')}
            <span className="relative z-10">Insights</span>
          </Link>
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden xl:flex items-center gap-3">
          <Link prefetch={false}
            href="/request-quote"
            className="text-sm font-semibold text-ink-body hover:text-brand-royal transition-colors px-2"
          >
            Request Quote
          </Link>
          <Button asChild variant="brand" size="default" className="group transition-transform duration-200 hover:-translate-y-0.5">
            <Link prefetch={false} href="/contact">
              Let&apos;s Talk
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="xl:hidden inline-flex items-center justify-center rounded-xl border border-surface-border p-2.5 text-ink-heading hover:bg-surface-light transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
            {mobileOpen ? (
              <span data-fx="pop"
                key="close"
              >
                <X className="h-5 w-5" />
              </span>
            ) : (
              <span data-fx="pop"
                key="menu"
              >
                <Menu className="h-5 w-5" />
              </span>
            )}
        </button>
      </div>

      {/* Desktop Mega Menu Panels */}
        {activeMenu && (
          <div data-fx="menu"
            className="hidden xl:block border-t border-surface-border bg-white shadow-enterprise-lg"
          >
            <div data-fx="pop"
              key={activeMenu}
              className="mx-auto max-w-[1440px] px-8 py-7"
            >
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
                    <Link prefetch={false}
                      href="/book-consultation"
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-cyan hover:underline"
                    >
                      Book a Discovery Consultation <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="col-span-8 grid grid-cols-2 gap-3">
                    {companyItems.map((item) => (
                      <Link prefetch={false}
                        key={item.href}
                        href={item.href}
                        className="rounded-xl border border-transparent p-3.5 hover:border-brand-cyan/30 hover:bg-surface-light hover:translate-x-0.5 transition-all duration-150"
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
                    <Link prefetch={false}
                      href="/services"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-royal hover:underline"
                    >
                      View all services <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="col-span-9 grid grid-cols-3 gap-3">
                    {services.slice(0, 12).map((s) => (
                      <Link prefetch={false}
                        key={s.slug}
                        href={`/services/${s.slug}`}
                        className="rounded-xl border border-transparent p-3 hover:border-brand-cyan/30 hover:bg-surface-light hover:translate-x-0.5 transition-all duration-150"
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
                    <Link prefetch={false}
                      href="/request-demo"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-purple hover:underline"
                    >
                      Request a Product Demo <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="col-span-9 grid grid-cols-3 gap-3">
                    {products.map((p) => (
                      <Link prefetch={false}
                        key={p.slug}
                        href={`/products/${p.slug}`}
                        className="rounded-xl border border-transparent p-3 hover:border-brand-purple/30 hover:bg-surface-light hover:translate-x-0.5 transition-all duration-150"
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
          <div data-fx="menu"
            className="xl:hidden overflow-hidden border-t border-surface-border bg-white"
          >
            <div className="max-h-[82vh] overflow-y-auto space-y-1 px-4 py-5">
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
              ].map((item, idx) => (
                <div data-fx="item"
                  style={{ animationDelay: `${idx * 25}ms` }}
                  key={item.href}
                >
                  <Link prefetch={false}
                    href={item.href}
                    className={cn(
                      'block rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors',
                      pathname === item.href
                        ? 'bg-brand-cyan/10 text-brand-royal'
                        : 'text-ink-heading hover:bg-surface-light'
                    )}
                  >
                    {item.label}
                  </Link>
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-surface-border">
                <Button asChild variant="outline" className="w-full">
                  <Link prefetch={false} href="/request-quote">
                    <Sparkles className="h-4 w-4" /> Get Quote
                  </Link>
                </Button>
                <Button asChild variant="brand" className="w-full">
                  <Link prefetch={false} href="/contact">
                    <Phone className="h-4 w-4" /> Let&apos;s Talk
                  </Link>
                </Button>
              </div>
              <div className="pt-2 flex items-center justify-between text-xs text-ink-body px-1">
                <Link prefetch={false} href="/book-consultation" className="inline-flex items-center gap-1 hover:text-brand-royal">
                  <Briefcase className="h-3.5 w-3.5" /> Book Consultation
                </Link>
                <Link prefetch={false} href="/request-demo" className="inline-flex items-center gap-1 hover:text-brand-royal">
                  <BookOpen className="h-3.5 w-3.5" /> Product Demo
                </Link>
              </div>
            </div>
          </div>
        )}
    </header>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from './useReducedMotion';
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
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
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
    highlightedNav === key && !prefersReduced ? (
      <motion.span
        layoutId="header-nav-pill"
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="absolute inset-0 z-0 rounded-xl bg-brand-cyan/10"
        aria-hidden="true"
      />
    ) : null;

  const navUnderline = (key: NavKey) =>
    activeRouteKey === key && !prefersReduced ? (
      <motion.span
        layoutId="header-nav-underline"
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="absolute inset-x-3 -bottom-0.5 z-10 h-0.5 rounded-full bg-brand-gradient"
        aria-hidden="true"
      />
    ) : null;

  return (
    <motion.header
      initial={prefersReduced ? false : { y: -10, opacity: 0.96 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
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
        <Link
          href="/"
          className="flex shrink-0 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan rounded-lg transition-transform duration-200 hover:scale-[1.02]"
          aria-label="Unbroken Technologies Home"
        >
          <img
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
          <Link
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
            <Link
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
            <Link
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

          <Link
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

          <Link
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

          <Link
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
          <Link
            href="/request-quote"
            className="text-sm font-semibold text-ink-body hover:text-brand-royal transition-colors px-2"
          >
            Request Quote
          </Link>
          <Button asChild variant="brand" size="default" className="group transition-transform duration-200 hover:-translate-y-0.5">
            <Link href="/contact">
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
          <AnimatePresence mode="wait" initial={false}>
            {mobileOpen ? (
              <motion.span
                key="close"
                initial={prefersReduced ? false : { rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={prefersReduced ? undefined : { rotate: 90, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <X className="h-5 w-5" />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={prefersReduced ? false : { rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={prefersReduced ? undefined : { rotate: -90, opacity: 0 }}
                transition={{ duration: 0.16 }}
              >
                <Menu className="h-5 w-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Desktop Mega Menu Panels */}
      <AnimatePresence>
        {activeMenu && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="hidden xl:block border-t border-surface-border bg-white shadow-enterprise-lg"
          >
            <motion.div
              key={activeMenu}
              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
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
                        className="rounded-xl border border-transparent p-3 hover:border-brand-purple/30 hover:bg-surface-light hover:translate-x-0.5 transition-all duration-150"
                      >
                        <div className="font-heading text-sm font-bold text-ink-heading">{p.name}</div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-ink-body">{p.tagline}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Accessible Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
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
                <motion.div
                  key={item.href}
                  initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.025 }}
                >
                  <Link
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
                </motion.div>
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
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

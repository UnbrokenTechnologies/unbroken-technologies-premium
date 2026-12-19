import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PageBanner } from '@/components/website/PageBanner';
import {
  getPublishedBlogPosts,
  getPublishedIndustries,
  getPublishedPortfolio,
  getPublishedProducts,
  getPublishedServices,
} from '@/lib/cms/queries';
import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';
import { buildPageMetadata } from '@/lib/seo/page-metadata';
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from '@/lib/seo/structured-data';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/html-sitemap',
    title: 'HTML Sitemap',
    description: 'Complete directory of public pages on Unbroken Technologies.',
    keywords: ['HTML Sitemap', 'Unbroken Technologies Directory'],
  });
}

export default async function HtmlSitemapPage() {
  const [services, products, industries, portfolio, posts] = await Promise.all([
    getPublishedServices(),
    getPublishedProducts(),
    getPublishedIndustries(),
    getPublishedPortfolio(),
    getPublishedBlogPosts(),
  ]);

  const sections = [
    {
      title: 'Core Pages',
      links: [
        { label: 'Home', href: '/' },
        { label: 'About Us', href: '/about' },
        { label: 'Our Story', href: '/our-story' },
        { label: 'Solutions', href: '/solutions' },
        { label: 'Technologies', href: '/technologies' },
        { label: 'Case Studies', href: '/case-studies' },
        { label: 'Careers', href: '/careers' },
        { label: 'Testimonials', href: '/testimonials' },
        { label: 'FAQ', href: '/faq' },
        { label: 'Contact Us', href: '/contact' },
        { label: 'Request a Quote', href: '/request-quote' },
        { label: 'Book a Consultation', href: '/book-consultation' },
        { label: 'Request Product Demo', href: '/request-demo' },
      ],
    },
    {
      title: 'Services',
      links: services.map((s) => ({ label: s.title, href: `/services/${s.slug}` })),
    },
    {
      title: 'Software Products',
      links: products.map((p) => ({ label: p.name, href: `/products/${p.slug}` })),
    },
    {
      title: 'Industries',
      links: industries.map((i) => ({ label: i.name, href: `/industries/${i.slug}` })),
    },
    {
      title: 'Portfolio',
      links: portfolio.map((p) => ({ label: p.title, href: `/projects/${p.slug}` })),
    },
    {
      title: 'Insights & Blog',
      links: posts.map((b) => ({ label: b.title, href: `/blog/${b.slug}` })),
    },
    {
      title: 'Locations & Legal',
      links: [
        ...VERIFIED_CITY_SLUGS.map((c) => ({ label: c.title, href: `/${c.slug}` })),
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms and Conditions', href: '/terms' },
        { label: 'Cookie Policy', href: '/cookie-policy' },
        { label: 'Refund Policy', href: '/return-refund' },
      ],
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: 'HTML Sitemap — Unbroken Technologies',
            description: 'Complete directory of public pages on Unbroken Technologies.',
            path: '/html-sitemap',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'HTML Sitemap', path: '/html-sitemap' },
          ]),
        ]}
      />
      <PageBanner
        eyebrow="Navigation Directory"
        title="HTML Sitemap"
        description="Browse all public pages, services, products, case studies, and resources."
        breadcrumbs={[{ label: 'HTML Sitemap' }]}
      />
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((sec) => (
            <div key={sec.title} className="enterprise-card p-6">
              <h2 className="font-heading text-lg font-bold text-ink-heading border-b border-surface-border pb-3 mb-4">
                {sec.title}
              </h2>
              <ul className="space-y-2 text-sm">
                {sec.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-ink-body hover:text-brand-royal hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

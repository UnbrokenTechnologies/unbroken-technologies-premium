import type { MetadataRoute } from 'next';
import { BRAND } from '@/config/brand';
import {
  getPublishedBlogPosts,
  getPublishedIndustries,
  getPublishedJobSlugs,
  getPublishedPortfolio,
  getPublishedProducts,
  getPublishedServices,
} from '@/lib/cms/queries';
import { VERIFIED_CITY_SLUGS } from '@/data/verified-catalog';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || BRAND.website).replace(/\/+$/, '');
  const now = new Date();

  const [services, products, industries, portfolio, posts, jobSlugs] = await Promise.all([
    getPublishedServices(),
    getPublishedProducts(),
    getPublishedIndustries(),
    getPublishedPortfolio(),
    getPublishedBlogPosts(),
    getPublishedJobSlugs(),
  ]);

  const staticRoutes = [
    '/',
    '/about',
    '/our-story',
    '/services',
    '/products',
    '/solutions',
    '/industries',
    '/technologies',
    '/portfolio',
    '/projects',
    '/case-studies',
    '/blog',
    '/careers',
    '/testimonials',
    '/faq',
    '/contact',
    '/request-quote',
    '/book-consultation',
    '/request-demo',
    '/privacy',
    '/terms',
    '/cookie-policy',
    '/return-refund',
    '/html-sitemap',
  ];

  const entries: MetadataRoute.Sitemap = [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`,
      lastModified: now,
      changeFrequency: (route === '/' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
      priority: route === '/' ? 1.0 : 0.8,
    })),
    ...services.map((s) => ({
      url: `${siteUrl}/services/${s.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
    ...products.map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
    ...industries.map((i) => ({
      url: `${siteUrl}/industries/${i.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
    ...portfolio.map((p) => ({
      url: `${siteUrl}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    })),
    ...posts.map((b) => ({
      url: `${siteUrl}/blog/${b.slug}`,
      lastModified: b.publishedAt ? new Date(b.publishedAt) : now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...jobSlugs.map((slug) => ({
      url: `${siteUrl}/careers/${slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...VERIFIED_CITY_SLUGS.map((c) => ({
      url: `${siteUrl}/${c.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];

  return entries;
}

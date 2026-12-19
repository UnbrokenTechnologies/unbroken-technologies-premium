import type { MetadataRoute } from 'next';
import { BRAND } from '@/config/brand';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || BRAND.website).replace(/\/+$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/documents/', '/quotations/share/'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

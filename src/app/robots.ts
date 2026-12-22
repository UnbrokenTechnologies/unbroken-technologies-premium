import { SITE_URL } from '@/config/public-url';
import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/documents/', '/quotations/share/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

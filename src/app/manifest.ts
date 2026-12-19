import type { MetadataRoute } from 'next';
import { BRAND } from '@/config/brand';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.name,
    short_name: 'Unbroken Tech',
    description: BRAND.tagline,
    start_url: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#071326',
    icons: [
      {
        src: '/branding/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/branding/favicon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/branding/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/branding/unbroken-technologies-mark.png',
        sizes: '2000x1997',
        type: 'image/png',
      },
    ],
  };
}

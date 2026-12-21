import type { Metadata } from 'next';
import { BRAND } from '@/config/brand';
import { getSeoOverride } from '@/lib/cms/queries';

export interface PageSeoInput {
  path: string;
  title: string;
  absoluteTitle?: string;
  description: string;
  keywords?: string[];
  ogType?: 'website' | 'article';
  ogImage?: string;
  socialOrigin?: string;
  ogTitle?: string;
}

const DEFAULT_OG_IMAGE = '/branding/unbroken-technologies-mark.png';

/**
 * Resolves unified Next.js Metadata for any public route, merging active overrides
 * from `public.seo_metadata` when configured in the Admin SEO Manager.
 */
export async function buildPageMetadata(input: PageSeoInput): Promise<Metadata> {
  const override = await getSeoOverride(input.path);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || BRAND.website).replace(/\/+$/, '');
  const resolvedTitle = override?.meta_title || input.absoluteTitle || input.title;
  const resolvedDescription = override?.meta_description || input.description;
  const canonical = override?.canonical_url || input.path;
  const fullUrl = input.socialOrigin
    ? new URL(input.path, input.socialOrigin).href
    : new URL(canonical, siteUrl).href;
  const ogTitle = override?.og_title || input.ogTitle || resolvedTitle;
  const ogDescription = override?.og_description || resolvedDescription;
  const imagePath = override?.og_image_url?.trim() || input.ogImage || DEFAULT_OG_IMAGE;
  const imageBase = input.socialOrigin || siteUrl;
  let ogImage: URL;
  try {
    ogImage = new URL(imagePath, imageBase);
    if (!['http:', 'https:'].includes(ogImage.protocol)) throw new Error('Invalid image scheme');
  } catch {
    ogImage = new URL(DEFAULT_OG_IMAGE, imageBase);
  }
  const dimensions = ogImage.pathname === '/images/projects/smart-aquarium-flower-decoration.jpg'
    ? { width: 1920, height: 1088, type: 'image/jpeg' }
    : {};
  const secureUrl = ogImage.protocol === 'https:' ? ogImage.href : undefined;

  const keywords = Array.from(
    new Set([
      ...(override?.keywords || []),
      ...(input.keywords || []),
      BRAND.name,
      'Custom Software Development',
      'Enterprise Solutions India',
    ])
  );

  return {
    title: override?.meta_title
      ? { absolute: override.meta_title }
      : input.absoluteTitle
        ? { absolute: input.absoluteTitle }
        : input.title,
    description: resolvedDescription,
    keywords,
    alternates: { canonical },
    openGraph: {
      type: input.ogType || 'website',
      locale: 'en_IN',
      url: fullUrl,
      siteName: BRAND.name,
      title: ogTitle,
      description: ogDescription,
      images: [{ url: ogImage.href, secureUrl, alt: ogTitle, ...dimensions }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [ogImage.href],
    },
    robots: override
      ? {
          index: !override.noindex,
          follow: !override.nofollow,
        }
      : { index: true, follow: true },
  };
}

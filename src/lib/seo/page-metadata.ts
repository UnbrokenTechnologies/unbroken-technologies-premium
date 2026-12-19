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
  const fullUrl = canonical.startsWith('http') ? canonical : `${siteUrl}${canonical}`;
  const ogTitle = override?.og_title || resolvedTitle;
  const ogDescription = override?.og_description || resolvedDescription;
  const ogImage = override?.og_image_url || input.ogImage || DEFAULT_OG_IMAGE;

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
      images: [{ url: ogImage, alt: ogTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
    robots: override
      ? {
          index: !override.noindex,
          follow: !override.nofollow,
        }
      : { index: true, follow: true },
  };
}

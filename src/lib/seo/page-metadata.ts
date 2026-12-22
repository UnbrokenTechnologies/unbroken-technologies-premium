import { publicUrl } from '@/config/public-url';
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
  ogTitle?: string;
}

const DEFAULT_OG_IMAGE = '/branding/unbroken-technologies-mark.png';

/**
 * Resolves unified Next.js Metadata for any public route, merging active overrides
 * from `public.seo_metadata` when configured in the Admin SEO Manager.
 */
export async function buildPageMetadata(input: PageSeoInput): Promise<Metadata> {
  const override = await getSeoOverride(input.path);

  const resolvedTitle = override?.meta_title || input.absoluteTitle || input.title;
  const resolvedDescription = override?.meta_description?.trim() || input.description.trim() || resolvedTitle;
  const canonical = publicUrl(override?.canonical_url?.trim() || input.path, input.path);
  const ogTitle = override?.og_title || input.ogTitle || resolvedTitle;
  const ogDescription = override?.og_description || resolvedDescription;
  const imagePath = override?.og_image_url?.trim() || input.ogImage || DEFAULT_OG_IMAGE;
  const ogImage = new URL(publicUrl(imagePath, DEFAULT_OG_IMAGE));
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
      url: canonical,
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

import type { NextRequest } from 'next/server';
import sharp from 'sharp';
import { getPublishedProducts } from '@/lib/cms/queries';
import { renderProductCard } from '@/lib/seo/product-card';

export const runtime = 'nodejs';
export const revalidate = 3600;
export const dynamic = 'force-static';

export async function generateStaticParams() {
  return (await getPublishedProducts()).map(({ slug }) => ({ slug }));
}

// Pre-render the website-only WebP at build time (and ISR refresh).
// The original /og/product route remains a full-resolution PNG for social media.
export async function GET(_req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const original = await renderProductCard((await context.params).slug);
  if (!original.ok) return original;
  const webp = await sharp(Buffer.from(await original.arrayBuffer()))
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 78, effort: 4 })
    .toBuffer();
  return new Response(new Uint8Array(webp), {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}

import type { NextRequest } from 'next/server';
import { getPublishedProducts } from '@/lib/cms/queries';
import { renderProductCard } from '@/lib/seo/product-card';

export const runtime = 'nodejs';
export const revalidate = 3600;
export const dynamic = 'force-static';

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.map(({ slug }) => ({ slug }));
}

// Keep the full-resolution original social sharing image unchanged.
export async function GET(_req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  return renderProductCard((await context.params).slug);
}

import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getPublishedProducts } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';

export const runtime = 'nodejs';
export const revalidate = 3600;
export const dynamic = 'force-static';

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.map(({ slug }) => ({ slug }));
}

let cachedLogoDataUri: string | null = null;

function getLogoDataUri(): string | null {
  if (cachedLogoDataUri) return cachedLogoDataUri;
  try {
    const logoPath = path.join(process.cwd(), 'public', 'branding', 'favicon-192x192.png');
    const buf = fs.readFileSync(logoPath);
    cachedLogoDataUri = `data:image/png;base64,${buf.toString('base64')}`;
    return cachedLogoDataUri;
  } catch {
    return null;
  }
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const products = await getPublishedProducts();
  const product = products.find((p) => p.slug === slug);

  if (!product) return new Response(null, { status: 404 });
  const name = product?.name || 'Enterprise Software Suite';
  const shortName = product?.shortName || 'Business Suite';
  const category = product?.category || 'Enterprise Software';
  const modules = (product?.modules || []).slice(0, 4);
  const logoUri = getLogoDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #071326 0%, #0B1D36 60%, #1E1B4B 100%)',
          color: '#FFFFFF',
          padding: '48px 56px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand + Category */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {logoUri && (
              <img
                src={logoUri}
                alt={BRAND.name}
                width={46}
                height={46}
                style={{ borderRadius: '12px', background: 'rgba(255,255,255,0.08)', padding: '6px' }}
              />
            )}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '20px', fontWeight: 800, color: '#FFFFFF' }}>{shortName}</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#38BDF8' }}>
                {BRAND.name} Product Suite
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '8px 18px',
              borderRadius: '999px',
              background: 'rgba(120, 73, 181, 0.28)',
              border: '1px solid rgba(167, 139, 250, 0.5)',
              color: '#E9D5FF',
              fontSize: '16px',
              fontWeight: 700,
            }}
          >
            {category}
          </div>
        </div>

        {/* Title */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              fontSize: name.length > 36 ? '40px' : '46px',
              fontWeight: 800,
              lineHeight: 1.15,
              color: '#FFFFFF',
            }}
          >
            {name}
          </div>

          {/* Dashboard Module Preview Tiles */}
          <div style={{ display: 'flex', gap: '14px' }}>
            {modules.map((mod) => (
              <div
                key={mod.title}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  padding: '16px 18px',
                  borderRadius: '14px',
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  gap: '6px',
                }}
              >
                <span style={{ fontSize: '16px', fontWeight: 700, color: '#38BDF8' }}>
                  {mod.title}
                </span>
                <span style={{ fontSize: '13px', color: '#CBD5E1', lineHeight: 1.35 }}>
                  {mod.description}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: '18px',
          }}
        >
          <span style={{ fontSize: '16px', color: '#CBD5E1', fontWeight: 500 }}>
            Single-Company Ownership • RBAC • A4 PDF Engine
          </span>
          <span style={{ fontSize: '16px', color: '#38BDF8', fontWeight: 700 }}>
            {`${BRAND.website.replace(/^https?:\/\//, '')}/products/${slug}`}
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      },
    }
  );
}

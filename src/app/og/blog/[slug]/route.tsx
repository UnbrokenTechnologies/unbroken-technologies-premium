import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getPublishedBlogPosts } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';

export const runtime = 'nodejs';

let cachedLogoDataUri: string | null = null;

function getLogoDataUri(): string | null {
  if (cachedLogoDataUri) return cachedLogoDataUri;
  try {
    const logoPath = path.join(process.cwd(), 'public', 'branding', 'unbroken-technologies-mark.png');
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
  const posts = await getPublishedBlogPosts();
  const post = posts.find((p) => p.slug === slug);

  const title = post?.title || 'Engineering & Enterprise Software Insights';
  const category = post?.category || 'Insights';
  const readingTime = post?.readingTime ? `${post.readingTime} min read` : 'Enterprise Guide';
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
          background: 'linear-gradient(135deg, #071326 0%, #0B1D36 55%, #162447 100%)',
          color: '#FFFFFF',
          padding: '56px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {logoUri && (
              <img
                src={logoUri}
                alt={BRAND.name}
                width={52}
                height={52}
                style={{ borderRadius: '12px', background: 'rgba(255,255,255,0.08)', padding: '6px' }}
              />
            )}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '22px', fontWeight: 800, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                {BRAND.name}
              </span>
              <span style={{ fontSize: '14px', color: '#08A9DB', fontWeight: 600 }}>
                Engineering &amp; Enterprise Insights
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 22px',
              borderRadius: '999px',
              background: 'rgba(8, 169, 219, 0.16)',
              border: '1px solid rgba(8, 169, 219, 0.45)',
              color: '#38BDF8',
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            {category}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1020px' }}>
          <div
            style={{
              fontSize: title.length > 72 ? '44px' : '52px',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.025em',
              color: '#FFFFFF',
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: '24px',
          }}
        >
          <span style={{ fontSize: '18px', color: '#CBD5E1', fontWeight: 500 }}>
            {`${BRAND.website.replace(/^https?:\/\//, '')}/blog/${slug}`}
          </span>
          <span style={{ fontSize: '18px', color: '#94A3B8', fontWeight: 600 }}>
            {readingTime}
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

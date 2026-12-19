import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getPublishedPortfolio } from '@/lib/cms/queries';
import { BRAND } from '@/config/brand';

export const runtime = 'nodejs';

function loadImageAsDataUri(relPathFromPublic: string): string | null {
  try {
    const cleanRel = relPathFromPublic.replace(/^\/+/, '');
    const fullPath = path.join(process.cwd(), 'public', cleanRel);
    const buf = fs.readFileSync(fullPath);
    const ext = path.extname(cleanRel).toLowerCase();
    const mime =
      ext === '.jpg' || ext === '.jpeg'
        ? 'image/jpeg'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/png';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const projects = await getPublishedPortfolio();
  const project = projects.find((p) => p.slug === slug);

  const title = project?.title || 'Enterprise Client Implementation';
  const subtitle = project?.subtitle || project?.serviceCategory || 'Custom Software';
  const industry = project?.industry || 'Enterprise';
  const clientName = project?.clientName || 'Enterprise Client';
  const stack = (project?.techStack || []).slice(0, 4);

  const brandUri = loadImageAsDataUri('/branding/unbroken-technologies-mark.png');
  const clientLogoUri = project?.clientLogoUrl ? loadImageAsDataUri(project.clientLogoUrl) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #071326 0%, #0B1D36 60%, #172554 100%)',
          color: '#FFFFFF',
          padding: '52px 60px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {clientLogoUri ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  padding: '8px 14px',
                  height: '62px',
                }}
              >
                <img
                  src={clientLogoUri}
                  alt={clientName}
                  height={44}
                  style={{ objectFit: 'contain', maxWidth: '150px' }}
                />
              </div>
            ) : brandUri ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '14px',
                  padding: '10px',
                }}
              >
                <img src={brandUri} alt={BRAND.name} width={40} height={40} />
              </div>
            ) : null}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '20px', fontWeight: 800, color: '#FFFFFF' }}>{clientName}</span>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#38BDF8' }}>{subtitle}</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              padding: '10px 20px',
              borderRadius: '999px',
              background: 'rgba(8, 169, 219, 0.16)',
              border: '1px solid rgba(8, 169, 219, 0.45)',
              color: '#38BDF8',
              fontSize: '17px',
              fontWeight: 700,
            }}
          >
            {industry}
          </div>
        </div>

        {/* Title & stack */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1020px' }}>
          <div
            style={{
              fontSize: title.length > 50 ? '42px' : '48px',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
            }}
          >
            {title}
          </div>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {stack.map((tech) => (
              <div
                key={tech}
                style={{
                  display: 'flex',
                  padding: '8px 18px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  color: '#E2E8F0',
                  fontSize: '16px',
                  fontWeight: 600,
                }}
              >
                {tech}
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
            paddingTop: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {brandUri && <img src={brandUri} alt={BRAND.name} width={26} height={26} />}
            <span style={{ fontSize: '17px', fontWeight: 700, color: '#CBD5E1' }}>
              Delivered by {BRAND.name}
            </span>
          </div>
          <span style={{ fontSize: '16px', color: '#94A3B8', fontWeight: 600 }}>
            Case Study • {project?.serviceCategory || 'Enterprise Software'}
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

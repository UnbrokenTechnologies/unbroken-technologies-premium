import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const respondSchema = z.object({
  action: z.enum(['accepted', 'rejected']),
  signerName: z.string().trim().min(2).max(120),
  signerEmail: z.string().trim().email().optional().or(z.literal('')),
  remarks: z.string().trim().max(1000).optional().or(z.literal('')),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const body = await req.json();
  const parsed = respondSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid input' }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: 'Database not configured' }, { status: 503 });

  const { data: q } = await admin
    .from('quotations')
    .select('id, version_number, status, share_token_expires_at')
    .eq('share_token', token)
    .maybeSingle();

  if (!q) return NextResponse.json({ error: 'Quotation not found' }, { status: 404 });
  if (q.share_token_expires_at && new Date(q.share_token_expires_at) < new Date()) {
    return NextResponse.json({ error: 'Link expired' }, { status: 403 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
  const ua = req.headers.get('user-agent') || null;

  await admin.from('quotation_acceptances').insert({
    quotation_id: q.id,
    version_number: q.version_number,
    action: parsed.data.action,
    signer_name: parsed.data.signerName,
    signer_email: parsed.data.signerEmail || null,
    remarks: parsed.data.remarks || null,
    ip_address: ip,
    user_agent: ua,
  });

  await admin
    .from('quotations')
    .update({
      status: parsed.data.action,
      accepted_at: parsed.data.action === 'accepted' ? new Date().toISOString() : null,
      rejected_at: parsed.data.action === 'rejected' ? new Date().toISOString() : null,
      rejection_reason: parsed.data.action === 'rejected' ? parsed.data.remarks || null : null,
    })
    .eq('id', q.id);

  return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { sendEmailWithLogging } from '@/lib/email/mailer';

export const runtime = 'nodejs';

/**
 * Serverless Cron endpoint invoked by Vercel Cron (see vercel.json)
 * Authenticated strictly via Authorization: Bearer <CRON_SECRET>
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const today = new Date().toISOString().slice(0, 10);

  // 1. Mark overdue invoices automatically
  const { data: overdueUpdated } = await admin
    .from('invoices')
    .update({ status: 'overdue' })
    .in('status', ['issued', 'sent', 'partially_paid'])
    .lt('due_date', today)
    .gt('balance_due', 0)
    .neq('document_type', 'proforma_invoice')
    .select('id');

  // 2. Mark expired quotations automatically
  const { data: expiredQuotations } = await admin
    .from('quotations')
    .update({ status: 'expired' })
    .in('status', ['sent', 'viewed'])
    .lt('valid_until', today)
    .select('id');

  // 3. Process retryable background jobs (emails)
  const { data: jobs } = await admin
    .from('background_jobs')
    .select('*')
    .in('status', ['pending', 'failed'])
    .lte('next_run_at', new Date().toISOString())
    .lt('attempts', 5)
    .limit(20);

  let processed = 0;
  for (const job of jobs || []) {
    await admin
      .from('background_jobs')
      .update({ status: 'processing', attempts: job.attempts + 1 })
      .eq('id', job.id);

    try {
      if (job.job_type === 'send_email') {
        const p = job.payload as {
          to: string;
          subject: string;
          html: string;
          templateCode?: string;
          entityType?: string;
          entityId?: string;
        };
        const res = await sendEmailWithLogging(p);
        if (!res.sent) throw new Error(res.error || 'Email delivery failed');
      }

      await admin
        .from('background_jobs')
        .update({ status: 'completed', completed_at: new Date().toISOString(), last_error: null })
        .eq('id', job.id);
      processed += 1;
    } catch (err) {
      await admin
        .from('background_jobs')
        .update({
          status: 'failed',
          last_error: err instanceof Error ? err.message : 'Job failed',
          next_run_at: new Date(Date.now() + 15 * 60_000).toISOString(),
        })
        .eq('id', job.id);
    }
  }

  return NextResponse.json({
    ok: true,
    overdueInvoicesMarked: overdueUpdated?.length || 0,
    expiredQuotationsMarked: expiredQuotations?.length || 0,
    jobsProcessed: processed,
  });
}

import React from 'react';
import { notFound } from 'next/navigation';
import { FileDown } from 'lucide-react';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { BRAND } from '@/config/brand';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatINR, formatIndianDate } from '@/lib/utils';
import { PublicQuotationResponder } from '@/components/quotations/PublicQuotationResponder';

export const dynamic = 'force-dynamic';

export default async function PublicSharedQuotationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const admin = createSupabaseAdminClient();
  if (!admin) notFound();

  const { data: q } = await admin
    .from('quotations')
    .select('*, customers(customer_name, company_name), quotation_items(*), quotation_milestones(*)')
    .eq('share_token', token)
    .maybeSingle();

  if (!q) notFound();

  const expired = q.share_token_expires_at && new Date(q.share_token_expires_at) < new Date();
  if (expired) {
    return (
      <div className="min-h-screen bg-surface-light flex items-center justify-center p-6">
        <div className="max-w-md enterprise-card p-8 text-center">
          <img src={BRAND.logoWebp} alt={BRAND.name} className="h-10 mx-auto mb-5" />
          <h1 className="font-heading text-2xl font-bold">Quotation Link Expired</h1>
          <p className="mt-2 text-sm text-ink-body">
            Please contact {BRAND.name} ({BRAND.email}) for an updated link.
          </p>
        </div>
      </div>
    );
  }

  // Record view timestamp if currently 'sent'
  if (q.status === 'sent') {
    await admin
      .from('quotations')
      .update({ status: 'viewed', viewed_at: new Date().toISOString() })
      .eq('id', q.id);
  }

  const cust = q.customers as { customer_name?: string; company_name?: string };
  const items = ((q.quotation_items as Array<Record<string, unknown>>) || []).sort(
    (a, b) => Number(a.sort_order) - Number(b.sort_order)
  );
  const milestones = ((q.quotation_milestones as Array<Record<string, unknown>>) || []).sort(
    (a, b) => Number(a.sort_order) - Number(b.sort_order)
  );

  return (
    <div className="min-h-screen bg-surface-light py-10 px-4">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="enterprise-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={BRAND.logoWebp} alt={BRAND.name} className="h-10 w-auto object-contain" />
            <div>
              <div className="text-xs font-bold uppercase text-brand-royal">{q.quotation_number} (v{q.version_number})</div>
              <h1 className="font-heading text-xl font-extrabold text-ink-heading">{q.project_name}</h1>
              <p className="text-xs text-ink-body">
                Prepared for {cust?.company_name || cust?.customer_name} • Valid until {formatIndianDate(q.valid_until)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={q.status === 'accepted' ? 'success' : 'brand'}>{q.status}</Badge>
            <Button asChild size="sm" variant="outline">
              <a href={`/api/documents/quotation/${q.id}/pdf?token=${encodeURIComponent(token)}`} target="_blank" rel="noopener noreferrer">
                <FileDown className="h-4 w-4" /> PDF
              </a>
            </Button>
          </div>
        </div>

        <div className="enterprise-card p-6 sm:p-8 space-y-6">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-3 py-2 text-left">Item / Service</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Rate</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {items.map((it) => (
                <tr key={String(it.id)}>
                  <td className="px-3 py-3">
                    <div className="font-semibold">{String(it.name)}</div>
                    {it.description ? <div className="text-xs text-ink-body">{String(it.description)}</div> : null}
                  </td>
                  <td className="px-3 py-3 text-right text-xs">{Number(it.quantity)} {String(it.unit)}</td>
                  <td className="px-3 py-3 text-right text-xs">{formatINR(Number(it.unit_price))}</td>
                  <td className="px-3 py-3 text-right font-semibold">{formatINR(Number(it.line_total))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end border-t border-surface-border pt-4">
            <div className="text-right space-y-1">
              {q.tax_enabled && <div className="text-xs text-ink-body">Includes Tax: {formatINR(q.tax_amount)}</div>}
              <div className="text-2xl font-extrabold text-navy-deep">Total: {formatINR(q.grand_total)}</div>
            </div>
          </div>

          {milestones.length > 0 && (
            <div className="border-t border-surface-border pt-4">
              <h2 className="font-heading text-sm font-bold mb-2">Payment Schedule</h2>
              <div className="grid gap-2 sm:grid-cols-3">
                {milestones.map((m) => (
                  <div key={String(m.id)} className="rounded-xl border border-surface-border bg-surface-light p-3 text-xs">
                    <div className="font-semibold">{String(m.title)} ({Number(m.percentage)}%)</div>
                    <div className="font-bold text-sm mt-1">{formatINR(Number(m.amount))}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <PublicQuotationResponder token={token} currentStatus={q.status} />
      </div>
    </div>
  );
}

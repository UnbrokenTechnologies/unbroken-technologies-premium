import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Badge } from '@/components/ui/badge';
import { QuotationActionsBar } from '@/components/quotations/QuotationActionsBar';
import { formatINR, formatIndianDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession('quotations.view');
  const { id } = await params;
  const admin = createSupabaseAdminClient();
  if (!admin) notFound();

  const { data: q } = await admin
    .from('quotations')
    .select('*, customers(*), quotation_items(*), quotation_milestones(*), quotation_versions(*), quotation_acceptances(*)')
    .eq('id', id)
    .maybeSingle();

  if (!q) notFound();

  const cust = q.customers as { customer_name?: string; company_name?: string; mobile?: string; email?: string };
  const items = ((q.quotation_items as Array<Record<string, unknown>>) || []).sort(
    (a, b) => Number(a.sort_order) - Number(b.sort_order)
  );
  const milestones = ((q.quotation_milestones as Array<{ id: string; title: string; percentage: number; amount: number; invoiced_amount: number; sort_order: number }>) || []).sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/quotations" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-royal hover:underline mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Quotations
        </Link>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
                {q.quotation_number}
              </h1>
              <Badge variant="brand">v{q.version_number}</Badge>
              <Badge variant={q.status === 'accepted' || q.status === 'converted' ? 'success' : 'outline'}>
                {q.status}
              </Badge>
            </div>
            <p className="text-xs text-ink-body mt-1">
              {cust?.company_name || cust?.customer_name} • {q.project_name} • Dated {formatIndianDate(q.quotation_date)} (Valid until {formatIndianDate(q.valid_until)})
            </p>
          </div>

          <QuotationActionsBar
            quotationId={q.id}
            quotationNumber={q.quotation_number}
            status={q.status}
            grandTotal={Number(q.grand_total)}
            invoicedAmount={Number(q.invoiced_amount || 0)}
            customerPhone={cust?.mobile}
            milestones={milestones}
          />
        </div>
      </div>

      {/* Totals & Items */}
      <div className="enterprise-card p-6 space-y-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-4 py-2.5 text-left">#</th>
                <th className="px-4 py-2.5 text-left">Item / Description</th>
                <th className="px-4 py-2.5 text-right">Qty</th>
                <th className="px-4 py-2.5 text-right">Rate</th>
                <th className="px-4 py-2.5 text-right">Tax</th>
                <th className="px-4 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {items.map((it, idx) => (
                <tr key={String(it.id)}>
                  <td className="px-4 py-3 text-xs">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold">{String(it.name)}</div>
                    {it.description ? <div className="text-xs text-ink-body">{String(it.description)}</div> : null}
                  </td>
                  <td className="px-4 py-3 text-right text-xs">{Number(it.quantity)} {String(it.unit)}</td>
                  <td className="px-4 py-3 text-right text-xs">{formatINR(Number(it.unit_price))}</td>
                  <td className="px-4 py-3 text-right text-xs">{formatINR(Number(it.tax_amount))}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatINR(Number(it.line_total))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-full max-w-xs space-y-1.5 text-sm border-t border-surface-border pt-3">
            <div className="flex justify-between"><span>Taxable Value</span><span>{formatINR(q.taxable_amount)}</span></div>
            {q.tax_enabled && <div className="flex justify-between"><span>Total Tax</span><span>{formatINR(q.tax_amount)}</span></div>}
            <div className="flex justify-between text-lg font-extrabold text-navy-deep pt-1 border-t border-surface-border">
              <span>Grand Total</span><span>{formatINR(q.grand_total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones & Acceptance History */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="enterprise-card p-6 space-y-3">
          <h2 className="font-heading text-base font-bold">Payment Schedule ({q.development_timeline_days} Days Timeline)</h2>
          {milestones.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-xl border border-surface-border p-3 text-sm">
              <div>
                <div className="font-semibold">{m.title} ({m.percentage}%)</div>
                {Number(m.invoiced_amount) > 0 && (
                  <div className="text-xs text-emerald-700">Invoiced: {formatINR(m.invoiced_amount)}</div>
                )}
              </div>
              <div className="font-bold">{formatINR(m.amount)}</div>
            </div>
          ))}
        </div>

        <div className="enterprise-card p-6 space-y-3">
          <h2 className="font-heading text-base font-bold">Revision &amp; Customer Confirmation Log</h2>
          {((q.quotation_acceptances as Array<Record<string, unknown>>) || []).map((acc) => (
            <div key={String(acc.id)} className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs">
              <strong>{String(acc.action).toUpperCase()}</strong> by {String(acc.signer_name)} ({String(acc.signer_email || '')}) on v{String(acc.version_number)}
            </div>
          ))}
          {((q.quotation_versions as Array<Record<string, unknown>>) || []).map((v) => (
            <div key={String(v.id)} className="rounded-xl border border-surface-border p-3 text-xs text-ink-body">
              Version v{String(v.version_number)} — {String(v.change_notes || 'Saved')}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

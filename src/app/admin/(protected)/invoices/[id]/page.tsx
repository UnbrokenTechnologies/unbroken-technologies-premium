import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Badge } from '@/components/ui/badge';
import { InvoiceActionsBar } from '@/components/invoices/InvoiceActionsBar';
import { formatINR, formatIndianDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession('invoices.view');
  const { id } = await params;
  const admin = createSupabaseAdminClient();
  if (!admin) notFound();

  const [invRes, payAllocRes] = await Promise.all([
    admin.from('invoices').select('*, customers(*), invoice_items(*)').eq('id', id).maybeSingle(),
    admin.from('payment_allocations').select('*, payments(receipt_number, payment_date, payment_method_code, status)').eq('invoice_id', id).eq('status', 'active'),
  ]);

  const inv = invRes.data;
  if (!inv) notFound();

  const cust = inv.customers as { customer_name?: string; company_name?: string; mobile?: string };
  const items = ((inv.invoice_items as Array<Record<string, unknown>>) || []).sort(
    (a, b) => Number(a.sort_order) - Number(b.sort_order)
  );
  const allocs = payAllocRes.data || [];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/invoices" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-royal hover:underline mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Invoices
        </Link>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
                {inv.invoice_number || inv.draft_reference}
              </h1>
              <Badge variant="outline">{inv.document_type.replace(/_/g, ' ')}</Badge>
              <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'overdue' ? 'danger' : 'brand'}>
                {inv.status}
              </Badge>
            </div>
            <p className="text-xs text-ink-body mt-1">
              {cust?.company_name || cust?.customer_name} • Date: {formatIndianDate(inv.invoice_date)} • Due: {formatIndianDate(inv.due_date)}
            </p>
          </div>

          <InvoiceActionsBar
            invoiceId={inv.id}
            invoiceNumber={inv.invoice_number || inv.draft_reference}
            customerId={inv.customer_id}
            customerPhone={cust?.mobile}
            status={inv.status}
            documentType={inv.document_type}
            grandTotal={Number(inv.grand_total)}
            balanceDue={Number(inv.balance_due)}
          />
        </div>
      </div>

      <div className="enterprise-card p-6 space-y-5">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-4 py-2.5 text-left">#</th>
                <th className="px-4 py-2.5 text-left">Item</th>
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
                  <td className="px-4 py-3 font-semibold">{String(it.name)}</td>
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
            <div className="flex justify-between"><span>Grand Total</span><span className="font-bold">{formatINR(inv.grand_total)}</span></div>
            <div className="flex justify-between text-emerald-700"><span>Paid + Advances</span><span>{formatINR(Number(inv.amount_paid) + Number(inv.advance_applied))}</span></div>
            {Number(inv.credited_amount) > 0 && (
              <div className="flex justify-between"><span>Credited</span><span>{formatINR(inv.credited_amount)}</span></div>
            )}
            <div className="flex justify-between text-lg font-extrabold text-brand-magenta pt-1 border-t border-surface-border">
              <span>Balance Due</span><span>{formatINR(inv.balance_due)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment History */}
      <div className="enterprise-card p-6 space-y-3">
        <h2 className="font-heading text-base font-bold">Payment History ({allocs.length})</h2>
        {allocs.length === 0 ? (
          <p className="text-xs text-ink-body">No payments allocated to this invoice yet.</p>
        ) : (
          <div className="space-y-2">
            {allocs.map((a) => {
              const p = a.payments as { receipt_number?: string; payment_date?: string; payment_method_code?: string };
              return (
                <div key={a.id} className="flex items-center justify-between rounded-xl border border-surface-border p-3 text-sm">
                  <div>
                    <div className="font-bold">{p?.receipt_number}</div>
                    <div className="text-xs text-ink-body">{formatIndianDate(p?.payment_date)} • {p?.payment_method_code}</div>
                  </div>
                  <div className="font-bold text-emerald-700">{formatINR(a.allocated_amount)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

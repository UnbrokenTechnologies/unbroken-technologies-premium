import React from 'react';
import Link from 'next/link';
import { Plus, Eye, FileDown } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatINR, formatIndianDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminInvoicesPage() {
  await requireStaffSession('invoices.view');
  const admin = createSupabaseAdminClient();

  const [invRes, cnRes] = admin
    ? await Promise.all([
        admin
          .from('invoices')
          .select('id, invoice_number, draft_reference, document_type, invoice_date, due_date, grand_total, amount_paid, balance_due, status, customers(customer_name, company_name)')
          .order('created_at', { ascending: false })
          .limit(100),
        admin
          .from('credit_notes')
          .select('id, credit_note_number, credit_date, total_amount, reason, status, customers(customer_name, company_name)')
          .order('created_at', { ascending: false })
          .limit(50),
      ])
    : [{ data: [] }, { data: [] }];

  const invoices = invRes.data || [];
  const creditNotes = cnRes.data || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
            Invoices &amp; Credit Notes
          </h1>
          <p className="text-xs text-ink-body">
            Atomic financial-year numbering at issuance. Proforma invoices remain isolated from posted accounting balances.
          </p>
        </div>
        <Button asChild variant="brand" size="sm">
          <Link href="/admin/invoices/new">
            <Plus className="h-4 w-4" /> Create Invoice
          </Link>
        </Button>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-4 py-3 text-left">Invoice #</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Date / Due</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Balance Due</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {invoices.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-ink-body">No invoices yet.</td></tr>
              ) : (
                invoices.map((inv) => {
                  const cust = inv.customers as unknown as { customer_name?: string; company_name?: string };
                  return (
                    <tr key={inv.id} className="hover:bg-surface-light/40">
                      <td className="px-4 py-3.5 font-bold">
                        <Link href={`/admin/invoices/${inv.id}`} className="text-brand-royal hover:underline">
                          {inv.invoice_number || inv.draft_reference}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-xs uppercase">{inv.document_type.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3.5 font-medium">{cust?.company_name || cust?.customer_name}</td>
                      <td className="px-4 py-3.5 text-xs text-ink-body">
                        <div>{formatIndianDate(inv.invoice_date)}</div>
                        <div>Due: {formatIndianDate(inv.due_date)}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold">{formatINR(inv.grand_total)}</td>
                      <td className="px-4 py-3.5 text-right font-bold text-brand-magenta">{formatINR(inv.balance_due)}</td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            inv.status === 'paid'
                              ? 'success'
                              : inv.status === 'overdue' || inv.status === 'cancelled'
                              ? 'danger'
                              : 'brand'
                          }
                        >
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/admin/invoices/${inv.id}`}>
                            <Eye className="h-3.5 w-3.5" /> Open
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="ghost">
                          <a href={`/api/documents/invoice/${inv.id}/pdf`} target="_blank" rel="noopener noreferrer">
                            <FileDown className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {creditNotes.length > 0 && (
        <div className="enterprise-card p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold">Credit Notes ({creditNotes.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-4 py-2.5 text-left">Credit Note #</th>
                <th className="px-4 py-2.5 text-left">Customer</th>
                <th className="px-4 py-2.5 text-left">Date</th>
                <th className="px-4 py-2.5 text-left">Reason</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {creditNotes.map((cn) => {
                const cust = cn.customers as unknown as { customer_name?: string; company_name?: string };
                return (
                  <tr key={cn.id}>
                    <td className="px-4 py-2.5 font-bold">{cn.credit_note_number}</td>
                    <td className="px-4 py-2.5">{cust?.company_name || cust?.customer_name}</td>
                    <td className="px-4 py-2.5 text-xs">{formatIndianDate(cn.credit_date)}</td>
                    <td className="px-4 py-2.5 text-xs text-ink-body">{cn.reason}</td>
                    <td className="px-4 py-2.5 text-right font-bold">{formatINR(cn.total_amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

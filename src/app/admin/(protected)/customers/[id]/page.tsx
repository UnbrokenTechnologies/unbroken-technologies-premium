import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileText, Receipt, CreditCard } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatINR, formatIndianDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function CustomerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffSession('customers.view');
  const { id } = await params;
  const admin = createSupabaseAdminClient();
  if (!admin) notFound();

  const { data: customer } = await admin.from('customers').select('*').eq('id', id).maybeSingle();
  if (!customer) notFound();

  const [ledgerRes, outRes, quotesRes, invRes, payRes, projRes] = await Promise.all([
    admin.rpc('generate_customer_ledger', { p_customer_id: id }),
    admin.rpc('calculate_outstanding', { p_customer_id: id }),
    admin.from('quotations').select('id, quotation_number, project_name, quotation_date, grand_total, status').eq('customer_id', id).order('created_at', { ascending: false }),
    admin.from('invoices').select('id, invoice_number, draft_reference, document_type, invoice_date, grand_total, balance_due, status').eq('customer_id', id).order('created_at', { ascending: false }),
    admin.from('payments').select('id, receipt_number, payment_date, amount, payment_method_code, status').eq('customer_id', id).order('payment_date', { ascending: false }),
    admin.from('projects').select('id, project_code, project_name, status, progress_percentage, project_value').eq('customer_id', id),
  ]);

  const ledger = (ledgerRes.data as Array<{
    id: string;
    entry_date: string;
    reference_type: string;
    document_number: string;
    description: string;
    debit_amount: number;
    credit_amount: number;
    running_balance: number;
  }>) || [];

  const summary = ((outRes.data as Array<Record<string, number>>) || [])[0] || {
    total_invoiced: 0,
    total_paid: 0,
    total_credited: 0,
    total_outstanding: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/admin/customers" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-royal hover:underline mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Customers
          </Link>
          <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
            {customer.company_name || customer.customer_name}
          </h1>
          <p className="text-xs text-ink-body">
            {customer.customer_code} • {customer.mobile} {customer.email ? `• ${customer.email}` : ''}
            {customer.gstin ? ` • GSTIN: ${customer.gstin}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/quotations/new?customerId=${id}`}>
              <FileText className="h-4 w-4" /> New Quotation
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/admin/invoices/new?customerId=${id}`}>
              <Receipt className="h-4 w-4" /> New Invoice
            </Link>
          </Button>
          <Button asChild size="sm" variant="brand">
            <Link href={`/admin/payments?customerId=${id}`}>
              <CreditCard className="h-4 w-4" /> Record Payment
            </Link>
          </Button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="enterprise-card p-5">
          <p className="text-xs text-ink-body">Total Invoiced</p>
          <p className="mt-1 font-heading text-xl font-extrabold">{formatINR(summary.total_invoiced)}</p>
        </div>
        <div className="enterprise-card p-5">
          <p className="text-xs text-ink-body">Total Paid</p>
          <p className="mt-1 font-heading text-xl font-extrabold text-emerald-700">{formatINR(summary.total_paid)}</p>
        </div>
        <div className="enterprise-card p-5">
          <p className="text-xs text-ink-body">Credit Notes</p>
          <p className="mt-1 font-heading text-xl font-extrabold">{formatINR(summary.total_credited)}</p>
        </div>
        <div className="enterprise-card p-5 border-brand-cyan/40">
          <p className="text-xs text-ink-body">Outstanding Balance</p>
          <p className="mt-1 font-heading text-xl font-extrabold text-brand-magenta">{formatINR(summary.total_outstanding)}</p>
        </div>
      </div>

      {/* Customer Ledger */}
      <div className="enterprise-card p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-ink-heading">Customer Ledger</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-4 py-2.5 text-left">Date</th>
                <th className="px-4 py-2.5 text-left">Doc Number</th>
                <th className="px-4 py-2.5 text-left">Description</th>
                <th className="px-4 py-2.5 text-right">Debit (₹)</th>
                <th className="px-4 py-2.5 text-right">Credit (₹)</th>
                <th className="px-4 py-2.5 text-right">Balance (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {ledger.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-ink-body">No ledger entries yet.</td></tr>
              ) : (
                ledger.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-2.5 text-xs">{formatIndianDate(entry.entry_date)}</td>
                    <td className="px-4 py-2.5 font-semibold text-xs">{entry.document_number}</td>
                    <td className="px-4 py-2.5 text-xs text-ink-body">{entry.description}</td>
                    <td className="px-4 py-2.5 text-right text-xs">{entry.debit_amount > 0 ? formatINR(entry.debit_amount) : '—'}</td>
                    <td className="px-4 py-2.5 text-right text-xs text-emerald-700">{entry.credit_amount > 0 ? formatINR(entry.credit_amount) : '—'}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-xs">{formatINR(entry.running_balance)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quotations, Invoices, Payments & Projects Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="enterprise-card p-6 space-y-3">
          <h3 className="font-heading text-base font-bold">Quotations ({(quotesRes.data || []).length})</h3>
          {(quotesRes.data || []).map((q) => (
            <Link key={q.id} href={`/admin/quotations/${q.id}`} className="flex items-center justify-between rounded-xl border border-surface-border p-3 hover:bg-surface-light">
              <div>
                <div className="text-xs font-bold text-brand-royal">{q.quotation_number}</div>
                <div className="text-sm font-medium">{q.project_name}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold">{formatINR(q.grand_total)}</div>
                <Badge variant="outline">{q.status}</Badge>
              </div>
            </Link>
          ))}
        </div>

        <div className="enterprise-card p-6 space-y-3">
          <h3 className="font-heading text-base font-bold">Invoices ({(invRes.data || []).length})</h3>
          {(invRes.data || []).map((inv) => (
            <Link key={inv.id} href={`/admin/invoices/${inv.id}`} className="flex items-center justify-between rounded-xl border border-surface-border p-3 hover:bg-surface-light">
              <div>
                <div className="text-xs font-bold text-brand-purple">{inv.invoice_number || inv.draft_reference}</div>
                <div className="text-xs text-ink-body">{formatIndianDate(inv.invoice_date)}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold">{formatINR(inv.grand_total)}</div>
                <div className="text-xs text-ink-body">Due: {formatINR(inv.balance_due)}</div>
              </div>
            </Link>
          ))}
        </div>

        <div className="enterprise-card p-6 space-y-3">
          <h3 className="font-heading text-base font-bold">Payments ({(payRes.data || []).length})</h3>
          {(payRes.data || []).map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-surface-border p-3">
              <div>
                <div className="text-xs font-bold">{p.receipt_number}</div>
                <div className="text-xs text-ink-body">{formatIndianDate(p.payment_date)} • {p.payment_method_code}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-emerald-700">{formatINR(p.amount)}</div>
                <Badge variant={p.status === 'posted' ? 'success' : 'danger'}>{p.status}</Badge>
              </div>
            </div>
          ))}
        </div>

        <div className="enterprise-card p-6 space-y-3">
          <h3 className="font-heading text-base font-bold">Projects ({(projRes.data || []).length})</h3>
          {(projRes.data || []).map((pr) => (
            <Link key={pr.id} href={`/admin/projects/${pr.id}`} className="flex items-center justify-between rounded-xl border border-surface-border p-3 hover:bg-surface-light">
              <div>
                <div className="text-xs font-bold text-brand-cyan">{pr.project_code}</div>
                <div className="text-sm font-medium">{pr.project_name}</div>
              </div>
              <Badge variant="brand">{pr.status} ({pr.progress_percentage}%)</Badge>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

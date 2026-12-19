import React from 'react';
import Link from 'next/link';
import Decimal from 'decimal.js';
import { Download } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatINR, formatIndianDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const REPORT_TABS = [
  { key: 'business_overview', label: 'Business & FY Summary' },
  { key: 'quotation_register', label: 'Quotation Register & Conversion' },
  { key: 'invoice_register', label: 'Invoice Register & Customer Sales' },
  { key: 'tax_summary', label: 'GST Tax Summary' },
  { key: 'collection_report', label: 'Cash Collection vs Expenses' },
  { key: 'outstanding_report', label: 'Outstanding & Overdue Ageing' },
  { key: 'expense_report', label: 'Expense Report' },
  { key: 'project_report', label: 'Project Revenue Report' },
  { key: 'lead_conversion', label: 'Lead Conversion Report' },
];

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; from?: string; to?: string }>;
}) {
  await requireStaffSession('reports.view');
  const sp = await searchParams;
  const tab = sp.tab || 'business_overview';
  const from = sp.from || `${new Date().getFullYear()}-01-01`;
  const to = sp.to || new Date().toISOString().slice(0, 10);

  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  const [invRes, payRes, expRes, qtnRes, projRes, leadRes, ageingRes, cnRes] = await Promise.all([
    admin
      .from('invoices')
      .select('*, customers(customer_name, company_name, gstin)')
      .neq('document_type', 'proforma_invoice')
      .gte('invoice_date', from)
      .lte('invoice_date', to)
      .order('invoice_date', { ascending: false }),
    admin
      .from('payments')
      .select('*, customers(customer_name, company_name)')
      .eq('status', 'posted')
      .gte('payment_date', from)
      .lte('payment_date', to)
      .order('payment_date', { ascending: false }),
    admin
      .from('expenses')
      .select('*, expense_categories(name)')
      .neq('approval_status', 'rejected')
      .gte('expense_date', from)
      .lte('expense_date', to)
      .order('expense_date', { ascending: false }),
    admin
      .from('quotations')
      .select('*, customers(customer_name, company_name)')
      .gte('quotation_date', from)
      .lte('quotation_date', to)
      .order('quotation_date', { ascending: false }),
    admin.from('projects').select('*, customers(customer_name, company_name)'),
    admin.from('leads').select('id, source, status, created_at').gte('created_at', from),
    admin.from('v_outstanding_ageing').select('*').order('days_overdue', { ascending: false }),
    admin.from('credit_notes').select('*').gte('credit_date', from).lte('credit_date', to),
  ]);

  const invoices = (invRes.data || []).filter((i) => i.status !== 'draft' && i.status !== 'cancelled');
  const payments = payRes.data || [];
  const expenses = expRes.data || [];
  const quotations = qtnRes.data || [];
  const projects = projRes.data || [];
  const leads = leadRes.data || [];
  const ageing = ageingRes.data || [];
  const creditNotes = cnRes.data || [];

  const totalInvoiced = invoices.reduce((a, b) => a.plus(b.grand_total || 0), new Decimal(0));
  const totalCollected = payments.reduce((a, b) => a.plus(b.amount || 0), new Decimal(0));
  const totalExpenses = expenses.reduce((a, b) => a.plus(b.total_amount || 0), new Decimal(0));
  const totalCredited = creditNotes.reduce((a, b) => a.plus(b.total_amount || 0), new Decimal(0));
  const totalCgst = invoices.reduce((a, b) => a.plus(b.cgst_amount || 0), new Decimal(0));
  const totalSgst = invoices.reduce((a, b) => a.plus(b.sgst_amount || 0), new Decimal(0));
  const totalIgst = invoices.reduce((a, b) => a.plus(b.igst_amount || 0), new Decimal(0));

  const exportType =
    tab === 'quotation_register' || tab === 'collection_report' || tab === 'outstanding_report' || tab === 'expense_report'
      ? tab
      : 'invoice_register';

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Business Reports</h1>
          <p className="text-xs text-ink-body">
            Live database reports separating accrual invoice totals from cash collections, credit notes, and expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form className="flex items-center gap-2">
            <input type="hidden" name="tab" value={tab} />
            <input type="date" name="from" defaultValue={from} className="h-9 rounded-xl border border-surface-border bg-white px-2.5 text-xs" />
            <input type="date" name="to" defaultValue={to} className="h-9 rounded-xl border border-surface-border bg-white px-2.5 text-xs" />
            <Button type="submit" size="sm" variant="outline">Apply</Button>
          </form>
          <Button asChild size="sm" variant="outline">
            <a href={`/api/admin/reports/export?report=${exportType}&format=csv&from=${from}&to=${to}`}>
              <Download className="h-3.5 w-3.5" /> CSV
            </a>
          </Button>
          <Button asChild size="sm" variant="brand">
            <a href={`/api/admin/reports/export?report=${exportType}&format=xlsx&from=${from}&to=${to}`}>
              <Download className="h-3.5 w-3.5" /> Excel (.xlsx)
            </a>
          </Button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-1.5 no-print">
        {REPORT_TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/reports?tab=${t.key}&from=${from}&to=${to}`}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors ${
              tab === t.key ? 'border-brand-cyan bg-navy-deep text-white' : 'border-surface-border bg-white text-ink-body hover:bg-surface-light'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* Summary KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="enterprise-card p-5">
          <div className="text-xs text-ink-body">Posted Invoiced (Accrual)</div>
          <div className="mt-1 font-heading text-xl font-extrabold">{formatINR(totalInvoiced.toFixed(2))}</div>
        </div>
        <div className="enterprise-card p-5">
          <div className="text-xs text-ink-body">Cash Collected</div>
          <div className="mt-1 font-heading text-xl font-extrabold text-emerald-700">{formatINR(totalCollected.toFixed(2))}</div>
        </div>
        <div className="enterprise-card p-5">
          <div className="text-xs text-ink-body">Expenses (Approved + Submitted)</div>
          <div className="mt-1 font-heading text-xl font-extrabold text-brand-magenta">{formatINR(totalExpenses.toFixed(2))}</div>
        </div>
        <div className="enterprise-card p-5">
          <div className="text-xs text-ink-body">Net Cash Surplus (Cash - Expenses)</div>
          <div className="mt-1 font-heading text-xl font-extrabold text-brand-royal">
            {formatINR(totalCollected.minus(totalExpenses).toFixed(2))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'tax_summary' && (
        <div className="enterprise-card p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold">GST Tax Summary ({from} to {to})</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-surface-border p-4"><div className="text-xs text-ink-body">CGST</div><div className="font-bold text-lg">{formatINR(totalCgst.toFixed(2))}</div></div>
            <div className="rounded-xl border border-surface-border p-4"><div className="text-xs text-ink-body">SGST</div><div className="font-bold text-lg">{formatINR(totalSgst.toFixed(2))}</div></div>
            <div className="rounded-xl border border-surface-border p-4"><div className="text-xs text-ink-body">IGST</div><div className="font-bold text-lg">{formatINR(totalIgst.toFixed(2))}</div></div>
            <div className="rounded-xl border border-surface-border p-4"><div className="text-xs text-ink-body">Credit Notes Issued</div><div className="font-bold text-lg">{formatINR(totalCredited.toFixed(2))}</div></div>
          </div>
        </div>
      )}

      {tab === 'outstanding_report' && (
        <div className="enterprise-card p-6 overflow-x-auto">
          <h2 className="font-heading text-lg font-bold mb-4">Outstanding &amp; Ageing Report ({ageing.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-3 py-2 text-left">Invoice #</th>
                <th className="px-3 py-2 text-left">Customer</th>
                <th className="px-3 py-2 text-left">Due Date</th>
                <th className="px-3 py-2 text-right">Balance Due</th>
                <th className="px-3 py-2 text-left">Bucket</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {ageing.map((a) => (
                <tr key={a.invoice_id}>
                  <td className="px-3 py-2.5 font-bold">{a.invoice_number}</td>
                  <td className="px-3 py-2.5">{a.company_name || a.customer_name}</td>
                  <td className="px-3 py-2.5 text-xs">{formatIndianDate(a.due_date)}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-brand-magenta">{formatINR(a.balance_due)}</td>
                  <td className="px-3 py-2.5"><Badge variant={a.days_overdue > 0 ? 'danger' : 'outline'}>{a.ageing_bucket}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'quotation_register' && (
        <div className="enterprise-card p-6 overflow-x-auto">
          <h2 className="font-heading text-lg font-bold mb-4">Quotation Register ({quotations.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-3 py-2 text-left">Quotation #</th>
                <th className="px-3 py-2 text-left">Customer</th>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-right">Value</th>
                <th className="px-3 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {quotations.map((q) => {
                const c = q.customers as { customer_name?: string; company_name?: string } | null;
                return (
                  <tr key={q.id}>
                    <td className="px-3 py-2.5 font-bold">{q.quotation_number}</td>
                    <td className="px-3 py-2.5">{c?.company_name || c?.customer_name}</td>
                    <td className="px-3 py-2.5 text-xs">{formatIndianDate(q.quotation_date)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{formatINR(q.grand_total)}</td>
                    <td className="px-3 py-2.5"><Badge variant="brand">{q.status}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {(tab === 'business_overview' || tab === 'invoice_register') && (
        <div className="enterprise-card p-6 overflow-x-auto">
          <h2 className="font-heading text-lg font-bold mb-4">Posted Invoice Register ({invoices.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-3 py-2 text-left">Invoice #</th>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Customer</th>
                <th className="px-3 py-2 text-right">Grand Total</th>
                <th className="px-3 py-2 text-right">Paid</th>
                <th className="px-3 py-2 text-right">Balance</th>
                <th className="px-3 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {invoices.map((i) => {
                const c = i.customers as { customer_name?: string; company_name?: string } | null;
                return (
                  <tr key={i.id}>
                    <td className="px-3 py-2.5 font-bold">{i.invoice_number}</td>
                    <td className="px-3 py-2.5 text-xs">{formatIndianDate(i.invoice_date)}</td>
                    <td className="px-3 py-2.5">{c?.company_name || c?.customer_name}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{formatINR(i.grand_total)}</td>
                    <td className="px-3 py-2.5 text-right text-emerald-700">{formatINR(i.amount_paid)}</td>
                    <td className="px-3 py-2.5 text-right font-bold">{formatINR(i.balance_due)}</td>
                    <td className="px-3 py-2.5"><Badge variant="outline">{i.status}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'collection_report' && (
        <div className="enterprise-card p-6 overflow-x-auto">
          <h2 className="font-heading text-lg font-bold mb-4">Cash Collection Register ({payments.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-3 py-2 text-left">Receipt #</th>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Customer</th>
                <th className="px-3 py-2 text-left">Method</th>
                <th className="px-3 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {payments.map((p) => {
                const c = p.customers as { customer_name?: string; company_name?: string } | null;
                return (
                  <tr key={p.id}>
                    <td className="px-3 py-2.5 font-bold">{p.receipt_number}</td>
                    <td className="px-3 py-2.5 text-xs">{formatIndianDate(p.payment_date)}</td>
                    <td className="px-3 py-2.5">{c?.company_name || c?.customer_name}</td>
                    <td className="px-3 py-2.5 text-xs">{p.payment_method_code}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-emerald-700">{formatINR(p.amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'expense_report' && (
        <div className="enterprise-card p-6 overflow-x-auto">
          <h2 className="font-heading text-lg font-bold mb-4">Expense Summary ({expenses.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-3 py-2 text-left">Expense #</th>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Category</th>
                <th className="px-3 py-2 text-left">Vendor</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {expenses.map((e) => {
                const cat = e.expense_categories as { name?: string } | null;
                return (
                  <tr key={e.id}>
                    <td className="px-3 py-2.5 font-bold">{e.expense_number}</td>
                    <td className="px-3 py-2.5 text-xs">{formatIndianDate(e.expense_date)}</td>
                    <td className="px-3 py-2.5 text-xs">{cat?.name}</td>
                    <td className="px-3 py-2.5">{e.vendor_name}</td>
                    <td className="px-3 py-2.5 text-right font-bold">{formatINR(e.total_amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'project_report' && (
        <div className="enterprise-card p-6 overflow-x-auto">
          <h2 className="font-heading text-lg font-bold mb-4">Project Value &amp; Progress ({projects.length})</h2>
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-3 py-2 text-left">Code</th>
                <th className="px-3 py-2 text-left">Project</th>
                <th className="px-3 py-2 text-left">Customer</th>
                <th className="px-3 py-2 text-right">Value</th>
                <th className="px-3 py-2 text-right">Progress</th>
                <th className="px-3 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {projects.map((p) => {
                const c = p.customers as { customer_name?: string; company_name?: string } | null;
                return (
                  <tr key={p.id}>
                    <td className="px-3 py-2.5 font-bold">{p.project_code}</td>
                    <td className="px-3 py-2.5">{p.project_name}</td>
                    <td className="px-3 py-2.5">{c?.company_name || c?.customer_name}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{formatINR(p.project_value)}</td>
                    <td className="px-3 py-2.5 text-right">{p.progress_percentage}%</td>
                    <td className="px-3 py-2.5"><Badge variant="brand">{p.status}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'lead_conversion' && (
        <div className="enterprise-card p-6">
          <h2 className="font-heading text-lg font-bold mb-4">Lead Conversion Analysis ({leads.length} leads)</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-surface-border p-4"><div className="text-xs text-ink-body">Total Leads</div><div className="font-bold text-2xl">{leads.length}</div></div>
            <div className="rounded-xl border border-surface-border p-4"><div className="text-xs text-ink-body">Won</div><div className="font-bold text-2xl text-emerald-700">{leads.filter((l) => l.status === 'won').length}</div></div>
            <div className="rounded-xl border border-surface-border p-4"><div className="text-xs text-ink-body">Conversion Rate</div><div className="font-bold text-2xl text-brand-royal">{leads.length > 0 ? ((leads.filter((l) => l.status === 'won').length / leads.length) * 100).toFixed(1) : '0.0'}%</div></div>
          </div>
        </div>
      )}
    </div>
  );
}

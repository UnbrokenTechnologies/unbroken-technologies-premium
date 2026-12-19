import React from 'react';
import Link from 'next/link';
import Decimal from 'decimal.js';
import {
  Users,
  UserPlus,
  FileText,
  Receipt,
  CreditCard,
  AlertTriangle,
  Wallet,
  FolderKanban,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireStaffSession } from '@/lib/auth/session';
import { formatINR } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DashboardCharts } from '@/components/admin/DashboardCharts';

export const dynamic = 'force-dynamic';

type PeriodKey = 'today' | 'yesterday' | 'week' | 'month' | 'last_month' | 'fy' | 'custom';

function resolvePeriodDates(period: PeriodKey, fromParam?: string, toParam?: string) {
  const nowIst = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const y = nowIst.getFullYear();
  const m = nowIst.getMonth();
  const d = nowIst.getDate();

  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  if (period === 'custom' && fromParam && toParam) {
    return { from: fromParam, to: toParam };
  }
  if (period === 'today') {
    const s = fmt(nowIst);
    return { from: s, to: s };
  }
  if (period === 'yesterday') {
    const yest = new Date(y, m, d - 1);
    const s = fmt(yest);
    return { from: s, to: s };
  }
  if (period === 'week') {
    const day = nowIst.getDay();
    const diff = day === 0 ? 6 : day - 1;
    return { from: fmt(new Date(y, m, d - diff)), to: fmt(nowIst) };
  }
  if (period === 'last_month') {
    return { from: fmt(new Date(y, m - 1, 1)), to: fmt(new Date(y, m, 0)) };
  }
  if (period === 'fy') {
    const fyStartYear = m >= 3 ? y : y - 1;
    return { from: `${fyStartYear}-04-01`, to: `${fyStartYear + 1}-03-31` };
  }
  // default: this month
  return { from: fmt(new Date(y, m, 1)), to: fmt(new Date(y, m + 1, 0)) };
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: PeriodKey; from?: string; to?: string }>;
}) {
  await requireStaffSession('dashboard.view');
  const sp = await searchParams;
  const period = (sp.period || 'month') as PeriodKey;
  const { from, to } = resolvePeriodDates(period, sp.from, sp.to);

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return (
      <div className="enterprise-card p-8 text-center">
        <h1 className="font-heading text-xl font-bold">Database Not Configured</h1>
        <p className="mt-2 text-sm text-ink-body">
          Configure Supabase credentials in <code>.env.local</code> to load live dashboard metrics.
        </p>
      </div>
    );
  }

  const todayStr = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
    .toISOString()
    .slice(0, 10);
  const monthStartStr = todayStr.slice(0, 7) + '-01';

  const [
    customersRes,
    leadsRes,
    quotationsRes,
    invoicesRes,
    paymentsRes,
    expensesRes,
    projectsRes,
    ageingRes,
  ] = await Promise.all([
    admin.from('customers').select('id', { count: 'exact', head: true }),
    admin.from('leads').select('id, source, status, created_at'),
    admin.from('quotations').select('id, status, grand_total, quotation_date'),
    admin
      .from('invoices')
      .select('id, status, document_type, invoice_date, due_date, grand_total, amount_paid, advance_applied, credited_amount, balance_due')
      .neq('document_type', 'proforma_invoice')
      .not('status', 'in', '("draft","cancelled")'),
    admin.from('payments').select('id, amount, payment_date, status').eq('status', 'posted'),
    admin.from('expenses').select('id, total_amount, expense_date, approval_status').neq('approval_status', 'rejected'),
    admin.from('projects').select('id, status'),
    admin.from('v_outstanding_ageing').select('ageing_bucket, balance_due'),
  ]);

  const leads = leadsRes.data || [];
  const quotations = quotationsRes.data || [];
  const invoices = invoicesRes.data || [];
  const payments = paymentsRes.data || [];
  const expenses = expensesRes.data || [];
  const projects = projectsRes.data || [];
  const ageing = ageingRes.data || [];

  const inRange = (dateStr: string | null | undefined) => {
    if (!dateStr) return false;
    const d = dateStr.slice(0, 10);
    return d >= from && d <= to;
  };

  const newLeadsToday = leads.filter((l) => l.created_at?.slice(0, 10) === todayStr).length;
  const monthlyLeads = leads.filter((l) => (l.created_at?.slice(0, 10) || '') >= monthStartStr).length;

  const pendingQuotations = quotations.filter((q) => ['draft', 'sent', 'viewed'].includes(q.status)).length;
  const acceptedQuotations = quotations.filter((q) => ['accepted', 'converted'].includes(q.status)).length;

  const totalInvoiced = invoices
    .filter((i) => inRange(i.invoice_date))
    .reduce((acc, i) => acc.plus(i.grand_total || 0), new Decimal(0));

  const totalPaymentsReceived = payments
    .filter((p) => inRange(p.payment_date))
    .reduce((acc, p) => acc.plus(p.amount || 0), new Decimal(0));

  const outstandingAmount = invoices.reduce((acc, i) => acc.plus(i.balance_due || 0), new Decimal(0));
  const overdueAmount = invoices
    .filter((i) => i.due_date < todayStr && Number(i.balance_due) > 0)
    .reduce((acc, i) => acc.plus(i.balance_due || 0), new Decimal(0));

  const monthlyExpenses = expenses
    .filter((e) => (e.expense_date || '') >= monthStartStr)
    .reduce((acc, e) => acc.plus(e.total_amount || 0), new Decimal(0));

  const activeProjects = projects.filter((p) => !['completed', 'delivered', 'cancelled'].includes(p.status)).length;
  const completedProjects = projects.filter((p) => ['completed', 'delivered'].includes(p.status)).length;

  const conversionRate =
    quotations.length > 0 ? ((acceptedQuotations / quotations.length) * 100).toFixed(1) : '0.0';

  // Build last 6 months chart series
  const monthMap = new Map<string, { invoiced: Decimal; collected: Decimal; expenses: Decimal }>();
  for (const inv of invoices) {
    const key = inv.invoice_date.slice(0, 7);
    const cur = monthMap.get(key) || { invoiced: new Decimal(0), collected: new Decimal(0), expenses: new Decimal(0) };
    cur.invoiced = cur.invoiced.plus(inv.grand_total || 0);
    monthMap.set(key, cur);
  }
  for (const pay of payments) {
    const key = pay.payment_date.slice(0, 7);
    const cur = monthMap.get(key) || { invoiced: new Decimal(0), collected: new Decimal(0), expenses: new Decimal(0) };
    cur.collected = cur.collected.plus(pay.amount || 0);
    monthMap.set(key, cur);
  }
  for (const exp of expenses) {
    const key = exp.expense_date.slice(0, 7);
    const cur = monthMap.get(key) || { invoiced: new Decimal(0), collected: new Decimal(0), expenses: new Decimal(0) };
    cur.expenses = cur.expenses.plus(exp.total_amount || 0);
    monthMap.set(key, cur);
  }

  const monthlySeries = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, v]) => ({
      month,
      invoiced: Number(v.invoiced.toFixed(2)),
      collected: Number(v.collected.toFixed(2)),
      expenses: Number(v.expenses.toFixed(2)),
    }));

  const leadSourceCounts = new Map<string, number>();
  for (const l of leads.filter((x) => inRange(x.created_at))) {
    leadSourceCounts.set(l.source, (leadSourceCounts.get(l.source) || 0) + 1);
  }
  const leadSources = Array.from(leadSourceCounts.entries()).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    value,
  }));

  const bucketNames = ['Not Due', '1-30 Days', '31-60 Days', '61-90 Days', 'Above 90 Days'];
  const ageingBuckets = bucketNames.map((name) => ({
    name,
    value: Number(
      ageing
        .filter((a) => a.ageing_bucket === name)
        .reduce((acc, a) => acc.plus(a.balance_due || 0), new Decimal(0))
        .toFixed(2)
    ),
  }));

  const projStatusMap = new Map<string, number>();
  for (const p of projects) {
    projStatusMap.set(p.status, (projStatusMap.get(p.status) || 0) + 1);
  }
  const projectStatuses = Array.from(projStatusMap.entries()).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    value,
  }));

  const kpis = [
    { label: 'Total Customers', value: String(customersRes.count || 0), icon: Users, href: '/admin/customers' },
    { label: 'Total Leads', value: String(leads.length), icon: UserPlus, href: '/admin/crm/leads' },
    { label: 'New Leads Today', value: String(newLeadsToday), icon: UserPlus, href: '/admin/crm/leads' },
    { label: 'Monthly Leads', value: String(monthlyLeads), icon: UserPlus, href: '/admin/crm/leads' },
    { label: 'Total Quotations', value: String(quotations.length), icon: FileText, href: '/admin/quotations' },
    { label: 'Pending Quotations', value: String(pendingQuotations), icon: FileText, href: '/admin/quotations' },
    { label: 'Accepted Quotations', value: `${acceptedQuotations} (${conversionRate}%)`, icon: CheckCircle2, href: '/admin/quotations' },
    { label: 'Total Invoiced (Period)', value: formatINR(totalInvoiced.toFixed(2)), icon: Receipt, href: '/admin/invoices' },
    { label: 'Payments Received (Period)', value: formatINR(totalPaymentsReceived.toFixed(2)), icon: CreditCard, href: '/admin/payments' },
    { label: 'Outstanding Amount', value: formatINR(outstandingAmount.toFixed(2)), icon: Wallet, href: '/admin/payments' },
    { label: 'Overdue Amount', value: formatINR(overdueAmount.toFixed(2)), icon: AlertTriangle, href: '/admin/invoices' },
    { label: 'Monthly Expenses', value: formatINR(monthlyExpenses.toFixed(2)), icon: Wallet, href: '/admin/finance/expenses' },
    { label: 'Active Projects', value: String(activeProjects), icon: FolderKanban, href: '/admin/projects' },
    { label: 'Completed Projects', value: String(completedProjects), icon: CheckCircle2, href: '/admin/projects' },
  ];

  const filterLinks: { key: PeriodKey; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: 'yesterday', label: 'Yesterday' },
    { key: 'week', label: 'This Week' },
    { key: 'month', label: 'This Month' },
    { key: 'last_month', label: 'Last Month' },
    { key: 'fy', label: 'This Financial Year' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Period Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
            Business Overview Dashboard
          </h1>
          <p className="text-xs text-ink-body">
            Live PostgreSQL metrics ({from} to {to}, IST). Quotations are tracked separately from posted invoice revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filterLinks.map((f) => (
            <Link
              key={f.key}
              href={`/admin/dashboard?period=${f.key}`}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors ${
                period === f.key
                  ? 'border-brand-cyan bg-navy-deep text-white'
                  : 'border-surface-border bg-white text-ink-body hover:bg-surface-light'
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="flex flex-wrap gap-2.5">
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/customers?new=1"><Plus className="h-3.5 w-3.5" /> Create Customer</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/quotations/new"><Plus className="h-3.5 w-3.5" /> Create Quotation</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/invoices/new"><Plus className="h-3.5 w-3.5" /> Create Invoice</Link>
        </Button>
        <Button asChild size="sm" variant="brand">
          <Link href="/admin/payments"><Plus className="h-3.5 w-3.5" /> Record Payment</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/finance/expenses?new=1"><Plus className="h-3.5 w-3.5" /> Add Expense</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/projects?new=1"><Plus className="h-3.5 w-3.5" /> Create Project</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/crm/leads?new=1"><Plus className="h-3.5 w-3.5" /> Add Lead</Link>
        </Button>
      </div>

      {/* 14 Real KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="enterprise-card enterprise-card-hover p-5 flex items-start justify-between"
          >
            <div>
              <p className="text-xs font-medium text-ink-body">{kpi.label}</p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-ink-heading">
                {kpi.value}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cyan/10 text-brand-royal">
              <kpi.icon className="h-5 w-5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recharts Visualizations */}
      <DashboardCharts
        monthlySeries={monthlySeries}
        leadSources={leadSources}
        ageingBuckets={ageingBuckets}
        projectStatuses={projectStatuses}
      />
    </div>
  );
}

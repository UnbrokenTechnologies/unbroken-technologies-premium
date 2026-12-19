'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, CheckCircle2, XCircle, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { approveExpenseAction, saveExpenseAction } from '@/actions/operations';
import { formatINR, formatIndianDate } from '@/lib/utils';

export function ExpensesManager({
  expenses,
  categories,
  paymentMethods,
}: {
  expenses: Array<{
    id: string;
    expense_number: string;
    expense_date: string;
    vendor_name: string;
    description: string;
    amount: number;
    tax_amount: number;
    total_amount: number;
    approval_status: string;
    expense_categories: { name: string } | null;
  }>;
  categories: Array<{ id: string; name: string }>;
  paymentMethods: Array<{ code: string; name: string }>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    expenseDate: new Date().toISOString().slice(0, 10),
    categoryId: categories[0]?.id || '',
    vendorName: '',
    description: '',
    amount: 0,
    taxAmount: 0,
    paymentMethodCode: paymentMethods[0]?.code || 'bank_transfer',
    referenceNumber: '',
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveExpenseAction(form);
      toast.success('Expense recorded');
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = ['Expense #', 'Date', 'Category', 'Vendor', 'Description', 'Amount', 'Tax', 'Total', 'Status'];
    const rows = expenses.map((e) => [
      e.expense_number,
      e.expense_date,
      e.expense_categories?.name || '',
      e.vendor_name,
      e.description,
      String(e.amount),
      String(e.tax_amount),
      String(e.total_amount),
      e.approval_status,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={handleExportCsv}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="brand">
              <Plus className="h-4 w-4" /> Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Record Business Expense</DialogTitle></DialogHeader>
            <form onSubmit={handleSave} className="space-y-3.5 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Date *</Label>
                  <Input type="date" required value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Category *</Label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Vendor *</Label>
                <Input required value={form.vendorName} onChange={(e) => setForm({ ...form, vendorName: e.target.value })} placeholder="e.g. AWS / Vercel / Landlord" />
              </div>
              <div className="space-y-1">
                <Label>Description *</Label>
                <Input required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Base Amount (₹) *</Label>
                  <Input type="number" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
                </div>
                <div className="space-y-1">
                  <Label>Tax / GST (₹)</Label>
                  <Input type="number" step="0.01" value={form.taxAmount} onChange={(e) => setForm({ ...form, taxAmount: Number(e.target.value) })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Method</Label>
                  <select value={form.paymentMethodCode} onChange={(e) => setForm({ ...form, paymentMethodCode: e.target.value })} className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm">
                    {paymentMethods.map((m) => <option key={m.code} value={m.code}>{m.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Reference #</Label>
                  <Input value={form.referenceNumber} onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })} />
                </div>
              </div>
              <Button type="submit" variant="brand" className="w-full" disabled={saving}>
                {saving ? 'Saving...' : 'Save Expense'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-4 py-3 text-left">Expense #</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Vendor &amp; Description</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {expenses.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-ink-body">No expenses recorded yet.</td></tr>
              ) : (
                expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="px-4 py-3 font-bold text-brand-royal">{e.expense_number}</td>
                    <td className="px-4 py-3 text-xs">{formatIndianDate(e.expense_date)}</td>
                    <td className="px-4 py-3 text-xs">{e.expense_categories?.name}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{e.vendor_name}</div>
                      <div className="text-xs text-ink-body">{e.description}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-bold">{formatINR(e.total_amount)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={e.approval_status === 'approved' ? 'success' : e.approval_status === 'rejected' ? 'danger' : 'warning'}>
                        {e.approval_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      {e.approval_status !== 'approved' && (
                        <Button size="sm" variant="ghost" onClick={async () => { await approveExpenseAction(e.id, 'approved'); toast.success('Approved'); router.refresh(); }}>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        </Button>
                      )}
                      {e.approval_status !== 'rejected' && (
                        <Button size="sm" variant="ghost" onClick={async () => { await approveExpenseAction(e.id, 'rejected'); toast.info('Rejected'); router.refresh(); }}>
                          <XCircle className="h-4 w-4 text-rose-600" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Download, Eye, FileText, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { saveCustomerAction } from '@/actions/crm';
import { INDIAN_STATES } from '@/lib/tax/indian-states';
import { formatINR } from '@/lib/utils';

export interface CustomerListRow {
  id: string;
  customer_code: string;
  customer_type: 'individual' | 'company';
  customer_name: string;
  company_name: string | null;
  mobile: string;
  email: string | null;
  gstin: string | null;
  state: string;
  city: string | null;
  status: string;
  outstanding?: number;
}

export function CustomersManager({
  initialCustomers,
  initialQuery = '',
}: {
  initialCustomers: CustomerListRow[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customerType: 'company' as 'company' | 'individual',
    customerName: '',
    companyName: '',
    contactPerson: '',
    mobile: '',
    whatsapp: '',
    email: '',
    gstin: '',
    pan: '',
    billingAddress: '',
    stateCode: '19',
    state: 'West Bengal',
    city: '',
    pinCode: '',
    paymentTerms: 'Net 15 Days',
    openingBalance: 0,
  });

  const filtered = initialCustomers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.customer_name.toLowerCase().includes(q) ||
      (c.company_name || '').toLowerCase().includes(q) ||
      c.customer_code.toLowerCase().includes(q) ||
      c.mobile.includes(q) ||
      (c.email || '').toLowerCase().includes(q)
    );
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await saveCustomerAction(form);
      toast.success('Customer created');
      setOpen(false);
      router.push(`/admin/customers/${created.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save customer');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = ['Customer ID', 'Name', 'Company', 'Mobile', 'Email', 'GSTIN', 'State', 'Status', 'Outstanding'];
    const rows = filtered.map((c) => [
      c.customer_code,
      c.customer_name,
      c.company_name || '',
      c.mobile,
      c.email || '',
      c.gstin || '',
      c.state,
      c.status,
      String(c.outstanding || 0),
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
        <Input
          placeholder="Search by customer ID, name, company, mobile, email..."
          className="w-full sm:w-80"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="brand" size="sm">
                <Plus className="h-4 w-4" /> Create Customer
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Customer Master</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-4 mt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Customer Type</Label>
                    <select
                      value={form.customerType}
                      onChange={(e) => setForm({ ...form, customerType: e.target.value as 'company' | 'individual' })}
                      className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                    >
                      <option value="company">Company</option>
                      <option value="individual">Individual</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Customer / Primary Name *</Label>
                    <Input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Company Name</Label>
                    <Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Contact Person</Label>
                    <Input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label>Mobile Number *</Label>
                    <Input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>WhatsApp</Label>
                    <Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Email</Label>
                    <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>GSTIN (15-char, optional)</Label>
                    <Input placeholder="19ABCDE1234F1Z5" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} />
                  </div>
                  <div className="space-y-1">
                    <Label>PAN (optional)</Label>
                    <Input placeholder="ABCDE1234F" value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Billing Address</Label>
                  <Input value={form.billingAddress} onChange={(e) => setForm({ ...form, billingAddress: e.target.value })} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label>State</Label>
                    <select
                      value={form.stateCode}
                      onChange={(e) => {
                        const st = INDIAN_STATES.find((s) => s.code === e.target.value);
                        setForm({ ...form, stateCode: e.target.value, state: st?.name || 'West Bengal' });
                      }}
                      className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>City</Label>
                    <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>PIN Code</Label>
                    <Input value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Payment Terms</Label>
                    <Input value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Opening Balance (₹)</Label>
                    <Input type="number" step="0.01" value={form.openingBalance} onChange={(e) => setForm({ ...form, openingBalance: Number(e.target.value) })} />
                  </div>
                </div>
                <Button type="submit" variant="brand" className="w-full" disabled={saving}>
                  {saving ? 'Creating...' : 'Save Customer'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-surface-border bg-surface-light text-xs uppercase text-ink-body">
              <tr>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Contact</th>
                <th className="px-4 py-3 text-left">Location &amp; GSTIN</th>
                <th className="px-4 py-3 text-right">Outstanding</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ink-body">
                    No customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-light/40">
                    <td className="px-4 py-3.5">
                      <div className="text-xs font-bold text-brand-royal">{c.customer_code}</div>
                      <div className="font-semibold text-ink-heading">
                        {c.company_name || c.customer_name}
                      </div>
                      {c.company_name && (
                        <div className="text-xs text-ink-body">{c.customer_name}</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-body">
                      <div>{c.mobile}</div>
                      <div>{c.email || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-body">
                      <div>{[c.city, c.state].filter(Boolean).join(', ')}</div>
                      {c.gstin && <div className="font-mono text-[11px]">GSTIN: {c.gstin}</div>}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-ink-heading">
                      {formatINR(c.outstanding || 0)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={c.status === 'active' ? 'success' : 'outline'}>{c.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/customers/${c.id}`}>
                          <Eye className="h-3.5 w-3.5" /> Ledger
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/quotations/new?customerId=${c.id}`}>
                          <FileText className="h-3.5 w-3.5" /> Quote
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/invoices/new?customerId=${c.id}`}>
                          <Receipt className="h-3.5 w-3.5" /> Invoice
                        </Link>
                      </Button>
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

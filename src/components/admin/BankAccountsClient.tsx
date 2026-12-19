'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { saveBankAccountAction } from '@/actions/operations';

export function BankAccountsClient({
  accounts,
}: {
  accounts: Array<{
    id: string;
    account_name: string;
    bank_name: string;
    branch: string | null;
    account_number: string;
    ifsc_code: string;
    upi_id: string | null;
    is_default: boolean;
  }>;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    accountName: 'Unbroken Technologies',
    bankName: '',
    branch: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
    isDefault: accounts.length === 0,
  });
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBankAccountAction(form);
      toast.success('Bank account saved');
      setForm({ accountName: 'Unbroken Technologies', bankName: '', branch: '', accountNumber: '', ifscCode: '', upiId: '', isDefault: false });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-3">
        {accounts.length === 0 ? (
          <div className="enterprise-card p-8 text-center text-sm text-ink-body">
            No bank accounts configured yet. Add your primary business bank account to appear on invoices and UPI QR codes.
          </div>
        ) : (
          accounts.map((b) => (
            <div key={b.id} className="enterprise-card p-5 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-heading text-base font-bold">{b.bank_name}</span>
                  {b.is_default && <Badge variant="success">Default</Badge>}
                </div>
                <p className="text-xs text-ink-body mt-1">A/C Name: {b.account_name} • Branch: {b.branch || '—'}</p>
                <p className="text-xs font-mono mt-1">A/C: {b.account_number} | IFSC: {b.ifsc_code}</p>
                {b.upi_id && <p className="text-xs text-brand-royal mt-1">UPI ID: {b.upi_id}</p>}
              </div>
              {!b.is_default && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await saveBankAccountAction({
                      id: b.id,
                      accountName: b.account_name,
                      bankName: b.bank_name,
                      branch: b.branch || '',
                      accountNumber: b.account_number,
                      ifscCode: b.ifsc_code,
                      upiId: b.upi_id || '',
                      isDefault: true,
                    });
                    toast.success('Default bank updated');
                    router.refresh();
                  }}
                >
                  Set Default
                </Button>
              )}
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAdd} className="lg:col-span-5 enterprise-card p-6 space-y-3.5 h-fit">
        <h2 className="font-heading text-lg font-bold">Add Bank Account</h2>
        <div className="space-y-1"><Label>Account Holder Name *</Label><Input required value={form.accountName} onChange={(e) => setForm({ ...form, accountName: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Bank Name *</Label><Input required value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} /></div>
          <div className="space-y-1"><Label>Branch</Label><Input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Account Number *</Label><Input required value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} /></div>
          <div className="space-y-1"><Label>IFSC Code *</Label><Input required value={form.ifscCode} onChange={(e) => setForm({ ...form, ifscCode: e.target.value })} /></div>
        </div>
        <div className="space-y-1"><Label>UPI ID (for Dynamic QR)</Label><Input placeholder="merchant@upi" value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
          Set as Default Account for Invoices
        </label>
        <Button type="submit" variant="brand" className="w-full" disabled={saving}>
          <Plus className="h-4 w-4" /> Save Bank Account
        </Button>
      </form>
    </div>
  );
}

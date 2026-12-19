'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, FileDown, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { recordPaymentAction, reversePaymentAction } from '@/actions/sales';
import { formatINR, formatIndianDate } from '@/lib/utils';

interface OpenInvoiceOption {
  id: string;
  invoice_number: string;
  customer_id: string;
  balance_due: number;
  project_name: string | null;
}

export function PaymentManager({
  customers,
  openInvoices,
  bankAccounts,
  paymentMethods,
  payments,
  defaultCustomerId = '',
  defaultInvoiceId = '',
}: {
  customers: Array<{ id: string; customer_code: string; customer_name: string; company_name: string | null }>;
  openInvoices: OpenInvoiceOption[];
  bankAccounts: Array<{ id: string; bank_name: string; account_number: string }>;
  paymentMethods: Array<{ code: string; name: string }>;
  payments: Array<{
    id: string;
    receipt_number: string;
    payment_date: string;
    amount: number;
    allocated_amount: number;
    payment_method_code: string;
    transaction_reference: string | null;
    status: string;
    customers: { customer_name?: string; company_name?: string } | null;
  }>;
  defaultCustomerId?: string;
  defaultInvoiceId?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(Boolean(defaultInvoiceId));
  const [saving, setSaving] = useState(false);

  const initialInv = openInvoices.find((i) => i.id === defaultInvoiceId);
  const [customerId, setCustomerId] = useState(defaultCustomerId || initialInv?.customer_id || '');
  const [amount, setAmount] = useState(initialInv ? Number(initialInv.balance_due) : 0);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [methodCode, setMethodCode] = useState(paymentMethods[0]?.code || 'bank_transfer');
  const [bankAccountId, setBankAccountId] = useState(bankAccounts[0]?.id || '');
  const [transactionRef, setTransactionRef] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(defaultInvoiceId);

  const [revTarget, setRevTarget] = useState<{ id: string; receipt_number: string } | null>(null);
  const [revReason, setRevReason] = useState('');

  const customerOpenInvoices = openInvoices.filter((i) => i.customer_id === customerId);

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const targetInv = customerOpenInvoices.find((i) => i.id === selectedInvoiceId);
      const allocations =
        selectedInvoiceId && targetInv
          ? [{ invoiceId: selectedInvoiceId, amount: Math.min(amount, Number(targetInv.balance_due)) }]
          : [];

      await recordPaymentAction({
        customerId,
        amount,
        paymentDate,
        methodCode,
        bankAccountId: bankAccountId || null,
        transactionReference: transactionRef,
        notes,
        allocations,
      });
      toast.success('Payment recorded & receipt generated');
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to record payment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="brand" size="sm">
              <Plus className="h-4 w-4" /> Record Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Record Payment &amp; Issue Receipt</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleRecord} className="space-y-3.5 mt-2">
              <div className="space-y-1">
                <Label>Customer *</Label>
                <select
                  required
                  value={customerId}
                  onChange={(e) => {
                    setCustomerId(e.target.value);
                    setSelectedInvoiceId('');
                  }}
                  className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                >
                  <option value="">Select customer...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.customer_code} — {c.company_name || c.customer_name}
                    </option>
                  ))}
                </select>
              </div>

              {customerOpenInvoices.length > 0 && (
                <div className="space-y-1">
                  <Label>Allocate to Invoice (Leave blank for Advance)</Label>
                  <select
                    value={selectedInvoiceId}
                    onChange={(e) => {
                      setSelectedInvoiceId(e.target.value);
                      const inv = customerOpenInvoices.find((x) => x.id === e.target.value);
                      if (inv && amount === 0) setAmount(Number(inv.balance_due));
                    }}
                    className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                  >
                    <option value="">Unallocated Advance Payment</option>
                    {customerOpenInvoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoice_number} — Balance Due: {formatINR(inv.balance_due)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Payment Amount (₹) *</Label>
                  <Input type="number" step="0.01" min="0.01" required value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label>Payment Date *</Label>
                  <Input type="date" required value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Payment Method *</Label>
                  <select
                    value={methodCode}
                    onChange={(e) => setMethodCode(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                  >
                    {paymentMethods.map((m) => (
                      <option key={m.code} value={m.code}>{m.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Deposited To Bank</Label>
                  <select
                    value={bankAccountId}
                    onChange={(e) => setBankAccountId(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-surface-border px-3 text-sm"
                  >
                    <option value="">Select bank account...</option>
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>{b.bank_name} ({b.account_number.slice(-4)})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <Label>Transaction Reference / UTR / Cheque #</Label>
                <Input value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} placeholder="UTR or reference number" />
              </div>
              <div className="space-y-1">
                <Label>Notes</Label>
                <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional remarks" />
              </div>

              <Button type="submit" variant="brand" className="w-full" disabled={saving}>
                {saving ? 'Recording...' : 'Record Payment & Generate Receipt'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Outstanding Invoices Quick List */}
      {openInvoices.length > 0 && (
        <div className="enterprise-card p-6 space-y-3">
          <h2 className="font-heading text-base font-bold">Outstanding Invoices ({openInvoices.length})</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {openInvoices.slice(0, 6).map((inv) => (
              <div key={inv.id} className="rounded-xl border border-surface-border bg-surface-light p-3.5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-brand-royal">{inv.invoice_number}</div>
                  <div className="text-xs text-ink-body">{inv.project_name || 'Invoice'}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-sm text-brand-magenta">{formatINR(inv.balance_due)}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerId(inv.customer_id);
                      setSelectedInvoiceId(inv.id);
                      setAmount(Number(inv.balance_due));
                      setOpen(true);
                    }}
                    className="text-[11px] font-semibold text-brand-royal hover:underline"
                  >
                    Collect &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Receipts Table */}
      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-4 py-3 text-left">Receipt #</th>
                <th className="px-4 py-3 text-left">Customer</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Method / Ref</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {payments.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-ink-body">No payments recorded yet.</td></tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3.5 font-bold text-brand-royal">{p.receipt_number}</td>
                    <td className="px-4 py-3.5 font-medium">{p.customers?.company_name || p.customers?.customer_name}</td>
                    <td className="px-4 py-3.5 text-xs">{formatIndianDate(p.payment_date)}</td>
                    <td className="px-4 py-3.5 text-xs">
                      {p.payment_method_code} {p.transaction_reference ? `• ${p.transaction_reference}` : ''}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-emerald-700">{formatINR(p.amount)}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant={p.status === 'posted' ? 'success' : 'danger'}>{p.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-1">
                      <Button asChild size="sm" variant="outline">
                        <a href={`/api/documents/receipt/${p.id}/pdf`} target="_blank" rel="noopener noreferrer">
                          <FileDown className="h-3.5 w-3.5" /> Receipt PDF
                        </a>
                      </Button>
                      {p.status === 'posted' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setRevTarget({ id: p.id, receipt_number: p.receipt_number })}
                        >
                          <RotateCcw className="h-3.5 w-3.5 text-rose-600" />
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

      {/* Payment Reversal Dialog */}
      <Dialog open={Boolean(revTarget)} onOpenChange={(o) => !o && setRevTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reverse Payment {revTarget?.receipt_number}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <p className="text-xs text-ink-body">
              Reversing a payment creates an auditable reversal entry and restores outstanding balances on linked invoices.
            </p>
            <div className="space-y-1.5">
              <Label>Reversal Reason *</Label>
              <Input value={revReason} onChange={(e) => setRevReason(e.target.value)} placeholder="e.g. Cheque bounced / Duplicate entry" />
            </div>
            <Button
              variant="destructive"
              className="w-full"
              disabled={!revReason.trim()}
              onClick={async () => {
                if (!revTarget) return;
                try {
                  await reversePaymentAction(revTarget.id, revReason);
                  toast.success('Payment reversed');
                  setRevTarget(null);
                  setRevReason('');
                  router.refresh();
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : 'Reversal failed');
                }
              }}
            >
              Confirm Auditable Reversal
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

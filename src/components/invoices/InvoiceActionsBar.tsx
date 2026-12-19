'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  FileDown,
  Mail,
  CreditCard,
  Edit,
  Eye,
  Printer,
  XCircle,
  FileMinus,
  Share2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  cancelInvoiceAction,
  createCreditNoteAction,
  issueInvoiceAction,
  sendInvoiceEmailAction,
} from '@/actions/sales';
import { formatINR } from '@/lib/utils';

export function InvoiceActionsBar({
  invoiceId,
  invoiceNumber,
  customerId,
  customerPhone,
  status,
  documentType,
  grandTotal,
  balanceDue,
}: {
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerPhone?: string | null;
  status: string;
  documentType: string;
  grandTotal: number;
  balanceDue: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cnOpen, setCnOpen] = useState(false);
  const [cnReason, setCnReason] = useState('');
  const [cnAmount, setCnAmount] = useState(balanceDue > 0 ? balanceDue : grandTotal);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href={`/admin/invoices/${invoiceId}/preview`}>
            <Eye className="h-4 w-4" /> Preview
          </Link>
        </Button>

        <Button asChild size="sm" variant="outline">
          <a href={`/api/documents/invoice/${invoiceId}/pdf`} target="_blank" rel="noopener noreferrer">
            <FileDown className="h-4 w-4" /> PDF
          </a>
        </Button>

        <Button size="sm" variant="outline" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print
        </Button>

        {status === 'draft' && (
          <>
            <Button asChild size="sm" variant="outline">
              <Link href={`/admin/invoices/${invoiceId}/edit`}>
                <Edit className="h-4 w-4" /> Edit Draft
              </Link>
            </Button>
            <Button
              size="sm"
              variant="brand"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await issueInvoiceAction(invoiceId);
                  toast.success('Invoice issued & posted to ledger!');
                })
              }
            >
              <CheckCircle2 className="h-4 w-4" /> Issue Invoice
            </Button>
          </>
        )}

        {status !== 'draft' && status !== 'cancelled' && (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const res = await sendInvoiceEmailAction(invoiceId);
                  if (res.sent) toast.success('Invoice emailed with PDF');
                  else toast.warning(res.error || 'Email logged as failed (check email config)');
                })
              }
            >
              <Mail className="h-4 w-4" /> Send Email
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const text = encodeURIComponent(
                  `Hello! Invoice ${invoiceNumber} for ${formatINR(grandTotal)} (Balance Due: ${formatINR(balanceDue)}) from Unbroken Technologies.`
                );
                const phone = customerPhone ? customerPhone.replace(/\D/g, '') : '';
                window.open(`https://wa.me/${phone}?text=${text}`, '_blank', 'noopener,noreferrer');
              }}
            >
              <Share2 className="h-4 w-4" /> WhatsApp
            </Button>

            {documentType !== 'proforma_invoice' && balanceDue > 0 && (
              <Button asChild size="sm" variant="brand">
                <Link href={`/admin/payments?customerId=${customerId}&invoiceId=${invoiceId}`}>
                  <CreditCard className="h-4 w-4" /> Record Payment
                </Link>
              </Button>
            )}

            {documentType !== 'proforma_invoice' && (
              <Button size="sm" variant="outline" onClick={() => setCnOpen(true)}>
                <FileMinus className="h-4 w-4" /> Credit Note
              </Button>
            )}

            <Button size="sm" variant="outline" onClick={() => setCancelOpen(true)}>
              <XCircle className="h-4 w-4 text-rose-600" /> Cancel
            </Button>
          </>
        )}
      </div>

      {/* Cancel Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Invoice {invoiceNumber}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Cancellation Reason *</Label>
              <Input value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Reason for cancellation..." />
            </div>
            <Button
              variant="destructive"
              className="w-full"
              disabled={busy || !cancelReason.trim()}
              onClick={() =>
                run(async () => {
                  await cancelInvoiceAction(invoiceId, cancelReason);
                  setCancelOpen(false);
                  toast.success('Invoice cancelled');
                })
              }
            >
              Confirm Cancellation
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Credit Note Dialog */}
      <Dialog open={cnOpen} onOpenChange={setCnOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Credit Note for {invoiceNumber}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Credit Reason *</Label>
              <Input value={cnReason} onChange={(e) => setCnReason(e.target.value)} placeholder="e.g. Scope adjustment / billing correction" />
            </div>
            <div className="space-y-1.5">
              <Label>Credit Amount (₹) *</Label>
              <Input type="number" step="0.01" value={cnAmount} onChange={(e) => setCnAmount(Number(e.target.value))} />
            </div>
            <Button
              variant="brand"
              className="w-full"
              disabled={busy || !cnReason.trim() || cnAmount <= 0}
              onClick={() =>
                run(async () => {
                  await createCreditNoteAction(invoiceId, cnReason, [
                    { description: cnReason, quantity: 1, unit_price: cnAmount, tax_rate: 0 },
                  ]);
                  setCnOpen(false);
                  toast.success('Credit Note issued');
                })
              }
            >
              Issue Credit Note
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileDown,
  Mail,
  Share2,
  Link2,
  CheckCircle2,
  XCircle,
  Receipt,
  FolderKanban,
  GitBranch,
  Edit,
  Eye,
  Printer,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  convertQuotationToInvoiceAction,
  convertQuotationToProjectAction,
  generateQuotationShareLinkAction,
  reviseQuotationAction,
  sendQuotationEmailAction,
  updateQuotationStatusAction,
} from '@/actions/sales';
import { formatINR } from '@/lib/utils';

export function QuotationActionsBar({
  quotationId,
  quotationNumber,
  status,
  grandTotal,
  invoicedAmount,
  customerPhone,
  milestones,
}: {
  quotationId: string;
  quotationNumber: string;
  status: string;
  grandTotal: number;
  invoicedAmount: number;
  customerPhone?: string | null;
  milestones: { id: string; title: string; percentage: number; amount: number; invoiced_amount: number }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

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

  const remaining = Math.max(grandTotal - invoicedAmount, 0);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="outline">
        <Link href={`/admin/quotations/${quotationId}/preview`}>
          <Eye className="h-4 w-4" /> Preview
        </Link>
      </Button>

      <Button asChild size="sm" variant="outline">
        <a href={`/api/documents/quotation/${quotationId}/pdf`} target="_blank" rel="noopener noreferrer">
          <FileDown className="h-4 w-4" /> Download PDF
        </a>
      </Button>

      <Button size="sm" variant="outline" onClick={() => window.print()}>
        <Printer className="h-4 w-4" /> Print
      </Button>

      {status === 'draft' && (
        <Button asChild size="sm" variant="outline">
          <Link href={`/admin/quotations/${quotationId}/edit`}>
            <Edit className="h-4 w-4" /> Edit
          </Link>
        </Button>
      )}

      <Button
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const newId = await reviseQuotationAction(quotationId);
            toast.success('Revision created');
            router.push(`/admin/quotations/${newId}/edit`);
          })
        }
      >
        <GitBranch className="h-4 w-4" /> Revise
      </Button>

      <Button
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const url = await generateQuotationShareLinkAction(quotationId);
            await navigator.clipboard.writeText(url);
            toast.success('Secure expiring link copied to clipboard');
          })
        }
      >
        <Link2 className="h-4 w-4" /> Copy Secure Link
      </Button>

      <Button
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const res = await sendQuotationEmailAction(quotationId);
            if (res.sent) toast.success('Quotation emailed with PDF');
            else toast.warning(res.error || 'Email logged as failed (check email config)');
          })
        }
      >
        <Mail className="h-4 w-4" /> Send Email
      </Button>

      <Button
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const url = await generateQuotationShareLinkAction(quotationId);
            const text = encodeURIComponent(
              `Hello! Please review Quotation ${quotationNumber} (${formatINR(grandTotal)}) from Unbroken Technologies: ${url}`
            );
            const phone = customerPhone ? customerPhone.replace(/\D/g, '') : '';
            window.open(`https://wa.me/${phone}?text=${text}`, '_blank', 'noopener,noreferrer');
          })
        }
      >
        <Share2 className="h-4 w-4" /> WhatsApp
      </Button>

      {['draft', 'sent', 'viewed'].includes(status) && (
        <>
          <Button
            size="sm"
            variant="brand"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await updateQuotationStatusAction(quotationId, 'accepted');
                toast.success('Quotation marked as Accepted');
              })
            }
          >
            <CheckCircle2 className="h-4 w-4" /> Mark Accepted
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await updateQuotationStatusAction(quotationId, 'rejected', 'Marked rejected by admin');
                toast.info('Quotation marked Rejected');
              })
            }
          >
            <XCircle className="h-4 w-4 text-rose-600" /> Reject
          </Button>
        </>
      )}

      {['accepted', 'converted'].includes(status) && remaining > 0.05 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {invoicedAmount === 0 && (
            <Button
              size="sm"
              variant="brand"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const invId = await convertQuotationToInvoiceAction(quotationId, 'full');
                  toast.success('Converted to Invoice Draft');
                  router.push(`/admin/invoices/${invId}`);
                })
              }
            >
              <Receipt className="h-4 w-4" /> Convert Full to Invoice
            </Button>
          )}
          {invoicedAmount > 0 && (
            <Button
              size="sm"
              variant="brand"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  const invId = await convertQuotationToInvoiceAction(quotationId, 'remaining');
                  toast.success('Remaining balance converted to Invoice Draft');
                  router.push(`/admin/invoices/${invId}`);
                })
              }
            >
              <Receipt className="h-4 w-4" /> Invoice Remaining ({formatINR(remaining)})
            </Button>
          )}
          {milestones
            .filter((m) => m.invoiced_amount < m.amount)
            .map((m) => (
              <Button
                key={m.id}
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const invId = await convertQuotationToInvoiceAction(quotationId, 'milestone', m.id);
                    toast.success(`Milestone "${m.title}" converted to Invoice Draft`);
                    router.push(`/admin/invoices/${invId}`);
                  })
                }
              >
                Bill {m.title} ({m.percentage}%)
              </Button>
            ))}
        </div>
      )}

      {status === 'accepted' && (
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const projId = await convertQuotationToProjectAction(quotationId);
              toast.success('Project created from Quotation');
              router.push(`/admin/projects/${projId}`);
            })
          }
        >
          <FolderKanban className="h-4 w-4" /> Convert to Project
        </Button>
      )}
    </div>
  );
}

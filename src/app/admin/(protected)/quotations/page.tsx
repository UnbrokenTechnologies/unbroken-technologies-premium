import React from 'react';
import Link from 'next/link';
import { Plus, Eye, FileDown } from 'lucide-react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatINR, formatIndianDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminQuotationsPage() {
  await requireStaffSession('quotations.view');
  const admin = createSupabaseAdminClient();

  const { data } = admin
    ? await admin
        .from('quotations')
        .select('id, quotation_number, version_number, project_name, quotation_date, valid_until, grand_total, invoiced_amount, status, customers(customer_name, company_name)')
        .order('created_at', { ascending: false })
        .limit(100)
    : { data: [] };

  const rows = data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Quotations</h1>
          <p className="text-xs text-ink-body">
            Sequential financial-year proposals with milestones, version history, secure customer acceptance links, and invoice conversion.
          </p>
        </div>
        <Button asChild variant="brand" size="sm">
          <Link href="/admin/quotations/new">
            <Plus className="h-4 w-4" /> Create Quotation
          </Link>
        </Button>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-light text-xs uppercase text-ink-body border-b border-surface-border">
              <tr>
                <th className="px-4 py-3 text-left">Quotation #</th>
                <th className="px-4 py-3 text-left">Customer &amp; Project</th>
                <th className="px-4 py-3 text-left">Date / Valid Until</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ink-body">
                    No quotations created yet.
                  </td>
                </tr>
              ) : (
                rows.map((q) => {
                  const cust = q.customers as unknown as { customer_name?: string; company_name?: string };
                  return (
                    <tr key={q.id} className="hover:bg-surface-light/40">
                      <td className="px-4 py-3.5">
                        <Link href={`/admin/quotations/${q.id}`} className="font-bold text-brand-royal hover:underline">
                          {q.quotation_number}
                        </Link>
                        <div className="text-[11px] text-ink-body">v{q.version_number}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-ink-heading">{cust?.company_name || cust?.customer_name}</div>
                        <div className="text-xs text-ink-body">{q.project_name}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-body">
                        <div>{formatIndianDate(q.quotation_date)}</div>
                        <div>Valid: {formatIndianDate(q.valid_until)}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold">
                        {formatINR(q.grand_total)}
                        {Number(q.invoiced_amount) > 0 && (
                          <div className="text-[11px] font-normal text-emerald-700">
                            Invoiced: {formatINR(q.invoiced_amount)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            q.status === 'accepted' || q.status === 'converted'
                              ? 'success'
                              : q.status === 'rejected' || q.status === 'expired'
                              ? 'danger'
                              : 'brand'
                          }
                        >
                          {q.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-1.5">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/admin/quotations/${q.id}`}>
                            <Eye className="h-3.5 w-3.5" /> Open
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="ghost">
                          <a href={`/api/documents/quotation/${q.id}/pdf`} target="_blank" rel="noopener noreferrer">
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
    </div>
  );
}

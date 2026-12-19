import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { PaymentManager } from '@/components/payments/PaymentManager';

export const dynamic = 'force-dynamic';

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string; invoiceId?: string }>;
}) {
  await requireStaffSession('payments.view');
  const sp = await searchParams;
  const admin = createSupabaseAdminClient();

  const [custRes, invRes, bankRes, methRes, payRes] = admin
    ? await Promise.all([
        admin.from('customers').select('id, customer_code, customer_name, company_name').order('customer_name'),
        admin
          .from('invoices')
          .select('id, invoice_number, customer_id, balance_due, project_name')
          .neq('document_type', 'proforma_invoice')
          .in('status', ['issued', 'sent', 'partially_paid', 'overdue'])
          .gt('balance_due', 0),
        admin.from('bank_accounts').select('id, bank_name, account_number').eq('is_active', true),
        admin.from('payment_methods').select('code, name').eq('is_active', true).order('sort_order'),
        admin
          .from('payments')
          .select('id, receipt_number, payment_date, amount, allocated_amount, payment_method_code, transaction_reference, status, customers(customer_name, company_name)')
          .order('payment_date', { ascending: false })
          .limit(100),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }, { data: [] }];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">
          Payments, Receipts &amp; Outstanding Management
        </h1>
        <p className="text-xs text-ink-body">
          Record advance, partial, or full payments with automatic receipt generation and invoice balance updates.
        </p>
      </div>
      <PaymentManager
        customers={custRes.data || []}
        openInvoices={invRes.data || []}
        bankAccounts={bankRes.data || []}
        paymentMethods={methRes.data || []}
        payments={(payRes.data as unknown as Parameters<typeof PaymentManager>[0]['payments']) || []}
        defaultCustomerId={sp.customerId || ''}
        defaultInvoiceId={sp.invoiceId || ''}
      />
    </div>
  );
}

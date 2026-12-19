import React from 'react';
import { requireStaffSession } from '@/lib/auth/session';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { InvoiceForm } from '@/components/invoices/InvoiceForm';

export const dynamic = 'force-dynamic';

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  await requireStaffSession('invoices.create');
  const sp = await searchParams;
  const admin = createSupabaseAdminClient();

  const [custRes, itemsRes, bankRes, siteRes, compRes] = admin
    ? await Promise.all([
        admin.from('customers').select('id, customer_code, customer_name, company_name, state_code, state').eq('status', 'active').order('customer_name'),
        admin.from('items').select('id, item_code, name, description, hsn_sac_code, unit, default_rate, default_tax_rate').eq('is_active', true),
        admin.from('bank_accounts').select('id, account_name, bank_name, account_number, is_default').eq('is_active', true),
        admin.from('site_settings').select('*').limit(1).maybeSingle(),
        admin.from('company_settings').select('state_code, gst_registered').limit(1).maybeSingle(),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: null }, { data: null }];

  const site = siteRes.data;
  const customers = custRes.data || [];
  const selectedCust = customers.find((c) => c.id === sp.customerId);
  const today = new Date().toISOString().slice(0, 10);
  const due = new Date(Date.now() + 15 * 86_400_000).toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink-heading">Create Invoice Draft</h1>
        <p className="text-xs text-ink-body">
          Draft invoices can be reviewed and edited before atomic sequential numbering upon issuance.
        </p>
      </div>
      <InvoiceForm
        customers={customers}
        masterItems={itemsRes.data || []}
        bankAccounts={bankRes.data || []}
        supplierStateCode={compRes.data?.state_code || '19'}
        gstRegistered={Boolean(compRes.data?.gst_registered)}
        initial={{
          customerId: sp.customerId || '',
          documentType: compRes.data?.gst_registered ? 'tax_invoice' : 'non_gst_invoice',
          projectName: '',
          poReference: '',
          invoiceDate: today,
          dueDate: due,
          taxEnabled: Boolean(compRes.data?.gst_registered && site?.default_tax_enabled),
          taxMode: 'exclusive',
          reverseCharge: false,
          placeOfSupplyCode: selectedCust?.state_code || '19',
          placeOfSupplyState: selectedCust?.state || 'West Bengal',
          overallDiscountType: 'fixed',
          overallDiscountValue: 0,
          additionalCharges: 0,
          roundingEnabled: true,
          bankAccountId: (bankRes.data || []).find((b) => b.is_default)?.id || '',
          paymentTerms: site?.default_payment_terms || 'Net 15 Days',
          termsAndConditions: site?.default_invoice_terms || '',
          notes: '',
          templateCode: site?.default_pdf_template || 'premium_corporate',
          items: [
            {
              itemId: null,
              name: '',
              description: '',
              hsnSacCode: '998314',
              quantity: 1,
              unit: 'Project',
              unitPrice: 0,
              discountType: 'fixed',
              discountValue: 0,
              taxRate: 18,
            },
          ],
        }}
      />
    </div>
  );
}
